/**
 * Typed helpers for the public (no-auth) frontend API.
 * Every call hits `${API_BASE}/public/...` and returns `{ data, error }`.
 */
import { API_BASE } from "@/api";
import type { Result } from "@/lib/api-client";

async function get<T>(path: string, params?: Record<string, string | number | undefined>): Promise<Result<T>> {
  const qs = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  });
  const url = `${API_BASE}/public/${path}${qs.toString() ? `?${qs}` : ""}`;
  try {
    const res = await fetch(url);
    const json = await res.json().catch(() => null);
    if (!res.ok || json?.error) {
      return { data: null as T, error: { message: json?.error?.message || `Request failed (${res.status})` } };
    }
    return { data: json?.data as T, error: null };
  } catch (err: any) {
    return { data: null as T, error: { message: err?.message || "Network error" } };
  }
}

export interface MenuItem {
  id: string;
  title: string;
  url: string;
  target: string;
  parent_id: string | null;
  order_no: number;
  children: MenuItem[];
}

export const publicApi = {
  home: () => get<any>("home"),
  settings: () => get<Record<string, any>>("settings"),
  menu: (slug: string) => get<MenuItem[]>(`menus/${slug}`),
  services: (limit = 100, offset = 0) => get<any[]>("services", { limit, offset }),
  service: (slug: string) => get<{ service: any; related: any[] }>(`services/${slug}`),
  projects: (limit = 100, offset = 0) => get<any[]>("projects", { limit, offset }),
  project: (id: string) => get<any>(`projects/${id}`),
  posts: (limit = 100, offset = 0, q?: string) => get<any[]>("posts", { limit, offset, q }),
  post: (slug: string) => get<{ post: any; recent: any[] }>(`posts/${slug}`),
  page: (slug: string) => get<any>(`pages/${slug}`),
  testimonials: (limit = 100) => get<any[]>("testimonials", { limit }),
  sliders: () => get<any[]>("sliders"),
  faqs: () => get<any[]>("faqs"),
  search: (q: string) => get<{ services: any[]; posts: any[]; pages: any[] }>("search", { q }),

  /** Contact form submission — stores a lead and emails the admin. */
  async contact(payload: { name: string; email: string; phone?: string; message?: string; source_page?: string }) {
    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || json?.error) {
        return { data: null, error: { message: json?.error?.message || "Could not send your message" } };
      }
      return { data: json.data, error: null };
    } catch (err: any) {
      return { data: null, error: { message: err?.message || "Network error" } };
    }
  },
};

export default publicApi;
