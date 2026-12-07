<?php

require_once "../config/database.php";
require_once "../config/auth.php";

header("Content-Type: application/json; charset=UTF-8");

$authUser = requireAuth($conn);

$method = $_SERVER['REQUEST_METHOD'];

$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
$action = $_GET['action'] ?? '';

$input = json_decode(file_get_contents("php://input"), true) ?? [];

try {

    // 1. FETCH ALL LEADS

    if ($method === "GET" && $id === 0) {

        $sql = "SELECT * FROM leads ORDER BY id DESC";

        $stmt = $conn->prepare($sql);
        $stmt->execute();

        $leads = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            "items" => $leads,
            "total" => count($leads)
        ]);

    }

    // 2. FETCH SINGLE LEAD

    elseif ($method === "GET" && $id > 0) {

        $stmt = $conn->prepare(
            "SELECT * FROM leads WHERE id = ?"
        );

        $stmt->execute([$id]);

        $lead = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$lead) {
            http_response_code(404);
            echo json_encode(["message" => "Lead not found"]);
        } else {
            $notesStmt = $conn->prepare(
                "SELECT * FROM lead_notes WHERE lead_id = ? ORDER BY id ASC"
            );
            $notesStmt->execute([$id]);
            $lead['notes'] = $notesStmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode(["lead" => $lead]);
        }

    }

    // 3. ADD NEW LEAD

    elseif ($method === "POST" && $id === 0) {

        $name = trim($input['name'] ?? '');
        $email = trim($input['email'] ?? '');

        if ($name === '' || $email === '') {

            http_response_code(422);

            echo json_encode([
                "message" => "Name and email are required"
            ]);

            exit;
        }

        $sql = "INSERT INTO leads
        (name, email, phone, company, source, status, value)
        VALUES (?, ?, ?, ?, ?, ?, ?)";

        $stmt = $conn->prepare($sql);

        $stmt->execute([
            $name,
            $email,
            $input['phone'] ?? null,
            $input['company'] ?? null,
            $input['source'] ?? 'Website',
            $input['status'] ?? 'New',
            $input['value'] ?? 0
        ]);

        $newId = $conn->lastInsertId();

        $stmt = $conn->prepare(
            "SELECT * FROM leads WHERE id = ?"
        );

        $stmt->execute([$newId]);

        echo json_encode([
            "message" => "Lead added successfully",
            "lead" => $stmt->fetch(PDO::FETCH_ASSOC)
        ]);

    }

    // 4. UPDATE LEAD

    elseif ($method === "PUT" && $id > 0) {

        $stmt = $conn->prepare(
            "UPDATE leads SET
            name = ?,
            email = ?,
            phone = ?,
            company = ?,
            source = ?,
            status = ?,
            value = ?
            WHERE id = ?"
        );

        $stmt->execute([
            $input['name'] ?? '',
            $input['email'] ?? '',
            $input['phone'] ?? null,
            $input['company'] ?? null,
            $input['source'] ?? 'Website',
            $input['status'] ?? 'New',
            $input['value'] ?? 0,
            $id
        ]);

        $stmt = $conn->prepare(
            "SELECT * FROM leads WHERE id = ?"
        );

        $stmt->execute([$id]);

        $lead = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$lead) {
            http_response_code(404);
            echo json_encode(["message" => "Lead not found"]);
        } else {
            echo json_encode([
                "message" => "Lead updated successfully",
                "lead" => $lead
            ]);
        }

    }

    // 5. UPDATE LEAD STATUS

    elseif ($method === "PATCH" && $id > 0 && $action === "status") {

        $status = $input['status'] ?? '';

        if ($status === '') {
            http_response_code(422);
            echo json_encode(["message" => "Status is required"]);
            exit;
        }

        $stmt = $conn->prepare(
            "UPDATE leads SET status = ? WHERE id = ?"
        );

        $stmt->execute([$status, $id]);

        $stmt = $conn->prepare(
            "SELECT * FROM leads WHERE id = ?"
        );

        $stmt->execute([$id]);

        $lead = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$lead) {
            http_response_code(404);
            echo json_encode(["message" => "Lead not found"]);
        } else {
            echo json_encode([
                "message" => "Status updated",
                "lead" => $lead
            ]);
        }

    }

    // 6. ADD LEAD NOTE

    elseif ($method === "POST" && $id > 0 && $action === "notes") {

        $note = trim($input['note'] ?? '');
        $followUpDate = !empty($input['follow_up_date']) ? $input['follow_up_date'] : null;

        if ($note === '') {
            http_response_code(422);
            echo json_encode(["message" => "Note is required"]);
            exit;
        }

        $stmt = $conn->prepare(
            "INSERT INTO lead_notes (lead_id, content, admin_name, follow_up_date)
            VALUES (?, ?, ?, ?)"
        );

        $stmt->execute([$id, $note, $authUser['name'], $followUpDate]);

        $noteId = $conn->lastInsertId();

        $stmt = $conn->prepare(
            "SELECT * FROM lead_notes WHERE id = ?"
        );

        $stmt->execute([$noteId]);

        echo json_encode([
            "message" => "Note added successfully",
            "note" => $stmt->fetch(PDO::FETCH_ASSOC)
        ]);

    }

    // 7. DELETE LEAD

    elseif ($method === "DELETE" && $id > 0) {

        $stmt = $conn->prepare(
            "DELETE FROM leads WHERE id = ?"
        );

        $stmt->execute([$id]);

        if ($stmt->rowCount() === 0) {
            http_response_code(404);
            echo json_encode(["message" => "Lead not found"]);
        } else {
            echo json_encode([
                "message" => "Lead deleted successfully"
            ]);
        }

    }

    else {

        http_response_code(400);

        echo json_encode([
            "message" => "Invalid API request"
        ]);

    }

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "message" => "Database operation failed"
    ]);

}

?>