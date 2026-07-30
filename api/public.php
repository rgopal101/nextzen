<?php
/**
 * Public (no-auth) frontend API — read-only endpoints for the website.
 *
 *   GET  /api/public/home
 *   GET  /api/public/settings
 *   GET  /api/public/menus/{slug}
 *   GET  /api/public/services            ?limit=&offset=
 *   GET  /api/public/services/{slug}
 *   GET  /api/public/projects            ?limit=&offset=
 *   GET  /api/public/projects/{slug}
 *   GET  /api/public/posts               ?limit=&offset=&q=
 *   GET  /api/public/posts/{slug}
 *   GET  /api/public/pages/{slug}
 *   GET  /api/public/testimonials
 *   GET  /api/public/sliders
 *   GET  /api/public/faqs
 *   GET  /api/public/search?q=
 */
require_once __DIR__ . '/db.php';

function pub_int($key, $default, $max = 100): int
{
    $v = isset($_GET[$key]) ? (int)$_GET[$key] : $default;
    return max(0, min($v, $max));
}

function pub_settings(): array
{
    $out = [];
    foreach (db_all('SELECT `key`, `value` FROM site_settings') as $r) {
        $out[$r['key']] = json_decode($r['value'], true);
    }
    return $out;
}

function pub_menu(string $slug): array
{
    $menu = db_one('SELECT id, name, slug FROM menus WHERE slug = ?', [$slug]);
    if (!$menu) return [];
    $items = decode_rows('menu_items', db_all(
        "SELECT * FROM menu_items WHERE menu_id = ? AND status = 'active' ORDER BY sort_order ASC, created_at ASC",
        [$menu['id']]
    ));
    // nest children under their parent
    $byId = [];
    foreach ($items as $i) { $i['children'] = []; $byId[$i['id']] = $i; }
    $tree = [];
    foreach ($byId as $id => $_) {
        $node = &$byId[$id];
        $pid  = $node['parent_id'] ?? null;
        if ($pid && isset($byId[$pid])) $byId[$pid]['children'][] = &$node;
        else $tree[] = &$node;
        unset($node);
    }
    return $tree;
}

