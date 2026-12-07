<?php

$host = "localhost";
$port = "3306";
$dbname = "crm_database";
$username = "root";
$password = "";

try {

    $conn = new PDO(
        "mysql:host=$host;port=$port;dbname=$dbname;charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        ]
    );

} catch(PDOException $e) {

    http_response_code(500);
    die("Database Connection Failed");

}
?>