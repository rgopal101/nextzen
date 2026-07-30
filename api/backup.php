<?php
require_once __DIR__ . '/db.php';

/**
 * Full database backup as a .sql script (schema + data), pure mysqli —
 * no shell access or mysqldump required.
 */
function handle_backup(): void
{
    $tables = array_column(
        db_all('SELECT TABLE_NAME FROM information_schema.TABLES
                 WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = "BASE TABLE" ORDER BY TABLE_NAME', [DB_NAME]),
        'TABLE_NAME'
    );

    $sql  = "-- Nextzen Softech database backup\n";
    $sql .= '-- Generated: ' . date('c') . "\n";
    $sql .= '-- Database: ' . DB_NAME . "\n\n";
    $sql .= "SET NAMES utf8mb4;\nSET FOREIGN_KEY_CHECKS = 0;\n\n";

    $totalRows = 0;

    foreach ($tables as $t) {
        $create = db_one("SHOW CREATE TABLE `$t`");
        $ddl    = $create['Create Table'] ?? '';
        $sql   .= "-- ----------------------------------------------------------\n";
        $sql   .= "-- Table: $t\n";
        $sql   .= "-- ----------------------------------------------------------\n";
        $sql   .= "DROP TABLE IF EXISTS `$t`;\n$ddl;\n\n";

        $rows = db_all("SELECT * FROM `$t`");
        if (!$rows) { $sql .= "-- (no rows)\n\n"; continue; }
        $totalRows += count($rows);

        $cols    = array_keys($rows[0]);
        $colList = '`' . implode('`,`', $cols) . '`';

        foreach (array_chunk($rows, 100) as $chunk) {
            $valueSets = [];
            foreach ($chunk as $row) {
                $vals = [];
                foreach ($cols as $c) {
                    $v = $row[$c];
                    $vals[] = $v === null ? 'NULL' : "'" . db()->real_escape_string((string)$v) . "'";
                }
                $valueSets[] = '(' . implode(',', $vals) . ')';
            }
            $sql .= "INSERT INTO `$t` ($colList) VALUES\n" . implode(",\n", $valueSets) . ";\n";
        }
        $sql .= "\n";
    }

    $sql .= "SET FOREIGN_KEY_CHECKS = 1;\n";

    json_out(['data' => [
        'sql'      => $sql,
        'metadata' => [
            'tables'      => count($tables),
            'total_rows'  => $totalRows,
            'generated_at'=> date('c'),
            'database'    => DB_NAME,
        ],
    ], 'error' => null]);
}
