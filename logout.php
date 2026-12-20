
<?php

session_start();

// Clear session data
$_SESSION = [];

// Destroy session
session_destroy();

// Return to login page
header("Location: admin-login.html");
exit;

?>
