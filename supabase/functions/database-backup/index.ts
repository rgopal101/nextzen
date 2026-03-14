import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

function escapeSQL(value: any, colType?: string): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (typeof value === "number") return String(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return "'{}'";
    const escaped = value.map((v) => {
      if (typeof v === "string") return `"${v.replace(/"/g, '\\"')}"`;
      return String(v);
    }).join(",");
    return `'{${escaped}}'`;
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

  let sql = `-- Data for table: ${tableName} (${rows.length} rows)\n`;
  sql += `ALTER TABLE public."${tableName}" DISABLE TRIGGER ALL;\n\n`;

  for (const row of rows) {
    const values = columns.map((col) => escapeSQL(row[col])).join(", ");
    sql += `INSERT INTO public."${tableName}" (${colList}) VALUES (${values}) ON CONFLICT DO NOTHING;\n`;
  }

  sql += `\nALTER TABLE public."${tableName}" ENABLE TRIGGER ALL;\n\n`;
  return sql;
}

// Map postgres types from information_schema to SQL
function mapColumnDefault(col: any): string {
  if (col.column_default === null || col.column_default === undefined) return "";
  return ` DEFAULT ${col.column_default}`;
}

function mapColumnType(col: any): string {
  const udt = col.udt_name;
  const dataType = col.data_type;

  if (dataType === "ARRAY") return `${udt.replace(/^_/, "")}[]`;
  if (dataType === "USER-DEFINED") return udt;
  if (dataType === "character varying") return col.character_maximum_length ? `varchar(${col.character_maximum_length})` : "varchar";
  if (dataType === "timestamp with time zone") return "timestamptz";
  if (dataType === "timestamp without time zone") return "timestamp";
  return dataType;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user }, error: authError } = await userClient.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: roleData } = await adminClient
      .from("user_roles").select("role")
      .eq("user_id", user.id).in("role", ["super_admin", "admin"]).maybeSingle();

    if (!roleData) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Admin verified, generating full SQL backup...");

    const tables = [
      "activity_logs", "chatbot_faqs", "email_templates", "invoices",
      "leads", "menus", "pages", "posts", "profiles", "projects",
      "services", "site_settings", "testimonials", "user_roles",
    ];

    let sqlDump = `-- =============================================\n`;
    sqlDump += `-- Full Database Backup (Schema + Data)\n`;
    sqlDump += `-- Generated: ${new Date().toISOString()}\n`;
    sqlDump += `-- By: ${user.email}\n`;
    sqlDump += `-- =============================================\n\n`;

    // --- 1. Enum types ---
    sqlDump += `-- =============================================\n`;
    sqlDump += `-- ENUM TYPES\n`;
    sqlDump += `-- =============================================\n\n`;
    sqlDump += `DO $$ BEGIN\n  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN\n    CREATE TYPE public.app_role AS ENUM ('super_admin', 'admin', 'editor');\n  END IF;\nEND $$;\n\n`;

    // --- 2. CREATE TABLE statements ---
    sqlDump += `-- =============================================\n`;
    sqlDump += `-- TABLE SCHEMAS\n`;
    sqlDump += `-- =============================================\n\n`;

    // Fetch column info for all tables from information_schema
    const { data: allColumns, error: colError } = await adminClient
      .from("information_schema.columns" as any)
      .select("table_name, column_name, data_type, udt_name, is_nullable, column_default, character_maximum_length, ordinal_position")
      .eq("table_schema", "public")
      .in("table_name", tables)
      .order("ordinal_position", { ascending: true });

    if (colError) {
      console.log("Could not fetch schema from information_schema, using hardcoded schema");
      // Fallback: hardcoded CREATE TABLE statements
      sqlDump += generateHardcodedSchema();
    } else {
      // Group columns by table
      const tableColumns: Record<string, any[]> = {};
      for (const col of (allColumns || [])) {
        const tn = col.table_name;
        if (!tableColumns[tn]) tableColumns[tn] = [];
        tableColumns[tn].push(col);
      }

      for (const table of tables) {
        const cols = tableColumns[table];
        if (!cols || cols.length === 0) {
          sqlDump += `-- Could not fetch schema for ${table}, using fallback\n\n`;
          continue;
        }
        sqlDump += `-- Table: ${table}\n`;
        sqlDump += `CREATE TABLE IF NOT EXISTS public."${table}" (\n`;
        const colDefs = cols.map((col: any) => {
          const colType = mapColumnType(col);
          const nullable = col.is_nullable === "NO" ? " NOT NULL" : "";
          const def = mapColumnDefault(col);
          return `  "${col.column_name}" ${colType}${def}${nullable}`;
        });
        sqlDump += colDefs.join(",\n");
        sqlDump += `\n);\n\n`;
      }
    }

    // --- 3. Enable RLS ---
    sqlDump += `-- =============================================\n`;
    sqlDump += `-- ENABLE ROW LEVEL SECURITY\n`;
    sqlDump += `-- =============================================\n\n`;
    for (const table of tables) {
      sqlDump += `ALTER TABLE public."${table}" ENABLE ROW LEVEL SECURITY;\n`;
    }
    sqlDump += `\n`;

    // --- 4. INSERT DATA ---
    sqlDump += `-- =============================================\n`;
    sqlDump += `-- DATA\n`;
    sqlDump += `-- =============================================\n\n`;
    sqlDump += `BEGIN;\n\n`;

    let totalRows = 0;
    const tableDetails: Record<string, number> = {};

    for (const table of tables) {
      console.log(`Exporting data: ${table}`);
      const { data, error } = await adminClient.from(table).select("*");
      if (error) {
        console.error(`Error exporting ${table}:`, error.message);
        sqlDump += `-- ERROR exporting ${table}: ${error.message}\n\n`;
        tableDetails[table] = 0;
      } else {
        const rowCount = data?.length || 0;
        totalRows += rowCount;
        tableDetails[table] = rowCount;
        sqlDump += generateInsertSQL(table, data || []);
      }
    }

    sqlDump += `COMMIT;\n\n`;

    // --- 5. Summary ---
    sqlDump += `-- =============================================\n`;
    sqlDump += `-- Backup Summary\n`;
    sqlDump += `-- Tables: ${tables.length}\n`;
    sqlDump += `-- Total Rows: ${totalRows}\n`;
    for (const [t, count] of Object.entries(tableDetails)) {
      sqlDump += `--   ${t}: ${count} rows\n`;
    }
    sqlDump += `-- =============================================\n`;

    console.log(`Backup complete: ${tables.length} tables, ${totalRows} rows, SQL length: ${sqlDump.length}`);

    return new Response(JSON.stringify({
      sql: sqlDump,
      metadata: {
        created_at: new Date().toISOString(),
        created_by: user.email,
        tables: tables.length,
        total_rows: totalRows,
        table_details: tableDetails,
      },
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Backup error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

function generateHardcodedSchema(): string {
  return `
CREATE TABLE IF NOT EXISTS public."activity_logs" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "action" text NOT NULL,
  "details" text,
  "user_email" text,
  "module" text,
  "ip_address" text,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."chatbot_faqs" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "question" text NOT NULL,
  "answer" text NOT NULL,
  "sort_order" integer DEFAULT 0,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."email_templates" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "slug" text NOT NULL,
  "subject" text DEFAULT ''::text NOT NULL,
  "body" text DEFAULT ''::text NOT NULL,
  "description" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."invoices" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "invoice_number" text NOT NULL,
  "client_name" text NOT NULL,
  "client_email" text,
  "service" text,
  "amount" numeric DEFAULT 0 NOT NULL,
  "tax" numeric DEFAULT 0 NOT NULL,
  "total" numeric DEFAULT 0 NOT NULL,
  "status" text DEFAULT 'pending'::text NOT NULL,
  "due_date" date,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."leads" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "email" text NOT NULL,
  "phone" text,
  "message" text,
  "source_page" text,
  "created_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."menus" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "name" text NOT NULL,
  "location" text DEFAULT 'header'::text NOT NULL,
  "items" jsonb DEFAULT '[]'::jsonb NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."pages" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "title" text NOT NULL,
  "slug" text NOT NULL,
  "content" text DEFAULT ''::text,
  "featured_image" text,
  "seo_title" text,
  "meta_description" text,
  "status" text DEFAULT 'draft'::text NOT NULL,
  "blocks" jsonb DEFAULT '[]'::jsonb,
  "created_by" uuid,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."posts" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "title" text NOT NULL,
  "content" text DEFAULT ''::text,
  "featured_image" text,
  "category" text,
  "tags" text[] DEFAULT '{}'::text[],
  "seo_title" text,
  "meta_description" text,
  "status" text DEFAULT 'draft'::text NOT NULL,
  "created_by" uuid,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."profiles" (
  "id" uuid NOT NULL,
  "email" text,
  "full_name" text,
  "avatar_url" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."projects" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "title" text NOT NULL,
  "description" text DEFAULT ''::text,
  "category" text,
  "client_name" text,
  "project_url" text,
  "tech_used" text[] DEFAULT '{}'::text[],
  "images" text[] DEFAULT '{}'::text[],
  "completion_date" date,
  "status" text DEFAULT 'in_progress'::text NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."services" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "title" text NOT NULL,
  "slug" text NOT NULL,
  "description" text DEFAULT ''::text,
  "icon" text,
  "image" text,
  "seo_title" text,
  "meta_description" text,
  "sort_order" integer DEFAULT 0,
  "status" text DEFAULT 'active'::text NOT NULL,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."site_settings" (
  "key" text NOT NULL,
  "value" jsonb DEFAULT '{}'::jsonb NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."testimonials" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "client_name" text NOT NULL,
  "company" text,
  "review" text NOT NULL,
  "rating" integer DEFAULT 5 NOT NULL,
  "photo" text,
  "created_at" timestamptz DEFAULT now() NOT NULL,
  "updated_at" timestamptz DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public."user_roles" (
  "id" uuid DEFAULT gen_random_uuid() NOT NULL,
  "user_id" uuid NOT NULL,
  "role" app_role NOT NULL
);

`;
}
