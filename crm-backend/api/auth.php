<?php

require_once "../config/cors.php";
require_once "../config/database.php";
require_once "../config/auth.php";

header("Content-Type: application/json; charset=UTF-8");

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';
$input = json_decode(file_get_contents("php://input"), true) ?? [];

function respondJson(int $status, array $payload): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

try {
    ensureAuthTables($conn);

    // 1. SIGN UP / REGISTER
    if ($method === "POST" && $action === "register") {
        $name = trim((string) ($input['name'] ?? ''));
        $email = strtolower(trim((string) ($input['email'] ?? '')));
        $password = (string) ($input['password'] ?? '');

        if ($name === '' || $email === '' || $password === '') {
            respondJson(422, [
                'success' => false,
                'message' => 'Name, email, and password are required',
            ]);
        }

        if (mb_strlen($name) > 100) {
            respondJson(422, [
                'success' => false,
                'message' => 'Name must be 100 characters or fewer',
            ]);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            respondJson(422, [
                'success' => false,
                'message' => 'Please enter a valid email address',
            ]);
        }

        if (strlen($password) < 6) {
            respondJson(422, [
                'success' => false,
                'message' => 'Password must be at least 6 characters',
            ]);
        }

        $checkStmt = $conn->prepare("SELECT id FROM users WHERE email = ? LIMIT 1");
        $checkStmt->execute([$email]);
        if ($checkStmt->fetch(PDO::FETCH_ASSOC)) {
            respondJson(409, [
                'success' => false,
                'message' => 'User already exists with this email',
            ]);
        }

        $passwordHash = password_hash($password, PASSWORD_DEFAULT);
        $role = 'admin';

        $insertStmt = $conn->prepare(
            "INSERT INTO users (name, email, password, role, last_login)
             VALUES (?, ?, ?, ?, NOW())"
        );
        $insertStmt->execute([$name, $email, $passwordHash, $role]);

        $userId = (int) $conn->lastInsertId();
        $token = createAuthToken($conn, $userId);

        $userStmt = $conn->prepare(
            "SELECT id, name, email, role, last_login, created_at FROM users WHERE id = ? LIMIT 1"
        );
        $userStmt->execute([$userId]);
        $userRow = $userStmt->fetch(PDO::FETCH_ASSOC);

        respondJson(201, [
            'success' => true,
            'message' => 'Account created successfully',
            'token' => $token,
            'user' => formatAuthUser($userRow),
        ]);
    }

    // 2. LOGIN
    elseif ($method === "POST" && $action === "login") {
        $email = strtolower(trim((string) ($input['email'] ?? '')));
        $password = (string) ($input['password'] ?? '');

        if ($email === '' || $password === '') {
            respondJson(422, [
                'success' => false,
                'message' => 'Email and password are required',
            ]);
        }

        $stmt = $conn->prepare(
            "SELECT id, name, email, password, role, last_login, created_at
             FROM users
             WHERE email = ?
             LIMIT 1"
        );
        $stmt->execute([$email]);
        $userRow = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$userRow || !password_verify($password, $userRow['password'])) {
            respondJson(401, [
                'success' => false,
                'message' => 'Invalid email or password',
            ]);
        }

        $userId = (int) $userRow['id'];
        $updateStmt = $conn->prepare("UPDATE users SET last_login = NOW() WHERE id = ?");
        $updateStmt->execute([$userId]);

        $token = createAuthToken($conn, $userId);

        $freshStmt = $conn->prepare(
            "SELECT id, name, email, role, last_login, created_at FROM users WHERE id = ? LIMIT 1"
        );
        $freshStmt->execute([$userId]);
        $freshRow = $freshStmt->fetch(PDO::FETCH_ASSOC);

        respondJson(200, [
            'success' => true,
            'message' => 'Login successful',
            'token' => $token,
            'user' => formatAuthUser($freshRow),
        ]);
    }

    // 3. LOGOUT
    elseif ($method === "POST" && $action === "logout") {
        revokeAuthToken($conn, getBearerToken());
        respondJson(200, [
            'success' => true,
            'message' => 'Logged out successfully',
        ]);
    }

    // 4. CURRENT USER
    elseif ($method === "GET" && $action === "me") {
        $authUser = requireAuth($conn);
        respondJson(200, [
            'success' => true,
            'user' => $authUser,
        ]);
    }

    // 5. UPDATE PROFILE
    elseif (($method === "PUT" || $method === "PATCH") && $action === "profile") {
        $authUser = requireAuth($conn);

        $name = trim((string) ($input['name'] ?? ''));
        $email = strtolower(trim((string) ($input['email'] ?? '')));

        if ($name === '' || $email === '') {
            respondJson(422, [
                'success' => false,
                'message' => 'Name and email are required',
            ]);
        }

        if (mb_strlen($name) > 100) {
            respondJson(422, [
                'success' => false,
                'message' => 'Name must be 100 characters or fewer',
            ]);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            respondJson(422, [
                'success' => false,
                'message' => 'Please enter a valid email address',
            ]);
        }

        $dupStmt = $conn->prepare("SELECT id FROM users WHERE email = ? AND id != ? LIMIT 1");
        $dupStmt->execute([$email, $authUser['id']]);
        if ($dupStmt->fetch(PDO::FETCH_ASSOC)) {
            respondJson(409, [
                'success' => false,
                'message' => 'Email is already in use by another account',
            ]);
        }

        $updateStmt = $conn->prepare("UPDATE users SET name = ?, email = ? WHERE id = ?");
        $updateStmt->execute([$name, $email, $authUser['id']]);

        $freshStmt = $conn->prepare(
            "SELECT id, name, email, role, last_login, created_at FROM users WHERE id = ? LIMIT 1"
        );
        $freshStmt->execute([$authUser['id']]);
        $freshRow = $freshStmt->fetch(PDO::FETCH_ASSOC);

        respondJson(200, [
            'success' => true,
            'message' => 'Profile updated successfully',
            'user' => formatAuthUser($freshRow),
        ]);
    }

    // 6. UPDATE PASSWORD
    elseif (($method === "PUT" || $method === "PATCH") && $action === "password") {
        $authUser = requireAuth($conn);

        $currentPassword = (string) ($input['currentPassword'] ?? '');
        $newPassword = (string) ($input['newPassword'] ?? '');

        if ($currentPassword === '' || $newPassword === '') {
            respondJson(422, [
                'success' => false,
                'message' => 'Current password and new password are required',
            ]);
        }

        if (strlen($newPassword) < 6) {
            respondJson(422, [
                'success' => false,
                'message' => 'Password must be at least 6 characters',
            ]);
        }

        $stmt = $conn->prepare("SELECT password FROM users WHERE id = ? LIMIT 1");
        $stmt->execute([$authUser['id']]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$row || !password_verify($currentPassword, $row['password'])) {
            respondJson(400, [
                'success' => false,
                'message' => 'Current password is incorrect',
            ]);
        }

        $newHash = password_hash($newPassword, PASSWORD_DEFAULT);
        $updateStmt = $conn->prepare("UPDATE users SET password = ? WHERE id = ?");
        $updateStmt->execute([$newHash, $authUser['id']]);

        respondJson(200, [
            'success' => true,
            'message' => 'Password updated successfully',
        ]);
    }

    else {
        respondJson(400, [
            'success' => false,
            'message' => 'Invalid auth API request',
        ]);
    }
} catch (PDOException $e) {
    respondJson(500, [
        'success' => false,
        'message' => 'Database operation failed',
    ]);
}
