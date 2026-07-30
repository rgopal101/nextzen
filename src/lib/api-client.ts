/**
 * Lightweight client for the PHP (mysqli) API.
 *
 * It exposes the same chainable surface the app already uses
 * (`db.from("table").select("*").eq(...)`, `db.auth.*`, `db.storage.*`)
 * so pages and hooks talk to PHP without changing their query code.
 */
import { API_BASE, endpoints } from "@/api";

const TOKEN_KEY = "nz_auth_session";

// ------------------------------------------------------------------ types
export interface AppUser {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  roles: string[];
  is_admin: boolean;
}

export interface AppSession {
  access_token: string;
  expires_at: number;
  user: AppUser;
}

export interface ApiError {
  message: string;
  code?: string;
}

export interface Result<T = any> {
  data: T;
  error: ApiError | null;
  count?: number;
}

// --------------------------------------------------------------- session
let session: AppSession | null = null;
try {
  const raw = localStorage.getItem(TOKEN_KEY);
  if (raw) {
    const parsed = JSON.parse(raw) as AppSession;
    if (!parsed.expires_at || parsed.expires_at * 1000 > Date.now()) session = parsed;
    else localStorage.removeItem(TOKEN_KEY);
  }
} catch {
  /* ignore malformed storage */
}

type AuthListener = (event: string, session: AppSession | null) => void;
const listeners = new Set<AuthListener>();

function setSession(next: AppSession | null, event: string) {
  session = next;
  if (next) localStorage.setItem(TOKEN_KEY, JSON.stringify(next));
  else localStorage.removeItem(TOKEN_KEY);
  listeners.forEach((l) => l(event, next));
}

export function getAccessToken() {
  return session?.access_token ?? null;
}

// ------------------------------------------------------------ transport
async function request<T = any>(
  url: string,
  init: RequestInit = {}
): Promise<Result<T>> {
  const headers: Record<string, string> = { ...(init.headers as any) };
  if (!(init.body instanceof FormData)) headers["Content-Type"] = "application/json";
  if (session?.access_token) headers["Authorization"] = `Bearer ${session.access_token}`;

  try {
    const res = await fetch(url, { ...init, headers });
    const text = await res.text();
    let json: any = null;
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      return { data: null as T, error: { message: `Unexpected server response: ${text.slice(0, 200)}` } };
    }
    if (!res.ok || json?.error) {
      const message = json?.error?.message || `Request failed (${res.status})`;
      if (res.status === 401) setSession(null, "SIGNED_OUT");
      return { data: (json?.data ?? null) as T, error: { message, code: json?.error?.code } };
    }
    return { data: json?.data as T, error: null, count: json?.count };
  } catch (err: any) {
    return { data: null as T, error: { message: err?.message || "Network error" } };
  }
}

// -------------------------------------------------------- query builder
type Mode = "select" | "insert" | "update" | "delete" | "upsert";

class QueryBuilder<T = any> implements PromiseLike<Result<T>> {
  private filters: string[] = [];
  private orders: string[] = [];
  private columns = "*";
  private mode: Mode = "select";
  private payload: any = null;
  private onConflict?: string;
  private limitValue?: number;
  private offsetValue = 0;
  private singleMode: "" | "single" | "strict" = "";
  private wantsCount = false;
  private extraParams: Record<string, string> = {};

  constructor(private table: string) {}