function pub_services(int $limit = 100, int $offset = 0): array
{
    return decode_rows('services', db_all(
        "SELECT * FROM services WHERE status = 'active'
          ORDER BY sort_order ASC, created_at DESC LIMIT ? OFFSET ?", [$limit, $offset]));
}

function pub_projects(int $limit = 100, int $offset = 0): array
{
    return decode_rows('projects', db_all(
        "SELECT * FROM projects ORDER BY sort_order ASC, created_at DESC LIMIT ? OFFSET ?",
        [$limit, $offset]));
}

function pub_posts(int $limit = 100, int $offset = 0, string $q = ''): array
{
    if ($q !== '') {
        $like = '%' . $q . '%';
        return decode_rows('posts', db_all(
            "SELECT * FROM posts WHERE status = 'published' AND (title LIKE ? OR excerpt LIKE ? OR content LIKE ?)
              ORDER BY created_at DESC LIMIT ? OFFSET ?", [$like, $like, $like, $limit, $offset]));
    }
    return decode_rows('posts', db_all(
        "SELECT * FROM posts WHERE status = 'published' ORDER BY created_at DESC LIMIT ? OFFSET ?",
        [$limit, $offset]));
}

function handle_public(array $segments, string $method): void
{
    if ($method !== 'GET') json_error('Method not allowed', 405);

    $res  = $segments[1] ?? '';
    $slug = $segments[2] ?? '';
    $limit  = pub_int('limit', 100);
    $offset = pub_int('offset', 0, 100000);

    switch ($res) {
        case 'home':
            json_out(['data' => [
                'settings'     => pub_settings(),
                'sliders'      => decode_rows('homepage_sliders', db_all(
                    "SELECT * FROM homepage_sliders WHERE status = 'active' ORDER BY sort_order ASC")),
                'services'     => pub_services(12),
                'projects'     => pub_projects(6),
                'posts'        => pub_posts(3),
                'testimonials' => decode_rows('testimonials', db_all(
                    "SELECT * FROM testimonials ORDER BY sort_order ASC, created_at DESC LIMIT 12")),
                'menus'        => [
                    'top-navbar'           => pub_menu('top-navbar'),
                    'footer-quick-links'   => pub_menu('footer-quick-links'),
                    'footer-services'      => pub_menu('footer-services'),
                ],
            ], 'error' => null]);

        case 'settings':
            json_out(['data' => pub_settings(), 'error' => null]);

        case 'menus':
            if (!$slug) json_error('Menu slug is required');
            json_out(['data' => pub_menu($slug), 'error' => null]);

        case 'services':
            if ($slug) {
                $row = db_one("SELECT * FROM services WHERE slug = ? AND status = 'active'", [$slug]);
                if (!$row) json_error('Service not found', 404);
                json_out(['data' => [
                    'service' => decode_row('services', $row),
                    'related' => decode_rows('services', db_all(
                        "SELECT * FROM services WHERE status='active' AND slug <> ? ORDER BY sort_order ASC LIMIT 3",
                        [$slug])),
                ], 'error' => null]);
            }
            json_out(['data' => pub_services($limit, $offset), 'error' => null]);

        case 'projects':
            if ($slug) {
                $row = db_one("SELECT * FROM projects WHERE slug = ?", [$slug]);
                if (!$row) json_error('Project not found', 404);
                json_out(['data' => decode_row('projects', $row), 'error' => null]);
            }
            json_out(['data' => pub_projects($limit, $offset), 'error' => null]);

        case 'posts':
            if ($slug) {
                $row = db_one("SELECT * FROM posts WHERE slug = ? AND status = 'published'", [$slug]);
                if (!$row) json_error('Post not found', 404);
                json_out(['data' => [
                    'post'   => decode_row('posts', $row),
                    'recent' => decode_rows('posts', db_all(
                        "SELECT id, title, slug, excerpt, featured_image, created_at FROM posts
                          WHERE status='published' AND slug <> ? ORDER BY created_at DESC LIMIT 4", [$slug])),
                ], 'error' => null]);
            }
            json_out(['data' => pub_posts($limit, $offset, trim($_GET['q'] ?? '')), 'error' => null]);

        case 'pages':
            if (!$slug) json_error('Page slug is required');
            $row = db_one("SELECT * FROM pages WHERE slug = ? AND status = 'published'", [$slug]);
            if (!$row) json_error('Page not found', 404);
            json_out(['data' => decode_row('pages', $row), 'error' => null]);

        case 'testimonials':
            json_out(['data' => decode_rows('testimonials', db_all(
                "SELECT * FROM testimonials ORDER BY sort_order ASC, created_at DESC LIMIT ? OFFSET ?",
                [$limit, $offset])), 'error' => null]);

        case 'sliders':
            json_out(['data' => decode_rows('homepage_sliders', db_all(
                "SELECT * FROM homepage_sliders WHERE status = 'active' ORDER BY sort_order ASC")), 'error' => null]);

        case 'faqs':
            json_out(['data' => decode_rows('chatbot_faqs', db_all(
                "SELECT * FROM chatbot_faqs ORDER BY created_at ASC")), 'error' => null]);

        case 'search':
            $q = trim($_GET['q'] ?? '');
            if ($q === '') json_out(['data' => ['services' => [], 'posts' => [], 'pages' => []], 'error' => null]);
            $like = '%' . $q . '%';
            json_out(['data' => [
                'services' => decode_rows('services', db_all(
                    "SELECT id,title,slug,short_description FROM services
                      WHERE status='active' AND (title LIKE ? OR short_description LIKE ?) LIMIT 10", [$like, $like])),
                'posts'    => decode_rows('posts', db_all(
                    "SELECT id,title,slug,excerpt FROM posts
                      WHERE status='published' AND (title LIKE ? OR excerpt LIKE ?) LIMIT 10", [$like, $like])),
                'pages'    => decode_rows('pages', db_all(
                    "SELECT id,title,slug FROM pages WHERE status='published' AND title LIKE ? LIMIT 10", [$like])),
            ], 'error' => null]);
    }

    json_error('Unknown public route', 404);
}
