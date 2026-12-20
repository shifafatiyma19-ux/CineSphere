<?php

"use strict";

// =========================================
// CINESPHERE ADMIN MOVIE API
// =========================================

header("Content-Type: application/json; charset=UTF-8");

session_start();

// Protect API: only logged-in administrators
if (!isset($_SESSION["admin_id"])) {
    http_response_code(401);

    echo json_encode([
        "success" => false,
        "message" => "Admin login required."
    ]);

    exit;
}

require_once "../config/db.php";

// =========================================
// HELPER FUNCTIONS
// =========================================

function sendResponse($success, $message, $extra = [], $statusCode = 200) {
    http_response_code($statusCode);

    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $extra));

    exit;
}

function getInput() {
    $data = json_decode(file_get_contents("php://input"), true);

    return is_array($data) ? $data : [];
}

function validateMovie($data) {

    $name = trim($data["name"] ?? "");
    $category = trim($data["category"] ?? "");
    $price = $data["price"] ?? null;
    $image = trim($data["image"] ?? "");
    $status = trim($data["status"] ?? "");

    if ($name === "" || $category === "" || $image === "") {
        sendResponse(false, "Please complete all movie fields.", [], 400);
    }

    if (!is_numeric($price) || (float)$price <= 0) {
        sendResponse(false, "Invalid movie price.", [], 400);
    }

    if (!in_array($status, ["Now Showing", "Upcoming"], true)) {
        sendResponse(false, "Invalid movie status.", [], 400);
    }

    return [
        "name" => $name,
        "category" => $category,
        "price" => (float)$price,
        "image" => $image,
        "status" => $status
    ];
}

// =========================================
// GET: FETCH MOVIES
// =========================================

if ($_SERVER["REQUEST_METHOD"] === "GET") {

    $sql = "SELECT
                m.Movie_ID,
                m.Movie_Code,
                m.Title,
                m.Poster_File,
                m.Ticket_Price,
                m.Movie_Status,
                c.Category_Name
            FROM movie m
            INNER JOIN category c
                ON m.Category_ID = c.Category_ID
            WHERE m.Movie_Status <> 'Archived'
            ORDER BY m.Movie_ID ASC";

    $result = $conn->query($sql);

    if (!$result) {
        error_log("Admin movie fetch error: " . $conn->error);
        sendResponse(false, "Unable to fetch movies.", [], 500);
    }

    $movies = [];

    while ($row = $result->fetch_assoc()) {
        $movies[] = [
            "id" => "m" . $row["Movie_ID"],
            "movieCode" => $row["Movie_Code"],
            "name" => $row["Title"],
            "category" => $row["Category_Name"],
            "price" => (float)$row["Ticket_Price"],
            "image" => $row["Poster_File"],
            "status" => $row["Movie_Status"]
        ];
    }

    sendResponse(true, "Movies fetched successfully.", [
        "total" => count($movies),
        "movies" => $movies
    ]);
}

// =========================================
// POST: ADD MOVIE
// =========================================

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    $movie = validateMovie(getInput());

    // Find category ID
    $categoryQuery = $conn->prepare(
        "SELECT Category_ID FROM category WHERE Category_Name = ?"
    );

    $categoryQuery->bind_param("s", $movie["category"]);
    $categoryQuery->execute();

    $categoryResult = $categoryQuery->get_result();
    $categoryRow = $categoryResult->fetch_assoc();

    $categoryQuery->close();

    if (!$categoryRow) {
        sendResponse(false, "Selected category does not exist.", [], 400);
    }

    $categoryID = (int)$categoryRow["Category_ID"];

    // Generate a unique movie code
    do {
        $movieCode = "MOV" . str_pad(
            (string)random_int(1000000, 9999999),
            7,
            "0",
            STR_PAD_LEFT
        );

        $check = $conn->prepare(
            "SELECT Movie_ID FROM movie WHERE Movie_Code = ?"
        );

        $check->bind_param("s", $movieCode);
        $check->execute();

        $exists = $check->get_result()->num_rows > 0;
        $check->close();

    } while ($exists);

    $sql = "INSERT INTO movie
                (Movie_Code, Category_ID, Title, Poster_File,
                 Ticket_Price, Movie_Status)
            VALUES (?, ?, ?, ?, ?, ?)";

    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        error_log("Movie insert preparation error: " . $conn->error);
        sendResponse(false, "Unable to prepare movie insertion.", [], 500);
    }

    $stmt->bind_param(
        "sissds",
        $movieCode,
        $categoryID,
        $movie["name"],
        $movie["image"],
        $movie["price"],
        $movie["status"]
    );

    if (!$stmt->execute()) {
        error_log("Movie insert error: " . $stmt->error);
        $stmt->close();

        sendResponse(false, "Unable to add movie.", [], 500);
    }

    $newID = $stmt->insert_id;
    $stmt->close();

    sendResponse(true, "Movie added successfully.", [
        "id" => "m" . $newID,
        "movieCode" => $movieCode
    ]);
}

