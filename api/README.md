# Nextzen Softech — PHP API

Everything server-side lives in this folder. Upload `api/` to your host (PHP 8+, MySQL/MariaDB),
import `database/schema.sql` then `database/data.sql`, and set your credentials in `config.php`.
The React app talks to it through `VITE_API_BASE_URL` (e.g. `https://yourdomain.com/api`).

## Files

| File | Purpose |
|---|---|
| `index.php` | Front controller — all routing |
| `config.php` | DB credentials, CORS, JWT secret, upload paths |
| `db.php` | mysqli connection + prepared-statement helpers, JSON column encode/decode |
| `auth.php` | JWT issue/verify, `require_auth()`, `require_admin()`, role loading |
| `public.php` | Public read-only frontend endpoints |
| `mail.php` | Templated emails: lead notification, auto-reply, invoice |
| `upload.php` | Image uploads / deletes (local `uploads/` buckets) |
| `backup.php` | Full `.sql` dump (schema + data) |
| `sitemap.php` | Live XML sitemap built from the database |
| `.htaccess` | Rewrites everything to `index.php` |

## Frontend (public, no auth)

| Method | Endpoint | Returns |
|---|---|---|
| GET | `/api/public/home` | settings, sliders, services, projects, posts, testimonials, menus |
| GET | `/api/public/settings` | all site settings as a key/value map |
| GET | `/api/public/menus/{slug}` | nested menu tree (`top-navbar`, `footer-quick-links`, `footer-services`) |
| GET | `/api/public/services` | active services (`?limit=&offset=`) |
| GET | `/api/public/services/{slug}` | one service + related |
| GET | `/api/public/projects` | projects list |
| GET | `/api/public/projects/{id}` | one project |
| GET | `/api/public/posts` | published posts (`?limit=&offset=&q=`) |
| GET | `/api/public/posts/{slug}` | one post + recent posts |
| GET | `/api/public/pages/{slug}` | one published page |
| GET | `/api/public/testimonials` | testimonials |
| GET | `/api/public/sliders` | active homepage sliders |
| GET | `/api/public/faqs` | chatbot FAQs |
| GET | `/api/public/search?q=` | services, posts and pages matching `q` |
| POST | `/api/contact` | saves a lead and emails the admin |
| GET | `/api/sitemap.xml` | live XML sitemap |
| GET | `/api/health` | status check |

Typed client: `src/api/public.ts` (`publicApi.home()`, `publicApi.contact({...})`, …).

## Auth

| Method | Endpoint |
|---|---|
| POST | `/api/auth/login` `{email,password}` |
| POST | `/api/auth/register` `{email,password,full_name}` |
| GET | `/api/auth/me` |
| POST | `/api/auth/forgot-password` `{email}` |
| POST | `/api/auth/reset-password` `{token,password}` |
| POST | `/api/auth/change-password` `{password}` |

Send the JWT as `Authorization: Bearer <token>`.

## Backend / admin

| Method | Endpoint | Notes |
|---|---|---|
| GET/POST/PATCH/DELETE | `/api/table/{table}` | generic CRUD, filters `?f[]=eq:col:value`, `order[]`, `limit`, `offset`, `single` |
| GET/POST/DELETE | `/api/users` | list, create, delete users (admin) |
| GET | `/api/dashboard/stats` | counts + paid revenue |
| POST/DELETE | `/api/upload` | multipart `file`, `bucket` |
| GET | `/api/backup` | full SQL dump |
| POST | `/api/invoices/send` | `{invoice_id, to?}` emails an invoice |
| GET | `/api/settings` | site settings map |

Table access is governed by the `$POLICY` map at the top of `index.php`
(`public` / `self` / `auth` / `admin` per table), which replaces database row-level security.

Client bridge: `src/lib/api-client.ts` exposes the same chainable surface the app already uses
(`db.from("posts").select("*").eq("status","published")`, `db.auth.*`, `db.storage.*`).
