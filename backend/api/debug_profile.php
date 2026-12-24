<?php
header("Content-Type: application/json");
require_once "../config.php";

// Check faculty with email lokesh@gmail.com
$email = "lokesh@gmail.com";

$stmt = $conn->prepare("SELECT id, full_name, email, profile_image FROM teachers WHERE email = ? LIMIT 1");
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows == 1) {
    $teacher = $result->fetch_assoc();
    
    // Build full URL for profile image
    $profileImageUrl = null;
    if (!empty($teacher['profile_image'])) {
        $base_url = (!empty($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . dirname(dirname($_SERVER['REQUEST_URI']));
        $profileImageUrl = $base_url . '/' . ltrim($teacher['profile_image'], '/');
    }
    
    echo json_encode([
        "success" => true,
        "teacher" => $teacher,
        "profile_image_url" => $profileImageUrl,
        "base_url" => (!empty($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . dirname(dirname($_SERVER['REQUEST_URI']))
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Teacher not found",
        "email_searched" => $email
    ]);
}

$stmt->close();
?>