// =========================================
// PUT: UPDATE MOVIE
// =========================================

if ($_SERVER["REQUEST_METHOD"] === "PUT") {

    $data = getInput();

    $id = $data["id"] ?? "";

    if (!preg_match('/^m[0-9]+$/', (string)$id)) {
        sendResponse(false, "Invalid movie ID.", [], 400);
    }

    $movieID = (int)substr($id, 1);
    $movie = validateMovie($data);

    $categoryQuery = $conn->prepare(
        "SELECT Category_ID FROM category WHERE Category_Name = ?"
    );

    $categoryQuery->bind_param("s", $movie["category"]);
    $categoryQuery->execute();

    $categoryResult = $categoryQuery->get_result();
    $categoryRow = $categoryResult->fetch_assoc();

    $categoryQuery->close();

    if (!$categoryRow) {
        sendResponse(false, "Selected category does not exist.", [], 400);
    }

    $categoryID = (int)$categoryRow["Category_ID"];

    $sql = "UPDATE movie
            SET Category_ID = ?,
                Title = ?,
                Poster_File = ?,
                Ticket_Price = ?,
                Movie_Status = ?
            WHERE Movie_ID = ?";

    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        error_log("Movie update preparation error: " . $conn->error);
        sendResponse(false, "Unable to prepare movie update.", [], 500);
    }

    $stmt->bind_param(
        "issdsi",
        $categoryID,
        $movie["name"],
        $movie["image"],
        $movie["price"],
        $movie["status"],
        $movieID
    );

    if (!$stmt->execute()) {
        error_log("Movie update error: " . $stmt->error);
        $stmt->close();

        sendResponse(false, "Unable to update movie.", [], 500);
    }

    $affected = $stmt->affected_rows;
    $stmt->close();

    // Verify that the movie exists even if its values were unchanged.
    $check = $conn->prepare(
        "SELECT Movie_ID FROM movie WHERE Movie_ID = ?"
    );

    $check->bind_param("i", $movieID);
    $check->execute();

    $found = $check->get_result()->num_rows > 0;
    $check->close();

    if (!$found) {
        sendResponse(false, "Movie not found.", [], 404);
    }

    sendResponse(true, "Movie updated successfully.");
}

// =========================================
// DELETE: DELETE MOVIE
// =========================================

if ($_SERVER["REQUEST_METHOD"] === "DELETE") {

    $data = getInput();
    $id = $data["id"] ?? "";

    if (!preg_match('/^m[0-9]+$/', (string)$id)) {
        sendResponse(false, "Invalid movie ID.", [], 400);
    }

    $movieID = (int)substr($id, 1);

    $stmt = $conn->prepare(
        "DELETE FROM movie WHERE Movie_ID = ?"
    );

    if (!$stmt) {
        error_log("Movie delete preparation error: " . $conn->error);
        sendResponse(false, "Unable to prepare movie deletion.", [], 500);
    }

    $stmt->bind_param("i", $movieID);

    if (!$stmt->execute()) {
        error_log("Movie delete error: " . $stmt->error);
        $stmt->close();

        sendResponse(
            false,
            "This movie may be linked to an existing showtime. It cannot be deleted until its related records are handled.",
            [],
            409
        );
    }

    $deleted = $stmt->affected_rows;
    $stmt->close();

    if ($deleted === 0) {
        sendResponse(false, "Movie not found.", [], 404);
    }

    sendResponse(true, "Movie deleted successfully.");
}

// =========================================
// UNSUPPORTED METHOD
// =========================================

sendResponse(false, "Method not allowed.", [], 405);

?>