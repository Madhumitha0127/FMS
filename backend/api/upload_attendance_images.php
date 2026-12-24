<?php
include "../config.php";

$response = array();
if ($_SERVER['REQUEST_METHOD'] == 'POST') {

    $faculty_id = $_POST['faculty_id'];
    $room_number = $_POST['room_number'];
    $exam_date = $_POST['exam_date'];
    $session = $_POST['session'];

    $uploadDir = "uploads/attendance/";

    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0777, true);
    }

    // ---------- FRONT IMAGE ----------
    if (isset($_FILES['image_front'])) {
        $frontName = time() . "_front.jpg";
        $frontPath = $uploadDir . $frontName;
        move_uploaded_file($_FILES['image_front']['tmp_name'], $frontPath);

        $stmt = $conn->prepare(
            "INSERT INTO attendance_images 
            (faculty_id, room_number, exam_date, session, image_type, image_path)
            VALUES (?,?,?,?,?,?)"
        );
        $type = "front";
        $stmt->bind_param("ississ",
            $faculty_id,
            $room_number,
            $exam_date,
            $session,
            $type,
            $frontPath
        );
        $stmt->execute();
    }

    // ---------- BACK IMAGE ----------
    if (isset($_FILES['image_back'])) {
        $backName = time() . "_back.jpg";
        $backPath = $uploadDir . $backName;
        move_uploaded_file($_FILES['image_back']['tmp_name'], $backPath);

        $stmt = $conn->prepare(
            "INSERT INTO attendance_images 
            (faculty_id, room_number, exam_date, session, image_type, image_path)
            VALUES (?,?,?,?,?,?)"
        );
        $type = "back";
        $stmt->bind_param("ississ",
            $faculty_id,
            $room_number,
            $exam_date,
            $session,
            $type,
            $backPath
        );
        $stmt->execute();
    }

    $response["status"] = "success";
    $response["message"] = "Images uploaded successfully";

} else {
    $response["status"] = "error";
    $response["message"] = "Invalid request";
}

echo json_encode($response);
?>
