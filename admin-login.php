
<?php

// JSON response
header("Content-Type: application/json; charset=UTF-8");

// Hide PHP errors from API response
ini_set("display_errors", "0");
error_reporting(E_ALL);

// Start session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Database connection
require_once "../config/db.php";

try {

    // Only POST requests allowed
    if ($_SERVER["REQUEST_METHOD"] !== "POST") {

        http_response_code(405);

        echo json_encode([
            "success" => false,
            "message" => "Method not allowed."
        ]);

        exit;
    }

    // Read JSON data
    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    if (!is_array($data)) {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Invalid request data."
        ]);

        exit;
    }

    // Get username and password
    $loginUsername = trim($data["username"] ?? "");
    $loginPassword = $data["password"] ?? "";

    // Validate fields
    if ($loginUsername === "" || $loginPassword === "") {

        http_response_code(400);

        echo json_encode([
            "success" => false,
            "message" => "Please enter username and password."
        ]);

        exit;
    }

    // Find admin account
    $stmt = $conn->prepare(
        "SELECT
            Admin_ID,
            Full_Name,
            Username,
            Password_Hash
         FROM admin
         WHERE Username = ?
         LIMIT 1"
    );

    if (!$stmt) {
        throw new Exception("Unable to prepare login query.");
    }

    $stmt->bind_param("s", $loginUsername);

    $stmt->execute();

    $result = $stmt->get_result();

    $admin = $result->fetch_assoc();

    $stmt->close();

    // Verify credentials
    if (
        !$admin ||
        !password_verify(
            $loginPassword,
            $admin["Password_Hash"]
        )
    ) {

        http_response_code(401);

        echo json_encode([
            "success" => false,
            "message" => "Invalid username or password."
        ]);

        exit;
    }

    // Regenerate session ID
    session_regenerate_id(true);

    // Store admin session
    $_SESSION["admin_id"] = $admin["Admin_ID"];
    $_SESSION["admin_name"] = $admin["Full_Name"];
    $_SESSION["admin_username"] = $admin["Username"];

    // Successful login
    echo json_encode([
        "success" => true,
        "message" => "Login successful.",
        "admin" => [
            "id" => $admin["Admin_ID"],
            "name" => $admin["Full_Name"],
            "username" => $admin["Username"]
        ]
    ]);

    $conn->close();

} catch (Throwable $e) {

    // Log technical error privately
    error_log(
        "CineSphere Admin Login Error: " . $e->getMessage()
    );

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Server error. Please check XAMPP PHP error log."
    ]);

}

?>
