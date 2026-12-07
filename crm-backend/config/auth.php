<?php

function ensureAuthTables(PDO $conn): void
{
    if ($conn->getAttribute(PDO::ATTR_DRIVER_NAME) === 'pgsql') {
        $conn->exec(
            "CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(150) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                role VARCHAR(50) NOT NULL DEFAULT 'admin',
                last_login TIMESTAMP NULL DEFAULT NULL,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )"
        );

        $conn->exec(
            "CREATE TABLE IF NOT EXISTS user_tokens (
                id SERIAL PRIMARY KEY,
                user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                token_hash CHAR(64) NOT NULL UNIQUE,
                expires_at TIMESTAMP NOT NULL,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            )"
        );

        $conn->exec(
            "CREATE INDEX IF NOT EXISTS idx_user_tokens_user_id ON user_tokens(user_id)"
        );
        return;
    }

    $conn->exec(
        "CREATE TABLE IF NOT EXISTS users (
            id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(150) NOT NULL UNIQUE,
            password VARCHAR(255) NOT NULL,
            role VARCHAR(50) NOT NULL DEFAULT 'admin',
            last_login TIMESTAMP NULL DEFAULT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );

    $conn->exec(
        "CREATE TABLE IF NOT EXISTS user_tokens (
            id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
            user_id INT(11) NOT NULL,
            token_hash CHAR(64) NOT NULL UNIQUE,
            expires_at DATETIME NOT NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_user_tokens_user_id (user_id),
            CONSTRAINT fk_user_tokens_user
                FOREIGN KEY (user_id) REFERENCES users(id)
                ON DELETE CASCADE
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );
}

function formatAuthUser(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'name' => $row['name'],
        'email' => $row['email'],
        'role' => !empty($row['role']) ? $row['role'] : 'admin',
        'lastLogin' => !empty($row['last_login']) ? date('c', strtotime($row['last_login'])) : null,
        'createdAt' => !empty($row['created_at']) ? date('c', strtotime($row['created_at'])) : null,
    ];
}

function getBearerToken(): ?string
{
    $header = $_SERVER['HTTP_AUTHORIZATION'] ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? null;

    if (!$header && function_exists('getallheaders')) {
        foreach (getallheaders() as $key => $value) {
            if (strcasecmp((string) $key, 'Authorization') === 0) {
                $header = $value;
                break;
            }
        }
    }

    if (!$header && function_exists('apache_request_headers')) {
        foreach (apache_request_headers() as $key => $value) {
            if (strcasecmp((string) $key, 'Authorization') === 0) {
                $header = $value;
                break;
            }
        }
    }

    if (!$header || !preg_match('/^\s*Bearer\s+(.+)\s*$/i', (string) $header, $matches)) {
        return null;
    }

    $token = trim($matches[1]);
    return $token !== '' ? $token : null;
}

function createAuthToken(PDO $conn, int $userId, int $ttlDays = 7): string
{
    $token = bin2hex(random_bytes(32));
    $tokenHash = hash('sha256', $token);
    $now = gmdate('Y-m-d H:i:s');
    $expiresAt = gmdate('Y-m-d H:i:s', time() + ($ttlDays * 86400));

    $cleanup = $conn->prepare("DELETE FROM user_tokens WHERE user_id = ? AND expires_at <= ?");
    $cleanup->execute([$userId, $now]);

    $stmt = $conn->prepare(
        "INSERT INTO user_tokens (user_id, token_hash, expires_at)
         VALUES (?, ?, ?)"
    );
    $stmt->bindValue(1, $userId, PDO::PARAM_INT);
    $stmt->bindValue(2, $tokenHash, PDO::PARAM_STR);
    $stmt->bindValue(3, $expiresAt, PDO::PARAM_STR);
    $stmt->execute();

    return $token;
}

function revokeAuthToken(PDO $conn, ?string $token): void
{
    if (!$token) {
        return;
    }
    $tokenHash = hash('sha256', $token);
    $stmt = $conn->prepare("DELETE FROM user_tokens WHERE token_hash = ?");
    $stmt->execute([$tokenHash]);
}

function getAuthenticatedUser(PDO $conn): ?array
{
    ensureAuthTables($conn);

    $token = getBearerToken();
    if (!$token) {
        return null;
    }

    $tokenHash = hash('sha256', $token);
    $now = gmdate('Y-m-d H:i:s');
    $stmt = $conn->prepare(
        "SELECT u.id, u.name, u.email, u.role, u.last_login, u.created_at
         FROM user_tokens t
         INNER JOIN users u ON u.id = t.user_id
         WHERE t.token_hash = ? AND t.expires_at > ?
         LIMIT 1"
    );
    $stmt->execute([$tokenHash, $now]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);

    return $row ? formatAuthUser($row) : null;
}

function requireAuth(PDO $conn): array
{
    $user = getAuthenticatedUser($conn);
    if (!$user) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'message' => 'Not authorized',
        ]);
        exit;
    }
    return $user;
}
