// Runs before `vite dev` and `vite build` (predev/prebuild hooks); writes public/sitemap.xml.
// Dynamic entries come from the public PHP API (VITE_API_BASE_URL). When the API is
// unreachable at build time the static routes are still written.

import { writeFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = "https://nextzen.lovable.app";

const API_BASE = (process.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
}

const staticEntries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/about", changefreq: "monthly", priority: "0.7" },
  { path: "/services", changefreq: "weekly", priority: "0.9" },
  { path: "/projects", changefreq: "weekly", priority: "0.8" },
  { path: "/blog", changefreq: "weekly", priority: "0.8" },
  { path: "/testimonials", changefreq: "monthly", priority: "0.6" },
  { path: "/contact", changefreq: "monthly", priority: "0.7" },
];

const isoDate = (value: unknown): string | undefined => {
  if (typeof value !== "string" || !value.trim()) return undefined;
  const d = new Date(value.replace(" ", "T"));
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
};

async function fetchPublic<T>(path: string): Promise<T[]> {
  if (!API_BASE) return [];
  try {
    const res = await fetch(`${API_BASE}/public/${path}`);
    if (!res.ok) return [];
    const json = await res.json();
    return Array.isArray(json?.data) ? (json.data as T[]) : [];
  } catch {
    return [];
  }
}

async function collectEntries(): Promise<SitemapEntry[]> {
  const [services, posts, pages] = await Promise.all([
    fetchPublic<any>("services?limit=100"),
    fetchPublic<any>("posts?limit=100"),
    fetchPublic<any>("pages?limit=100"),
  ]);

  const dynamic: SitemapEntry[] = [
    ...services
      .filter((s) => s?.slug)
      .map((s) => ({
        path: `/services/${s.slug}`,
        lastmod: isoDate(s.updated_at),
        changefreq: "monthly" as const,
        priority: "0.8",
      })),
    ...posts
      .filter((p) => p?.slug)
      .map((p) => ({
        path: `/blog/${p.slug}`,
        lastmod: isoDate(p.updated_at),
        changefreq: "monthly" as const,
        priority: "0.7",
      })),
    ...pages
      .filter((p) => p?.slug)
      .map((p) => ({
        path: `/page/${p.slug}`,
        lastmod: isoDate(p.updated_at),
        changefreq: "monthly" as const,
        priority: "0.5",
      })),
  ];

  return [...staticEntries, ...dynamic];
}

function generateSitemap(entries: SitemapEntry[]) {
  const urls = entries.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

const entries = await collectEntries();
writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries));
console.log(`sitemap.xml written (${entries.length} entries)`);
