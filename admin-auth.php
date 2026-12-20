
<?php

session_start();

// Check whether admin is logged in
if (!isset($_SESSION["admin_id"])) {

    header("Location: admin-login.html");
    exit;

}

?>
