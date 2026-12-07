<?php

$databaseUrl = getenv('DATABASE_URL');

try {
    if ($databaseUrl) {
        $parts = parse_url($databaseUrl);
        $scheme = $parts['scheme'] ?? 'postgres';
        $host = $parts['host'] ?? 'localhost';
        $port = $parts['port'] ?? ($scheme === 'mysql' ? 3306 : 5432);
        $dbname = ltrim($parts['path'] ?? '', '/');
        $username = urldecode($parts['user'] ?? '');
        $password = urldecode($parts['pass'] ?? '');

        $dsn = $scheme === 'mysql'
            ? "mysql:host=$host;port=$port;dbname=$dbname;charset=utf8mb4"
            : "pgsql:host=$host;port=$port;dbname=$dbname;sslmode=require";

        $conn = new PDO($dsn, $username, $password, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        ]);
    } else {
        $host = getenv('DB_HOST') ?: 'localhost';
        $port = getenv('DB_PORT') ?: '3306';
        $dbname = getenv('DB_NAME') ?: 'crm_database';
        $username = getenv('DB_USER') ?: 'root';
        $password = getenv('DB_PASS');
        if ($password === false) {
            $password = '';
        }

        $conn = new PDO(
            "mysql:host=$host;port=$port;dbname=$dbname;charset=utf8mb4",
            $username,
            $password,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            ]
        );
    }
} catch (PDOException $e) {
    http_response_code(500);
    header("Content-Type: application/json; charset=UTF-8");
    echo json_encode([
        'success' => false,
        'message' => 'Database Connection Failed',
    ]);
    exit;
}