  // --- filters
  eq(col: string, val: any) { this.filters.push(`eq:${col}:${val ?? ""}`); return this; }
  neq(col: string, val: any) { this.filters.push(`neq:${col}:${val ?? ""}`); return this; }
  gt(col: string, val: any) { this.filters.push(`gt:${col}:${val}`); return this; }
  gte(col: string, val: any) { this.filters.push(`gte:${col}:${val}`); return this; }
  lt(col: string, val: any) { this.filters.push(`lt:${col}:${val}`); return this; }
  lte(col: string, val: any) { this.filters.push(`lte:${col}:${val}`); return this; }
  like(col: string, val: string) { this.filters.push(`like:${col}:${val}`); return this; }
  ilike(col: string, val: string) { this.filters.push(`ilike:${col}:${val}`); return this; }
  in(col: string, vals: any[]) { this.filters.push(`in:${col}:${vals.join(",")}`); return this; }
  is(col: string, val: null | boolean) {
    this.filters.push(val === null ? `isnull:${col}:` : `eq:${col}:${val ? 1 : 0}`);
    return this;
  }
  not(col: string, _op: string, val: any) {
    this.filters.push(val === null ? `notnull:${col}:` : `neq:${col}:${val}`);
    return this;
  }

  // --- shaping
  select(cols = "*", opts?: { count?: string; head?: boolean }) {
    if (opts?.count) this.wantsCount = true;
    if (this.mode === "select") this.columns = cols.replace(/\s+/g, "");
    return this;
  }
  order(col: string, opts?: { ascending?: boolean }) {
    this.orders.push(`${col}.${opts?.ascending === false ? "desc" : "asc"}`);
    return this;
  }
  limit(n: number) { this.limitValue = n; return this; }
  range(from: number, to: number) { this.offsetValue = from; this.limitValue = to - from + 1; return this; }
  single() { this.singleMode = "strict"; return this as unknown as QueryBuilder<T>; }
  maybeSingle() { this.singleMode = "single"; return this as unknown as QueryBuilder<T>; }
  withItems() { this.extraParams.with_items = "1"; return this; }
  count() { this.wantsCount = true; return this; }

  // --- writes
  insert(rows: any) { this.mode = "insert"; this.payload = rows; return this; }
  upsert(rows: any, opts?: { onConflict?: string }) {
    this.mode = "upsert";
    this.payload = rows;
    this.onConflict = opts?.onConflict ?? "id";
    return this;
  }
  update(values: any) { this.mode = "update"; this.payload = values; return this; }
  delete() { this.mode = "delete"; return this; }

  private query(includeShaping: boolean) {
    const p = new URLSearchParams();
    this.filters.forEach((f) => p.append("f[]", f));
    if (includeShaping) {
      if (this.columns !== "*") p.set("select", this.columns);
      this.orders.forEach((o) => p.append("order[]", o));
      if (this.limitValue != null) p.set("limit", String(this.limitValue));
      if (this.offsetValue) p.set("offset", String(this.offsetValue));
      if (this.wantsCount) p.set("count", "1");
      Object.entries(this.extraParams).forEach(([k, v]) => p.set(k, v));
    }
    if (this.singleMode) p.set("single", this.singleMode);
    const s = p.toString();
    return s ? `?${s}` : "";
  }

  private async run(): Promise<Result<T>> {
    const url = endpoints.table(this.table);
    switch (this.mode) {
      case "insert":
      case "upsert": {
        const res = await request<any>(url + this.query(false), {
          method: "POST",
          body: JSON.stringify({
            rows: Array.isArray(this.payload) ? this.payload : [this.payload],
            upsert: this.mode === "upsert" ? this.onConflict : null,
          }),
        });
        if (res.error) return res as Result<T>;
        const rows = res.data ?? [];
        return { data: (this.singleMode ? rows[0] ?? null : rows) as T, error: null };
      }
      case "update":
        return request<T>(url + this.query(false), {
          method: "PATCH",
          body: JSON.stringify({ values: this.payload }),
        });
      case "delete":
        return request<T>(url + this.query(false), { method: "DELETE" });
      default:
        return request<T>(url + this.query(true), { method: "GET" });
    }
  }

  then<R1 = Result<T>, R2 = never>(
    onfulfilled?: ((value: Result<T>) => R1 | PromiseLike<R1>) | null,
    onrejected?: ((reason: any) => R2 | PromiseLike<R2>) | null
  ): PromiseLike<R1 | R2> {
    return this.run().then(onfulfilled, onrejected);
  }
}

