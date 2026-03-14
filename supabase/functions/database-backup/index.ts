import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function escapeSQL(value: any): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) {
    return `ARRAY[${value.map((v) => escapeSQL(v)).join(",")}]`;
  }
  if (typeof value === "object") {
    return `'${JSON.stringify(value).replace(/'/g, "''")}'::jsonb`;
  }
  return `'${String(value).replace(/'/g, "''")}'`;
}

function generateInsertSQL(tableName: string, rows: any[]): string {
  if (!rows || rows.length === 0) return `-- Table: ${tableName} (0 rows)\n`;

  const columns = Object.keys(rows[0]);
  const colList = columns.map((c) => `"${c}"`).join(", ");

  let sql = `-- Table: ${tableName} (${rows.length} rows)\n`;
  sql += `-- Disable triggers for clean import\n`;
  sql += `ALTER TABLE public."${tableName}" DISABLE TRIGGER ALL;\n\n`;

  for (const row of rows) {
    const values = columns.map((col) => escapeSQL(row[col])).join(", ");
    sql += `INSERT INTO public."${tableName}" (${colList}) VALUES (${values}) ON CONFLICT DO NOTHING;\n`;
  }

  sql += `\nALTER TABLE public."${tableName}" ENABLE TRIGGER ALL;\n\n`;
  return sql;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // Verify user is admin
    const userClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .in("role", ["super_admin", "admin"])
      .maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Forbidden: Admin access required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const tables = [
      "activity_logs",
      "chatbot_faqs",
      "email_templates",
      "invoices",
      "leads",
      "menus",
      "pages",
      "posts",
      "profiles",
      "projects",
      "services",
      "site_settings",
      "testimonials",
      "user_roles",
    ];

    let sqlDump = `-- =============================================\n`;
    sqlDump += `-- Complete Database Backup\n`;
    sqlDump += `-- Generated: ${new Date().toISOString()}\n`;
    sqlDump += `-- By: ${user.email}\n`;
    sqlDump += `-- =============================================\n\n`;
    sqlDump += `BEGIN;\n\n`;

    let totalRows = 0;

    for (const table of tables) {
      const { data, error } = await adminClient.from(table).select("*");
      if (error) {
        sqlDump += `-- ERROR exporting ${table}: ${error.message}\n\n`;
      } else {
        totalRows += data?.length || 0;
        sqlDump += generateInsertSQL(table, data || []);
      }
    }

    sqlDump += `COMMIT;\n`;
    sqlDump += `\n-- Backup complete: ${tables.length} tables, ${totalRows} total rows\n`;

    return new Response(
      JSON.stringify({
        sql: sqlDump,
        metadata: {
          created_at: new Date().toISOString(),
          created_by: user.email,
          tables: tables.length,
          total_rows: totalRows,
        },
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
