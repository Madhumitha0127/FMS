<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS, GET");
header("Access-Control-Allow-Headers: Content-Type");
require_once "../config.php";

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Get email from POST or GET
$email = isset($_POST['email']) ? trim($_POST['email']) : (isset($_GET['email']) ? trim($_GET['email']) : '');

if (empty($email)) {
    echo json_encode([
        "success" => false,
        "message" => "Email is required"
    ]);
    exit;
}

$stmt = $conn->prepare("SELECT id, full_name, email, department, profile_image FROM teachers WHERE email = ? LIMIT 1");
if (!$stmt) {
    echo json_encode(["success" => false, "message" => "Prepare failed: " . $conn->error]);
    exit;
}

$stmt->bind_param("s", $email);
if (!$stmt->execute()) {
    echo json_encode(["success" => false, "message" => "Execute failed: " . $stmt->error]);
    $stmt->close();
    exit;
}

$result = $stmt->get_result();

if ($result && $result->num_rows == 1) {
    $data = $result->fetch_assoc();
    
    // Construct full URL for profile image if it exists
    if (!empty($data['profile_image'])) {
        // Get the base URL from the current request
        $base_url = (!empty($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . dirname(dirname($_SERVER['REQUEST_URI']));
        $data['profile_image'] = $base_url . '/' . ltrim($data['profile_image'], '/');
    } else {
        $data['profile_image'] = null;
    }

    echo json_encode([
        "success" => true,
        "data" => $data
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Faculty not found"
    ]);
}

$stmt->close();
?>
