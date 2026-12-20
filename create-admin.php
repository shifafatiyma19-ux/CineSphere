
<?php

require_once "../config/db.php";

$fullName = "CineSphere Administrator";
$username = "admin";
$password = "ChangeThisPassword123!";

// Generate a secure password hash
$passwordHash = password_hash($password, PASSWORD_DEFAULT);

// Insert admin account
$stmt = $conn->prepare(
    "INSERT INTO admin (Full_Name, Username, Password_Hash)
     VALUES (?, ?, ?)"
);

$stmt->bind_param("sss", $fullName, $username, $passwordHash);

if ($stmt->execute()) {
    echo "Admin account created successfully!";
} else {
    echo "Error creating admin account: " . $stmt->error;
}

$stmt->close();
$conn->close();

?>
