
<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "../config/db.php";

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
        WHERE m.Movie_Status IN ('Now Showing', 'Upcoming')
        ORDER BY m.Movie_ID ASC";

$result = $conn->query($sql);

if (!$result) {
    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Unable to fetch movies."
    ]);

    exit;
}

$movies = [];

while ($row = $result->fetch_assoc()) {

    $movies[] = [
        "id" => "m" . $row["Movie_ID"],
        "name" => $row["Title"],
        "category" => $row["Category_Name"],
        "price" => (float)$row["Ticket_Price"],
        "image" => $row["Poster_File"],
        "status" => $row["Movie_Status"]
    ];

}

echo json_encode([
    "success" => true,
    "total" => count($movies),
    "movies" => $movies
], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);

$conn->close();

?>
