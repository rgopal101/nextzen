<?php
require_once __DIR__ . '/config.php';

function db(): mysqli
{
    static $conn = null;
    if ($conn instanceof mysqli) return $conn;

    mysqli_report(MYSQLI_REPORT_OFF);
    $conn = @new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME, DB_PORT);
    if ($conn->connect_errno) {
        json_error('Database connection failed: ' . $conn->connect_error, 500, 'db_connect');
    }
    $conn->set_charset('utf8mb4');
    return $conn;
}

/**
 * Run a prepared statement and return the mysqli_stmt.
 * $params values are bound as strings/ints/doubles automatically.
 */
function db_stmt(string $sql, array $params = []): mysqli_stmt
{
    $stmt = db()->prepare($sql);
    if (!$stmt) {
        json_error('SQL error: ' . db()->error, 500, 'sql_prepare');
    }
    if ($params) {
        $types = '';
        foreach ($params as $p) {
            if (is_int($p))         $types .= 'i';
            elseif (is_float($p))   $types .= 'd';
            else                    $types .= 's';
        }
        $bind = [];
        foreach ($params as $k => $v) {
            if (is_bool($v)) $v = $v ? 1 : 0;
            $bind[$k] = $v;
        }
        $stmt->bind_param($types, ...$bind);
    }
    if (!$stmt->execute()) {
        json_error('SQL error: ' . $stmt->error, 400, 'sql_execute');
    }
    return $stmt;
}

function db_all(string $sql, array $params = []): array
{
    $stmt = db_stmt($sql, $params);
    $res  = $stmt->get_result();
    $rows = $res ? $res->fetch_all(MYSQLI_ASSOC) : [];
    $stmt->close();
    return $rows;
}

function db_one(string $sql, array $params = []): ?array
{
    $rows = db_all($sql, $params);
    return $rows[0] ?? null;
}

function db_exec(string $sql, array $params = []): int
{
    $stmt = db_stmt($sql, $params);
    $n = $stmt->affected_rows;
    $stmt->close();
    return $n;
}

/** Column metadata for a table (name => type), cached per request. */
function table_columns(string $table): array
{
    static $cache = [];
    if (isset($cache[$table])) return $cache[$table];

    $rows = db_all(
        'SELECT COLUMN_NAME, DATA_TYPE FROM information_schema.COLUMNS
          WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?',
        [DB_NAME, $table]
    );
    $cols = [];
    foreach ($rows as $r) $cols[$r['COLUMN_NAME']] = strtolower($r['DATA_TYPE']);
    return $cache[$table] = $cols;
}

/**
 * Columns that hold JSON.
 * MySQL 8 reports these as DATA_TYPE 'json', but MariaDB stores JSON as
 * LONGTEXT, so we keep an explicit map to stay compatible with both.
 */
const JSON_COLUMNS = [
    'projects'        => ['images', 'tech_used'],
    'posts'           => ['tags'],
    'pages'           => ['blocks'],
    'email_templates' => ['items'],
    'invoices'        => ['items'],
    'site_settings'   => ['value'],
];

function is_json_column(string $table, string $column): bool
{
    if (in_array($column, JSON_COLUMNS[$table] ?? [], true)) return true;
    return (table_columns($table)[$column] ?? '') === 'json';
}

/** Decode JSON columns so the client receives arrays/objects, not strings. */
function decode_row(string $table, array $row): array
{
    $cols = table_columns($table);
    foreach ($row as $k => $v) {
        if (is_json_column($table, $k) && is_string($v)) {

            $decoded = json_decode($v, true);
            $row[$k] = $decoded === null && $v !== 'null' ? $v : $decoded;
        } elseif (in_array($cols[$k] ?? '', ['decimal', 'float', 'double'], true) && $v !== null) {
            $row[$k] = (float)$v;
        } elseif (in_array($cols[$k] ?? '', ['int', 'bigint', 'smallint', 'tinyint'], true) && $v !== null) {
            $row[$k] = (int)$v;
        }
    }
    return $row;
}

function decode_rows(string $table, array $rows): array
{
    return array_map(fn($r) => decode_row($table, $r), $rows);
}

/** Encode an incoming value for storage in the given column. */
function encode_value(string $table, string $column, $value)
{
    $cols = table_columns($table);
    $type = $cols[$column] ?? 'text';
    if ($value === null) return null;
    if ($type === 'json' || is_array($value)) {
        return json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
    if (is_bool($value)) return $value ? 1 : 0;
    return $value;
}
