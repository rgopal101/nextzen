<?php
/**
 * Always-fresh XML sitemap generated straight from the database.
 * Served at /api/sitemap.xml — point Search Console here, or proxy it
 * from /sitemap.xml in your host's rewrite rules.
 */
require_once __DIR__ . '/db.php';

function sitemap_base_url(): string
{
    $row = db_one("SELECT `value` FROM site_settings WHERE `key` = 'site_url'");
    $val = $row ? json_decode($row['value'], true) : null;
    if (is_array($val)) $val = $val['url'] ?? null;
    if (!$val) {
        $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
        $val = $scheme . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost');
    }
    return rtrim((string)$val, '/');
}

function sitemap_url(string $base, string $path, ?string $lastmod, string $freq, string $priority): string
{
    $out  = "  <url>\n    <loc>" . htmlspecialchars($base . $path, ENT_XML1) . "</loc>\n";
    if ($lastmod) $out .= "    <lastmod>" . substr($lastmod, 0, 10) . "</lastmod>\n";
    $out .= "    <changefreq>$freq</changefreq>\n    <priority>$priority</priority>\n  </url>\n";
    return $out;
}

function handle_sitemap(): void
{
    $base = sitemap_base_url();

    $xml  = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n";
    $xml .= "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n";

    foreach ([
        ['/', 'weekly', '1.0'],
        ['/about', 'monthly', '0.7'],
        ['/services', 'weekly', '0.9'],
        ['/projects', 'weekly', '0.8'],
        ['/blog', 'weekly', '0.8'],
        ['/testimonials', 'monthly', '0.6'],
        ['/contact', 'monthly', '0.7'],
    ] as [$p, $f, $pr]) {
        $xml .= sitemap_url($base, $p, null, $f, $pr);
    }

    foreach (db_all("SELECT slug, updated_at FROM services WHERE status = 'active'") as $r) {
        $xml .= sitemap_url($base, '/services/' . $r['slug'], $r['updated_at'], 'monthly', '0.8');
    }
    foreach (db_all("SELECT slug, updated_at FROM posts WHERE status = 'published'") as $r) {
        $xml .= sitemap_url($base, '/blog/' . $r['slug'], $r['updated_at'], 'monthly', '0.7');
    }
    foreach (db_all("SELECT slug, updated_at FROM pages WHERE status = 'published'") as $r) {
        $xml .= sitemap_url($base, '/page/' . $r['slug'], $r['updated_at'], 'monthly', '0.5');
    }

    $xml .= "</urlset>\n";

    header('Content-Type: application/xml; charset=UTF-8');
    echo $xml;
    exit;
}
