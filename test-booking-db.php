
<?php

header("Content-Type: text/plain");

require_once "../config/db.php";

echo "1. Database connection successful!\n";

$result = $conn->query("SELECT COUNT(*) AS total FROM booking");

if (!$result) {
    die("SQL ERROR: " . $conn->error);
}

$row = $result->fetch_assoc();

echo "2. Booking table accessible!\n";
echo "3. Total bookings: " . $row["total"];

?>
