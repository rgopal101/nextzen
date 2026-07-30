<?php
require_once __DIR__ . '/db.php';

// ------------------------------------------------------------------ JWT
function b64u(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function b64u_dec(string $s): string { return base64_decode(strtr($s, '-_', '+/')); }

function jwt_encode(array $payload): string
{
    $header = b64u(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $body   = b64u(json_encode($payload));
    $sig    = b64u(hash_hmac('sha256', "$header.$body", JWT_SECRET, true));
    return "$header.$body.$sig";
}

function jwt_decode(string $token): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 3) return null;
    [$h, $b, $s] = $parts;
    $expected = b64u(hash_hmac('sha256', "$h.$b", JWT_SECRET, true));
    if (!hash_equals($expected, $s)) return null;
    $payload = json_decode(b64u_dec($b), true);
    if (!is_array($payload)) return null;
    if (($payload['exp'] ?? 0) < time()) return null;
    return $payload;
}

// ----------------------------------------------------------- current user
function bearer_token(): ?string
{
    $hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
    if (!$hdr && function_exists('apache_request_headers')) {
        $h = apache_request_headers();
        $hdr = $h['Authorization'] ?? $h['authorization'] ?? '';
    }
    if (preg_match('/Bearer\s+(.*)$/i', $hdr, $m)) return trim($m[1]);
    return null;
}

function current_user(): ?array
{
    static $user = false;
    if ($user !== false) return $user;

    $token = bearer_token();
    if (!$token) return $user = null;
    $payload = jwt_decode($token);
    if (!$payload || empty($payload['sub'])) return $user = null;

    $row = db_one('SELECT id, email, full_name, avatar_url, created_at FROM users WHERE id = ?', [$payload['sub']]);
    if (!$row) return $user = null;
    $row['roles'] = array_column(
        db_all('SELECT role FROM user_roles WHERE user_id = ?', [$row['id']]),
        'role'
    );
    return $user = $row;
}

function user_is_admin(): bool
{
    $u = current_user();
    if (!$u) return false;
    return (bool)array_intersect($u['roles'], ['super_admin', 'admin', 'editor']);
}

function require_auth(): array
{
    $u = current_user();
    if (!$u) json_error('Authentication required', 401, 'unauthorized');
    return $u;
}

function require_admin(): array
{
    $u = require_auth();
    if (!user_is_admin()) json_error('Admin access required', 403, 'forbidden');
    return $u;
}

function user_payload(array $u): array
{
    return [
        'id'         => $u['id'],
        'email'      => $u['email'],
        'full_name'  => $u['full_name'] ?? '',
        'avatar_url' => $u['avatar_url'] ?? null,
        'roles'      => $u['roles'] ?? [],
        'is_admin'   => (bool)array_intersect($u['roles'] ?? [], ['super_admin', 'admin', 'editor']),
    ];
}

function issue_session(array $u): array
{
    $token = jwt_encode(['sub' => $u['id'], 'email' => $u['email'], 'iat' => time(), 'exp' => time() + JWT_TTL]);
    return [
        'access_token' => $token,
        'expires_at'   => time() + JWT_TTL,
        'user'         => user_payload($u),
    ];
}

function load_user_by_email(string $email): ?array
{
    $row = db_one('SELECT * FROM users WHERE email = ?', [strtolower(trim($email))]);
    if (!$row) return null;
    $row['roles'] = array_column(db_all('SELECT role FROM user_roles WHERE user_id = ?', [$row['id']]), 'role');
    return $row;
}