// ----------------------------------------------------------------- auth
const auth = {
  async getSession() {
    return { data: { session }, error: null };
  },
  async getUser() {
    return { data: { user: session?.user ?? null }, error: null };
  },
  onAuthStateChange(cb: AuthListener) {
    listeners.add(cb);
    // emit the current state asynchronously, like the previous client did
    setTimeout(() => cb(session ? "SIGNED_IN" : "SIGNED_OUT", session), 0);
    return {
      data: {
        subscription: {
          unsubscribe: () => { listeners.delete(cb); },
        },
      },
    };
  },
  async signInWithPassword({ email, password }: { email: string; password: string }) {
    const res = await request<AppSession>(endpoints.login, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    if (res.error) return { data: { session: null }, error: res.error };
    setSession(res.data, "SIGNED_IN");
    return { data: { session: res.data, user: res.data.user }, error: null };
  },
  async signUp({ email, password, options }: { email: string; password: string; options?: { data?: any } }) {
    const res = await request<AppSession>(endpoints.register, {
      method: "POST",
      body: JSON.stringify({ email, password, full_name: options?.data?.full_name ?? "" }),
    });
    if (res.error) return { data: { session: null }, error: res.error };
    setSession(res.data, "SIGNED_IN");
    return { data: { session: res.data, user: res.data.user }, error: null };
  },
  async signOut() {
    setSession(null, "SIGNED_OUT");
    return { error: null };
  },
  async resetPasswordForEmail(email: string, _opts?: { redirectTo?: string }) {
    const res = await request(endpoints.forgotPassword, {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    return { data: res.data, error: res.error };
  },
  async updateUser({ password }: { password: string }) {
    const token = new URLSearchParams(window.location.search).get("token");
    const res = token
      ? await request(endpoints.resetPassword, { method: "POST", body: JSON.stringify({ token, password }) })
      : await request(endpoints.changePassword, { method: "POST", body: JSON.stringify({ password }) });
    return { data: res.data, error: res.error };
  },
};

// -------------------------------------------------------------- storage
const publicUrls = new Map<string, string>();

const storage = {
  from(bucket: string) {
    return {
      async upload(fileName: string, file: File, _opts?: { upsert?: boolean }) {
        const form = new FormData();
        form.append("file", file);
        form.append("bucket", bucket);
        const res = await request<{ url: string; path: string }>(endpoints.upload, {
          method: "POST",
          body: form,
        });
        if (res.error) return { data: null, error: res.error };
        publicUrls.set(`${bucket}/${fileName}`, res.data.url);
        return { data: { path: res.data.path }, error: null };
      },
      getPublicUrl(fileName: string) {
        const cached = publicUrls.get(`${bucket}/${fileName}`);
        return { data: { publicUrl: cached ?? `${API_BASE.replace(/\/api$/, "")}/uploads/${bucket}/${fileName}` } };
      },
      async remove(names: string[]) {
        for (const name of names) {
          await request(`${endpoints.upload}?bucket=${bucket}&name=${encodeURIComponent(name.split("/").pop() || name)}`, {
            method: "DELETE",
          });
        }
        return { data: null, error: null };
      },
    };
  },
};

// ------------------------------------------------------------ functions
const functions = {
  async invoke(name: string, _opts?: any) {
    if (name === "database-backup") {
      const res = await request<any>(endpoints.backup, { method: "GET" });
      return { data: res.data, error: res.error };
    }
    if (name === "create-user") {
      const res = await request<any>(endpoints.users, {
        method: "POST",
        body: JSON.stringify(_opts?.body ?? {}),
      });
      return { data: res.data, error: res.error };
    }
    return { data: null, error: { message: `Unknown function "${name}"` } };
  },
};

// ---------------------------------------------------------------- client
export const db = {
  from<T = any>(table: string) {
    return new QueryBuilder<T>(table);
  },
  auth,
  storage,
  functions,
  request,
  get session() {
    return session;
  },
};

/** Alias kept so existing imports named `supabase` keep compiling. */
export const supabase = db;
export default db;
