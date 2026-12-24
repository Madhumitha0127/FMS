<?php
header("Content-Type: application/json");
require_once "../config.php";

// Get all teachers
$result = $conn->query("SELECT id, full_name, email, department, profile_image FROM teachers LIMIT 20");

if ($result && $result->num_rows > 0) {
    $teachers = [];
    while ($row = $result->fetch_assoc()) {
        $teachers[] = $row;
    }
    echo json_encode([
        "success" => true,
        "count" => count($teachers),
        "teachers" => $teachers
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "No teachers found"
    ]);
}
?>
