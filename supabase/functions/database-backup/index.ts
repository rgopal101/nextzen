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
    if (value.length === 0) return "'{}'";
    const escaped = value.map((v) => {
      if (typeof v === "string") return `'${v.replace(/'/g, "''")}'`;
      return String(v);
    }).join(",");
    return `ARRAY[${escaped}]`;
  }
  if (typeof value === "object") {
    return `'${JSON.stringify(value).replace(/'/g, "''")}'::jsonb`;
  }
  return `'${String(value).replace(/'/g, "''")}'`;
}

function generateInsertSQL(tableName: string, rows: any[]): string {
  if (!rows || rows.length === 0) return `-- Table: ${tableName} (0 rows)\n\n`;

  const columns = Object.keys(rows[0]);
  const colList = columns.map((c) => `"${c}"`).join(", ");

  let sql = `-- -----------------------------------------------\n`;
  sql += `-- Table: ${tableName} (${rows.length} rows)\n`;
  sql += `-- -----------------------------------------------\n`;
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
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      console.error("No authorization header");
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY");

    if (!supabaseUrl || !serviceRoleKey || !anonKey) {
      console.error("Missing env vars:", { hasUrl: !!supabaseUrl, hasKey: !!serviceRoleKey, hasAnon: !!anonKey });
      return new Response(JSON.stringify({ error: "Server configuration error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Verify user
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      console.error("Auth error:", authError?.message);
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("User authenticated:", user.email);

    // Check admin role using service role client
    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: roleData, error: roleError } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .in("role", ["super_admin", "admin"])
      .maybeSingle();

    if (roleError) {
      console.error("Role check error:", roleError.message);
    }

    if (!roleData) {
      console.error("User not admin:", user.id);
      return new Response(JSON.stringify({ error: "Forbidden: Admin access required" }), {
        status: 403,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Admin verified, starting backup...");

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
    sqlDump += `-- Complete Database Backup (SQL)\n`;
    sqlDump += `-- Generated: ${new Date().toISOString()}\n`;
    sqlDump += `-- By: ${user.email}\n`;
    sqlDump += `-- =============================================\n\n`;
    sqlDump += `BEGIN;\n\n`;

    let totalRows = 0;
    const tableDetails: Record<string, number> = {};

    for (const table of tables) {
      console.log(`Exporting table: ${table}`);
      const { data, error } = await adminClient.from(table).select("*");
      if (error) {
        console.error(`Error exporting ${table}:`, error.message);
        sqlDump += `-- ERROR exporting ${table}: ${error.message}\n\n`;
        tableDetails[table] = 0;
      } else {
        const rowCount = data?.length || 0;
        console.log(`Table ${table}: ${rowCount} rows`);
        totalRows += rowCount;
        tableDetails[table] = rowCount;
        sqlDump += generateInsertSQL(table, data || []);
      }
    }

    sqlDump += `COMMIT;\n`;
    sqlDump += `\n-- =============================================\n`;
    sqlDump += `-- Backup Summary\n`;
    sqlDump += `-- Tables: ${tables.length}\n`;
    sqlDump += `-- Total Rows: ${totalRows}\n`;
    for (const [t, count] of Object.entries(tableDetails)) {
      sqlDump += `--   ${t}: ${count} rows\n`;
    }
    sqlDump += `-- =============================================\n`;

    console.log(`Backup complete: ${tables.length} tables, ${totalRows} rows, SQL length: ${sqlDump.length}`);

    const responseBody = {
      sql: sqlDump,
      metadata: {
        created_at: new Date().toISOString(),
        created_by: user.email,
        tables: tables.length,
        total_rows: totalRows,
        table_details: tableDetails,
      },
    };

    return new Response(JSON.stringify(responseBody), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Backup error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
