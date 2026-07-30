<?php
/**
 * Nextzen Softech — API configuration
 * Edit the database credentials + JWT secret before deploying.
 */

// ------------------------------------------------------------ database
define('DB_HOST', getenv('DB_HOST') ?: '74.208.51.63');
define('DB_USER', getenv('DB_USER') ?: 'site_api');
define('DB_PASS', getenv('DB_PASS') ?: 'lSZSxrojr9qc69');
define('DB_NAME', getenv('DB_NAME') ?: 'site_api');
define('DB_PORT', (int)(getenv('DB_PORT') ?: 3306));

// ------------------------------------------------------------- security
// CHANGE THIS to a long random string on your server.
define('JWT_SECRET', getenv('JWT_SECRET') ?: 'change-me-to-a-long-random-string');
define('JWT_TTL', 60 * 60 * 24 * 7); // 7 days

// Allowed browser origins ('*' allows any)
$ALLOWED_ORIGINS = ['*'];

// ------------------------------------------------------------- uploads
// Public folder where uploaded files are stored (must be writable, 0755)
define('UPLOAD_DIR', dirname(__DIR__) . '/uploads');
// Public base URL for those files
define('UPLOAD_URL', (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https' : 'http')
    . '://' . ($_SERVER['HTTP_HOST'] ?? 'localhost') . '/uploads');

// ------------------------------------------------------------- helpers
header('Content-Type: application/json; charset=utf-8');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array('*', $ALLOWED_ORIGINS, true)) {
    header('Access-Control-Allow-Origin: *');
} elseif ($origin && in_array($origin, $ALLOWED_ORIGINS, true)) {
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
header('Access-Control-Allow-Headers: Authorization, Content-Type, X-Requested-With');
header('Access-Control-Allow-Methods: GET, POST, PATCH, PUT, DELETE, OPTIONS');

if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
    http_response_code(204);
    exit;
}

function json_out($data, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function json_error(string $message, int $status = 400, string $code = ''): void
{
    json_out(['error' => ['message' => $message, 'code' => $code ?: (string)$status]], $status);
}

function body_json(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $data = json_decode($raw, true);
    return is_array($data) ? $data : [];
}

function uuid_v4(): string
{
    $d = random_bytes(16);
    $d[6] = chr((ord($d[6]) & 0x0f) | 0x40);
    $d[8] = chr((ord($d[8]) & 0x3f) | 0x80);
    return vsprintf('%s%s-%s-%s-%s-%s%s%s', str_split(bin2hex($d), 4));
}
