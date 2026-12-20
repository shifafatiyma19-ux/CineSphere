
<?php

header("Content-Type: application/json");
require_once "../config/db.php";

function respond($success, $message, $extra = [], $status = 200) {
    http_response_code($status);

    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $extra));

    exit;
}

$movieCode = trim($_GET["movieId"] ?? "");

if (!preg_match('/^m[0-9]+$/i', $movieCode)) {
    respond(false, "Invalid movie ID.", [], 400);
}

$movieId = (int)substr($movieCode, 1);

try {

    $sql = "
        SELECT
            s.Showtime_ID,
            s.Movie_ID,
            h.Branch_ID,
            b.Branch_Name,
            h.Hall_ID,
            h.Hall_Name,
            h.Seat_Rows,
            h.Seats_Per_Row,
            s.Show_Date,
            s.Show_Time,
            s.Ticket_Price

        FROM showtime s

        INNER JOIN hall h
            ON s.Hall_ID = h.Hall_ID

        INNER JOIN branch b
            ON h.Branch_ID = b.Branch_ID

        WHERE s.Movie_ID = ?
          AND s.Show_Status = 'Scheduled'
          AND s.Show_Date >= CURDATE()
          AND h.Is_Active = 1
          AND b.Is_Active = 1
          AND (
              s.Show_Date > CURDATE()
              OR s.Show_Time > CURTIME()
          )

        ORDER BY
            b.Branch_Name,
            h.Hall_Name,
            s.Show_Date,
            s.Show_Time
    ";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $movieId);
    $stmt->execute();

    $stmt->bind_result(
        $showtimeId,
        $dbMovieId,
        $branchId,
        $branchName,
        $hallId,
        $hallName,
        $seatRows,
        $seatsPerRow,
        $date,
        $time,
        $ticketPrice
    );

    $showtimes = [];

    while ($stmt->fetch()) {

        $showtimes[] = [
            "showtimeId" => (int)$showtimeId,
            "movieId" => (int)$dbMovieId,
            "branchId" => (int)$branchId,
            "branchName" => $branchName,
            "hallId" => (int)$hallId,
            "hallName" => $hallName,
            "seatRows" => (int)$seatRows,
            "seatsPerRow" => (int)$seatsPerRow,
            "date" => $date,
            "time" => $time,
            "ticketPrice" => (float)$ticketPrice
        ];
    }

    $stmt->close();

    respond(true, "Showtimes loaded successfully.", [
        "showtimes" => $showtimes
    ]);

} catch (Throwable $e) {

    error_log("Showtimes API Error: " . $e->getMessage());

    respond(false, "Unable to load showtimes.", [], 500);
}

?>
