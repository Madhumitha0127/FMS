<?php
header("Content-Type: application/json");
require_once "../config.php";

// Test teacher_login.php response for a known teacher

// Find first teacher
$result = $conn->query("SELECT * FROM teachers LIMIT 1");

if ($result && $result->num_rows > 0) {
    $teacher = $result->fetch_assoc();
    
    // Simulate what teacher_login.php returns
    $base_url = (!empty($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . dirname(dirname($_SERVER['REQUEST_URI']));
    
    $profileImageUrl = null;
    if (!empty($teacher['profile_image'])) {
        $profileImageUrl = $base_url . '/' . ltrim($teacher['profile_image'], '/');
    }
    
    echo json_encode([
        "success" => true,
        "message" => "Test Response",
        "teacher" => [
            "id" => $teacher['id'],
            "full_name" => $teacher['full_name'],
            "email" => $teacher['email'],
            "department" => $teacher['department'],
            "profile_image" => $profileImageUrl
        ],
        "debug" => [
            "db_profile_image" => $teacher['profile_image'],
            "base_url" => $base_url,
            "full_url_if_exists" => $profileImageUrl
        ]
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "No teachers found in database"
    ]);
}
?>
