<?php
header("Content-Type: application/json");
require_once "../config.php";

// Create uploads directory if it doesn't exist
$uploadDir = __DIR__ . '/../uploads';
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// Create uploads directory if it doesn't exist
$testDir = __DIR__ . '/../../xampp/htdocs/test_images';

// Generate a simple test image (spacer GIF - smallest possible valid image)
// This is a 1x1 transparent GIF
$gifData = base64_decode('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7');

// Save test image
$testImagePath = $uploadDir . '/test_profile_1704076800.gif';
file_put_contents($testImagePath, $gifData);

// Get first teacher
$result = $conn->query("SELECT id FROM teachers LIMIT 1");

if ($result && $result->num_rows > 0) {
    $teacher = $result->fetch_assoc();
    $teacherId = $teacher['id'];
    
    // Update teacher with test image
    $stmt = $conn->prepare("UPDATE teachers SET profile_image = ? WHERE id = ?");
    $imagePath = 'uploads/test_profile_1704076800.gif';
    $stmt->bind_param("si", $imagePath, $teacherId);
    
    if ($stmt->execute()) {
        $base_url = (!empty($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . dirname(dirname($_SERVER['REQUEST_URI']));
        $fullUrl = $base_url . '/' . $imagePath;
        
        echo json_encode([
            "success" => true,
            "message" => "Test image uploaded successfully",
            "teacher_id" => $teacherId,
            "image_path" => $imagePath,
            "full_url" => $fullUrl,
            "next_step" => "Logout and login again to see the image on homepage"
        ]);
    } else {
        echo json_encode([
            "success" => false,
            "message" => "Failed to update teacher: " . $stmt->error
        ]);
    }
    
    $stmt->close();
} else {
    echo json_encode([
        "success" => false,
        "message" => "No teachers found in database"
    ]);
}

$conn->close();
?>
