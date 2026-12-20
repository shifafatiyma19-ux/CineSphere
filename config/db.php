
<?php

// Hide PHP errors from browser responses
ini_set("display_errors", "0");
error_reporting(E_ALL);

// Database configuration
$host = "localhost";
$dbname = "cinespheredb";
$username = "root";
$password = "";

// Create database connection
$conn = new mysqli(
    $host,
    $username,
    $password,
    $dbname
);

// Check connection
if ($conn->connect_error) {

    error_log("CineSphere Database Error: " . $conn->connect_error);

    http_response_code(500);

    die("Database connection failed.");

}

// Set character encoding
$conn->set_charset("utf8mb4");

?>
