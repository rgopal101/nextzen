<?php
/**
 * Nextzen Softech — PHP API front controller (mysqli, no framework)
 *
 * Routes
 *   POST   /api/auth/login            {email,password}
 *   POST   /api/auth/register         {email,password,full_name}
 *   GET    /api/auth/me
 *   POST   /api/auth/forgot-password  {email}
 *   POST   /api/auth/reset-password   {token,password}
 *   POST   /api/auth/change-password  {password}
 *
 *   GET    /api/table/{table}?f[]=eq:col:value&order=col.desc&limit=10&single=1
 *   POST   /api/table/{table}         {rows:[...], upsert:"key"}
 *   PATCH  /api/table/{table}?f[]=eq:id:...   {values:{...}}
 *   DELETE /api/table/{table}?f[]=eq:id:...
 *
 *   POST   /api/upload                multipart: file, bucket
 *   DELETE /api/upload?bucket=..&name=..
 *   GET    /api/dashboard/stats
 *   GET    /api/backup                full .sql dump
 *   POST   /api/users                 admin creates a user
 */

require_once __DIR__ . '/auth.php';

// ------------------------------------------------------------- routing
$base = rtrim(dirname($_SERVER['SCRIPT_NAME']), '/');
$uri  = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH);
$path = trim(substr($uri, strlen($base)), '/');
if ($path === '' && isset($_GET['route'])) $path = trim($_GET['route'], '/');
$segments = $path === '' ? [] : explode('/', $path);
$method   = $_SERVER['REQUEST_METHOD'];

// -------------------------------------------------- table access policy
// read:  'public' | 'admin' ; publicWhere limits anonymous SELECTs
// write: 'admin' | 'public'
$POLICY = [
    'services'         => ['read' => 'public', 'publicWhere' => "status = 'active'",    'write' => 'admin'],
    'projects'         => ['read' => 'public', 'publicWhere' => null,                    'write' => 'admin'],
    'posts'            => ['read' => 'public', 'publicWhere' => "status = 'published'", 'write' => 'admin'],
    'pages'            => ['read' => 'public', 'publicWhere' => "status = 'published'", 'write' => 'admin'],
    'testimonials'     => ['read' => 'public', 'publicWhere' => null,                    'write' => 'admin'],
    'homepage_sliders' => ['read' => 'public', 'publicWhere' => "status = 'active'",    'write' => 'admin'],
    'menus'            => ['read' => 'public', 'publicWhere' => null,                    'write' => 'admin'],
    'menu_items'       => ['read' => 'public', 'publicWhere' => "status = 'active'",    'write' => 'admin'],
    'site_settings'    => ['read' => 'public', 'publicWhere' => null,                    'write' => 'admin'],
    'chatbot_faqs'     => ['read' => 'public', 'publicWhere' => null,                    'write' => 'admin'],
    'leads'            => ['read' => 'admin',  'publicWhere' => null,                    'write' => 'public'], // contact form
    'clients'          => ['read' => 'admin',  'publicWhere' => null,                    'write' => 'admin'],
    'invoices'         => ['read' => 'admin',  'publicWhere' => null,                    'write' => 'admin'],
    'invoice_items'    => ['read' => 'admin',  'publicWhere' => null,                    'write' => 'admin'],
    'email_templates'  => ['read' => 'admin',  'publicWhere' => null,                    'write' => 'admin'],
    'activity_logs'    => ['read' => 'admin',  'publicWhere' => null,                    'write' => 'auth'],
    'profiles'         => ['read' => 'self',   'publicWhere' => null,                    'write' => 'admin'],
    'user_roles'       => ['read' => 'self',   'publicWhere' => null,                    'write' => 'admin'],
];

