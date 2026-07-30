# Move the project to a PHP + MySQL (mysqli) backend

Today the app runs entirely on Lovable Cloud (Postgres, row-level security, auth, storage, edge functions). Moving to PHP means rebuilding all of that in plain PHP: authentication, permissions, file uploads and every data endpoint. Below is what gets built.

## 1. MySQL database

A single `database/schema.sql` file (import via phpMyAdmin or CLI) containing all 18 tables, converted from Postgres to MySQL/InnoDB:

`users` (replaces auth users + profiles), `user_roles`, `services`, `projects`, `posts`, `pages`, `menus`, `menu_items`, `testimonials`, `leads`, `clients`, `invoices`, `invoice_items`, `site_settings`, `homepage_sliders`, `chatbot_faqs`, `email_templates`, `activity_logs`.

Conversions: `uuid` → `CHAR(36)` with UUIDs generated in PHP; `jsonb` → `JSON`; `text[]` → `JSON`; enums → MySQL `ENUM`; `now()` defaults → `CURRENT_TIMESTAMP`. Plus a `seed.sql` with the current live content (services, sliders, testimonials, menus, settings) so the new site isn't empty.

## 2. PHP API

A self-contained `api/` folder, no framework, mysqli only:

```text
api/
  config.php          DB credentials, CORS, JSON helpers
  db.php              mysqli connection + prepared-statement helpers
  auth.php            JWT issue/verify, password hashing, role checks
  upload.php          image uploads to /uploads (services, sliders, branding)
  index.php           front controller / router
  routes/             auth, services, projects, posts, pages, menus,
                      testimonials, leads, clients, invoices, settings,
                      sliders, users, dashboard, backup
```

Behaviour:
- Auth: `POST /api/login`, `/api/register`, `/api/me`, password reset. Passwords via `password_hash`; sessions via signed JWT in `Authorization: Bearer`.
- Permissions: replaces row-level security. Public GET endpoints only return published rows; every write requires a valid token, and admin-only routes check the `user_roles` table server-side.
- Each resource gets standard list / get-by-slug-or-id / create / update / delete endpoints.
- Invoices return their line items nested; totals recomputed server-side.
- `/api/backup` streams a full `mysqldump`-style `.sql` export, matching the current admin Backup page.
- All queries use prepared statements (no string-concatenated SQL).

## 3. React frontend

- `src/api/index.ts` becomes the single base-URL + endpoint list, driven by `VITE_API_BASE_URL`.
- New `src/lib/api-client.ts`: fetch wrapper that attaches the JWT, parses errors, handles uploads.
- `src/contexts/AuthContext.tsx` switches from Cloud auth to the PHP login/JWT, storing the token in localStorage and exposing the same `user` / `isAdmin` / `loading` shape so `ProtectedRoute` keeps working.
- Every `supabase.from(...)` call across the public pages, admin pages and hooks (`use-admin-table`, `use-site-settings`, `use-menu`) is rewritten to call the PHP endpoints. Component markup and design are untouched.
- Image uploads point at the PHP upload endpoint instead of Cloud storage.

## 4. Deployment notes

A `README-PHP.md` covering: importing the SQL, setting DB credentials, the `.htaccess` rewrite for pretty routes, `uploads/` permissions, allowed CORS origin, and creating the first admin user.

## Things to be aware of

- The PHP API cannot run inside this preview sandbox (it only serves the React app). The PHP code will be written and committed here, but you'll need to host it (any shared host / cPanel / VPS with PHP 8 + MySQL) and point `VITE_API_BASE_URL` at it before the site shows data.
- Until that host is live, the preview will show empty pages, since Cloud calls will have been removed.
- Existing Cloud data must be exported and imported into MySQL; the seed file covers current content, but anything added later needs a fresh export.
- Realtime features (live chat) become polling-based, as PHP has no websocket layer here.

## Suggested order

1. `schema.sql` + `seed.sql`
2. `api/` core (config, db, auth, router, upload)
3. Resource routes
4. Frontend api-client + AuthContext
5. Rewrite public pages, then admin pages
6. README and cleanup of Cloud code
