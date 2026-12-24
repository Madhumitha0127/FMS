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

// Accept both JSON and POST/GET parameters
$roll_no = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && !empty($_POST['roll_no'])) {
    $roll_no = trim($_POST['roll_no']);
} elseif (!empty($_GET['roll_no'])) {
    $roll_no = trim($_GET['roll_no']);
} else {
    $input = json_decode(file_get_contents("php://input"), true);
    $roll_no = $input['roll_no'] ?? '';
}

if (empty($roll_no)) {
    echo json_encode([
        "success" => false,
        "message" => "Roll number is required"
    ]);
    exit;
}

$sql = "SELECT id, full_name, roll_no, email, department, year, profile_image 
        FROM students WHERE roll_no=? LIMIT 1";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode([
        "success" => false,
        "message" => "Prepare failed: " . $conn->error
    ]);
    exit;
}

$stmt->bind_param("s", $roll_no);

if (!$stmt->execute()) {
    echo json_encode([
        "success" => false,
        "message" => "Execute failed: " . $stmt->error
    ]);
    exit;
}

$result = $stmt->get_result();

if ($result && $result->num_rows == 1) {
    $student = $result->fetch_assoc();
    
    // Construct full URL for profile image if it exists
    if (!empty($student['profile_image'])) {
        // Get the base URL from the current request
        $base_url = (!empty($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . dirname(dirname($_SERVER['REQUEST_URI']));
        $student['profile_image'] = $base_url . '/' . ltrim($student['profile_image'], '/');
    } else {
        $student['profile_image'] = null;
    }
    
    echo json_encode([
        "success" => true,
        "data" => $student
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Student not found"
    ]);
}

$stmt->close();
?>