// ---------------------------------------------------------------- auth
if (($segments[0] ?? '') === 'auth') {
    $action = $segments[1] ?? '';
    $body   = body_json();

    if ($action === 'login' && $method === 'POST') {
        $email = strtolower(trim($body['email'] ?? ''));
        $pass  = (string)($body['password'] ?? '');
        $u = load_user_by_email($email);
        if (!$u || !password_verify($pass, $u['password_hash'])) {
            json_error('Invalid email or password', 401, 'invalid_credentials');
        }
        json_out(['data' => issue_session($u), 'error' => null]);
    }

    if ($action === 'register' && $method === 'POST') {
        $email = strtolower(trim($body['email'] ?? ''));
        $pass  = (string)($body['password'] ?? '');
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_error('A valid email is required');
        if (strlen($pass) < 6) json_error('Password must be at least 6 characters');
        if (load_user_by_email($email)) json_error('An account with this email already exists', 409);

        $id = uuid_v4();
        db_exec('INSERT INTO users (id,email,password_hash,full_name) VALUES (?,?,?,?)',
            [$id, $email, password_hash($pass, PASSWORD_DEFAULT), trim($body['full_name'] ?? '')]);
        db_exec('INSERT INTO profiles (id,email,full_name) VALUES (?,?,?)',
            [$id, $email, trim($body['full_name'] ?? '')]);
        // First ever user becomes super_admin
        $count = (int)(db_one('SELECT COUNT(*) c FROM users')['c'] ?? 0);
        if ($count === 1) {
            db_exec('INSERT INTO user_roles (id,user_id,role) VALUES (?,?,?)', [uuid_v4(), $id, 'super_admin']);
        }
        $u = load_user_by_email($email);
        json_out(['data' => issue_session($u), 'error' => null], 201);
    }

    if ($action === 'me' && $method === 'GET') {
        $u = current_user();
        json_out(['data' => $u ? user_payload($u) : null, 'error' => null]);
    }

    if ($action === 'change-password' && $method === 'POST') {
        $u = require_auth();
        $pass = (string)($body['password'] ?? '');
        if (strlen($pass) < 6) json_error('Password must be at least 6 characters');
        db_exec('UPDATE users SET password_hash = ? WHERE id = ?', [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
        json_out(['data' => ['ok' => true], 'error' => null]);
    }

    if ($action === 'forgot-password' && $method === 'POST') {
        $u = load_user_by_email($body['email'] ?? '');
        $token = null;
        if ($u) {
            $token = bin2hex(random_bytes(24));
            db_exec('UPDATE users SET reset_token = ?, reset_expires = DATE_ADD(NOW(), INTERVAL 1 HOUR) WHERE id = ?',
                [$token, $u['id']]);
            // Email the link from your host, e.g. mail($u['email'], 'Reset your password', $link);
        }
        json_out(['data' => ['ok' => true, 'token' => $token], 'error' => null]);
    }

    if ($action === 'reset-password' && $method === 'POST') {
        $token = (string)($body['token'] ?? '');
        $pass  = (string)($body['password'] ?? '');
        if (strlen($pass) < 6) json_error('Password must be at least 6 characters');
        $u = db_one('SELECT * FROM users WHERE reset_token = ? AND reset_expires > NOW()', [$token]);
        if (!$u) json_error('This reset link is invalid or has expired', 400);
        db_exec('UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?',
            [password_hash($pass, PASSWORD_DEFAULT), $u['id']]);
        json_out(['data' => ['ok' => true], 'error' => null]);
    }

    json_error('Unknown auth route', 404);
}

// ------------------------------------------------------- admin: users
if (($segments[0] ?? '') === 'users') {
    require_admin();
    if ($method === 'GET') {
        $rows = db_all('SELECT u.id, u.email, u.full_name, u.avatar_url, u.created_at,
                               GROUP_CONCAT(r.role) AS roles
                          FROM users u LEFT JOIN user_roles r ON r.user_id = u.id
                         GROUP BY u.id ORDER BY u.created_at DESC');
        foreach ($rows as &$r) $r['roles'] = $r['roles'] ? explode(',', $r['roles']) : [];
        json_out(['data' => $rows, 'error' => null]);
    }
    if ($method === 'POST') {
        $b = body_json();
        $email = strtolower(trim($b['email'] ?? ''));
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_error('A valid email is required');
        if (load_user_by_email($email)) json_error('An account with this email already exists', 409);
        $id = uuid_v4();
        db_exec('INSERT INTO users (id,email,password_hash,full_name) VALUES (?,?,?,?)',
            [$id, $email, password_hash((string)($b['password'] ?? uuid_v4()), PASSWORD_DEFAULT), trim($b['full_name'] ?? '')]);
        db_exec('INSERT INTO profiles (id,email,full_name) VALUES (?,?,?)', [$id, $email, trim($b['full_name'] ?? '')]);
        if (!empty($b['role'])) {
            db_exec('INSERT INTO user_roles (id,user_id,role) VALUES (?,?,?)', [uuid_v4(), $id, $b['role']]);
        }
        json_out(['data' => ['id' => $id, 'email' => $email], 'error' => null], 201);
    }
    if ($method === 'DELETE') {
        $id = $_GET['id'] ?? '';
        db_exec('DELETE FROM users WHERE id = ?', [$id]);
        json_out(['data' => ['ok' => true], 'error' => null]);
    }
    json_error('Unknown users route', 404);
}

// --------------------------------------------------- dashboard summary
if ($path === 'dashboard/stats' && $method === 'GET') {
    require_admin();
    $count = fn(string $t) => (int)(db_one("SELECT COUNT(*) c FROM `$t`")['c'] ?? 0);
    json_out(['data' => [
        'services'     => $count('services'),
        'projects'     => $count('projects'),
        'posts'        => $count('posts'),
        'pages'        => $count('pages'),
        'leads'        => $count('leads'),
        'clients'      => $count('clients'),
        'invoices'     => $count('invoices'),
        'testimonials' => $count('testimonials'),
        'revenue'      => (float)(db_one("SELECT COALESCE(SUM(total),0) s FROM invoices WHERE status='paid'")['s'] ?? 0),
    ], 'error' => null]);
}

// ----------------------------------------------------------- uploads
if (($segments[0] ?? '') === 'upload') {
    require_once __DIR__ . '/upload.php';
    handle_upload($method);
}

// ------------------------------------------------------------ backup
if (($segments[0] ?? '') === 'backup') {
    require_admin();
    require_once __DIR__ . '/backup.php';
    handle_backup();
}

// ------------------------------------------------------ xml sitemap
if (($path === 'sitemap.xml' || $path === 'sitemap') && $method === 'GET') {
    require_once __DIR__ . '/sitemap.php';
    handle_sitemap();
}

// ------------------------------------------- public frontend read API
if (($segments[0] ?? '') === 'public') {
    require_once __DIR__ . '/public.php';
    handle_public($segments, $method);
}

// ------------------------------------------------- contact form + mail
if ($path === 'contact' && $method === 'POST') {
    require_once __DIR__ . '/mail.php';
    $b = body_json();
    $name  = trim($b['name'] ?? '');
    $email = strtolower(trim($b['email'] ?? ''));
    if ($name === '') json_error('Your name is required');
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) json_error('A valid email is required');

    $lead = [
        'id'          => uuid_v4(),
        'name'        => $name,
        'email'       => $email,
        'phone'       => trim($b['phone'] ?? ''),
        'message'     => trim($b['message'] ?? ''),
        'source_page' => trim($b['source_page'] ?? ''),
    ];
    db_exec('INSERT INTO leads (id,name,email,phone,message,source_page) VALUES (?,?,?,?,?,?)',
        array_values($lead));
    notify_new_lead($lead);
    json_out(['data' => ['ok' => true, 'id' => $lead['id']], 'error' => null], 201);
}

// --------------------------------------------------- email an invoice
if ($path === 'invoices/send' && $method === 'POST') {
    require_admin();
    require_once __DIR__ . '/mail.php';
    $b  = body_json();
    $id = $b['invoice_id'] ?? '';
    $inv = db_one('SELECT * FROM invoices WHERE id = ?', [$id]);
    if (!$inv) json_error('Invoice not found', 404);
    $to = $b['to'] ?? ($inv['client_email'] ?? '');
    if (!$to) json_error('No recipient email for this invoice');
    $ok = send_invoice_mail($inv, $to);
    json_out(['data' => ['sent' => $ok], 'error' => null]);
}

// ------------------------------------------- public settings (no auth)
if ($path === 'settings' && $method === 'GET') {
    $rows = db_all('SELECT `key`, `value` FROM site_settings');
    $out = [];
    foreach ($rows as $r) $out[$r['key']] = json_decode($r['value'], true);
    json_out(['data' => $out, 'error' => null]);
}



// -------------------------------------------------------- table CRUD
if (($segments[0] ?? '') === 'table') {
    $table = $segments[1] ?? '';
    if (!isset($POLICY[$table])) json_error("Unknown table '$table'", 404, 'unknown_table');
    $policy = $POLICY[$table];
    $cols   = table_columns($table);
    if (!$cols) json_error("Table '$table' does not exist in the database", 500, 'missing_table');

    /** Build a WHERE clause from f[]=op:column:value filters. */
    $buildWhere = function (array $extra = []) use ($cols, $table): array {
        $where = [];
        $params = [];
        $filters = $_GET['f'] ?? [];
        if (is_string($filters)) $filters = [$filters];
        foreach ($filters as $f) {
            $parts = explode(':', $f, 3);
            if (count($parts) < 2) continue;
            [$op, $col] = $parts;
            $val = $parts[2] ?? '';
            if (!isset($cols[$col])) continue;
            $c = "`$col`";
            switch ($op) {
                case 'eq':   $where[] = "$c = ?";        $params[] = $val; break;
                case 'neq':  $where[] = "$c <> ?";       $params[] = $val; break;
                case 'gt':   $where[] = "$c > ?";        $params[] = $val; break;
                case 'gte':  $where[] = "$c >= ?";       $params[] = $val; break;
                case 'lt':   $where[] = "$c < ?";        $params[] = $val; break;
                case 'lte':  $where[] = "$c <= ?";       $params[] = $val; break;
                case 'like':
                case 'ilike':$where[] = "$c LIKE ?";     $params[] = str_replace('*', '%', $val); break;
                case 'isnull':   $where[] = "$c IS NULL"; break;
                case 'notnull':  $where[] = "$c IS NOT NULL"; break;
                case 'in':
                    $vals = array_filter(explode(',', $val), fn($v) => $v !== '');
                    if (!$vals) { $where[] = '1=0'; break; }
                    $where[] = "$c IN (" . implode(',', array_fill(0, count($vals), '?')) . ')';
                    foreach ($vals as $v) $params[] = $v;
                    break;
            }
        }
        foreach ($extra as $e) $where[] = $e;
        return [$where ? 'WHERE ' . implode(' AND ', $where) : '', $params];
    };

    // ------------------------------------------------------------ read
    if ($method === 'GET') {
        $extra = [];
        if ($policy['read'] === 'admin') {
            require_admin();
        } elseif ($policy['read'] === 'self') {
            $me = require_auth();
            if (!user_is_admin()) {
                $ownCol = isset($cols['user_id']) ? 'user_id' : 'id';
                $extra[] = "`$ownCol` = " . "'" . db()->real_escape_string($me['id']) . "'";
            }
        } elseif (!user_is_admin() && $policy['publicWhere']) {
            $extra[] = $policy['publicWhere'];
        }


        [$whereSql, $params] = $buildWhere($extra);

        $select = '*';
        if (!empty($_GET['select']) && $_GET['select'] !== '*') {
            $picked = array_values(array_filter(
                array_map('trim', explode(',', $_GET['select'])),
                fn($c) => isset($cols[$c])
            ));
            if ($picked) $select = '`' . implode('`,`', $picked) . '`';
        }

        $orderSql = '';
        $orders = $_GET['order'] ?? [];
        if (is_string($orders)) $orders = [$orders];
        $orderParts = [];
        foreach ($orders as $o) {
            [$c, $dir] = array_pad(explode('.', $o, 2), 2, 'asc');
            if (isset($cols[$c])) $orderParts[] = "`$c` " . (strtolower($dir) === 'desc' ? 'DESC' : 'ASC');
        }
        if ($orderParts) $orderSql = 'ORDER BY ' . implode(', ', $orderParts);

        $limitSql = '';
        if (!empty($_GET['limit'])) {
            $limit  = max(1, min(1000, (int)$_GET['limit']));
            $offset = max(0, (int)($_GET['offset'] ?? 0));
            $limitSql = "LIMIT $limit OFFSET $offset";
        }

        if (!empty($_GET['count'])) {
            $c = (int)(db_one("SELECT COUNT(*) c FROM `$table` $whereSql", $params)['c'] ?? 0);
            json_out(['data' => [], 'count' => $c, 'error' => null]);
        }

        $rows = decode_rows($table, db_all("SELECT $select FROM `$table` $whereSql $orderSql $limitSql", $params));

        // Nest invoice items when requested
        if ($table === 'invoices' && !empty($_GET['with_items']) && $rows) {
            $ids = array_column($rows, 'id');
            $ph  = implode(',', array_fill(0, count($ids), '?'));
            $items = decode_rows('invoice_items',
                db_all("SELECT * FROM invoice_items WHERE invoice_id IN ($ph) ORDER BY created_at ASC", $ids));
            foreach ($rows as &$r) {
                $r['invoice_items'] = array_values(array_filter($items, fn($i) => $i['invoice_id'] === $r['id']));
            }
            unset($r);
        }

        if (!empty($_GET['single'])) {
            if (!$rows && $_GET['single'] === 'strict') json_error('No rows found', 406, 'no_rows');
            json_out(['data' => $rows[0] ?? null, 'error' => null]);
        }
        json_out(['data' => $rows, 'error' => null]);
    }

    // require write permission for everything below
    if ($policy['write'] === 'admin') require_admin();
    elseif ($policy['write'] === 'auth') require_auth();

    // ---------------------------------------------------------- insert
    if ($method === 'POST') {
        $body   = body_json();
        $rows   = $body['rows'] ?? [];
        $upsert = $body['upsert'] ?? null;      // conflict column
        if (isset($rows['0']) === false && $rows && array_keys($rows) !== range(0, count($rows) - 1)) {
            $rows = [$rows];
        }
        if (!$rows) json_error('No rows supplied');

        $out = [];
        foreach ($rows as $row) {
            if (!is_array($row)) continue;
            $data = [];
            foreach ($row as $k => $v) {
                if (isset($cols[$k])) $data[$k] = encode_value($table, $k, $v);
            }
            $pk = isset($cols['id']) ? 'id' : (isset($cols['key']) ? 'key' : null);
            if ($pk === 'id' && empty($data['id'])) $data['id'] = uuid_v4();
            if (!$data) json_error('No valid columns supplied');

            $names  = array_keys($data);
            $ph     = implode(',', array_fill(0, count($names), '?'));
            $sql    = 'INSERT INTO `' . $table . '` (`' . implode('`,`', $names) . "`) VALUES ($ph)";
            $params = array_values($data);

            if ($upsert || !empty($body['upsert_all'])) {
                $updates = [];
                foreach ($names as $n) {
                    if ($n === $upsert) continue;
                    $updates[] = "`$n` = VALUES(`$n`)";
                }
                if ($updates) $sql .= ' ON DUPLICATE KEY UPDATE ' . implode(', ', $updates);
            }
            db_exec($sql, $params);

            if ($pk) {
                $found = db_one("SELECT * FROM `$table` WHERE `$pk` = ?", [$data[$pk] ?? null]);
                if ($found) $out[] = decode_row($table, $found);
            }
        }
        if ($table === 'leads' && $out) {
            require_once __DIR__ . '/mail.php';
            foreach ($out as $lead) notify_new_lead($lead);
        }
        json_out(['data' => $out, 'error' => null], 201);
    }

    // ---------------------------------------------------------- update
    if ($method === 'PATCH' || $method === 'PUT') {
        $body   = body_json();
        $values = $body['values'] ?? [];
        $set    = [];
        $params = [];
        foreach ($values as $k => $v) {
            if (!isset($cols[$k]) || $k === 'id') continue;
            $set[] = "`$k` = ?";
            $params[] = encode_value($table, $k, $v);
        }
        if (!$set) json_error('Nothing to update');

        [$whereSql, $whereParams] = $buildWhere();
        if ($whereSql === '') json_error('An update requires at least one filter', 400, 'unsafe_update');

        db_exec("UPDATE `$table` SET " . implode(', ', $set) . " $whereSql", array_merge($params, $whereParams));
        $rows = decode_rows($table, db_all("SELECT * FROM `$table` $whereSql", $whereParams));
        if (!empty($_GET['single'])) json_out(['data' => $rows[0] ?? null, 'error' => null]);
        json_out(['data' => $rows, 'error' => null]);
    }

    // ---------------------------------------------------------- delete
    if ($method === 'DELETE') {
        [$whereSql, $whereParams] = $buildWhere();
        if ($whereSql === '') json_error('A delete requires at least one filter', 400, 'unsafe_delete');
        $n = db_exec("DELETE FROM `$table` $whereSql", $whereParams);
        json_out(['data' => ['deleted' => $n], 'error' => null]);
    }

    json_error('Method not allowed', 405);
}

// ------------------------------------------------------------- health
if ($path === '' || $path === 'health') {
    json_out(['data' => ['status' => 'ok', 'time' => date('c')], 'error' => null]);
}

json_error('Route not found: /' . $path, 404, 'not_found');
