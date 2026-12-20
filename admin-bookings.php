
<?php

header("Content-Type: application/json; charset=UTF-8");

session_start();
require_once "../config/db.php";

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

if (!isset($_SESSION["admin_id"])) {
    http_response_code(401);
    echo json_encode([
        "success" => false,
        "message" => "Admin session expired. Please login again."
    ]);
    exit;
}

$method = $_SERVER["REQUEST_METHOD"];

try {

    // GET: Fetch all bookings
    if ($method === "GET") {

        $sql = "
            SELECT
                b.Booking_ID,
                b.Booking_Reference,
                b.Ticket_Total,
                b.Food_Total,
                b.Grand_Total,
                b.Booking_Status,
                b.Booking_Date,

                c.Full_Name AS Customer_Name,
                c.Phone AS Customer_Phone,

                m.Title AS Movie_Name,
                s.Show_Date,
                s.Show_Time,

                h.Hall_Name,
                br.Branch_Name,

                (
                    SELECT GROUP_CONCAT(
                        bs.Seat_Number
                        ORDER BY bs.Seat_Number
                        SEPARATOR ', '
                    )
                    FROM booking_seat bs
                    WHERE bs.Booking_ID = b.Booking_ID
                ) AS Seats,

                (
                    SELECT GROUP_CONCAT(
                        CONCAT(fi.Food_Name, ' x', bf.Quantity)
                        ORDER BY fi.Food_Name
                        SEPARATOR ', '
                    )
                    FROM booking_food bf
                    JOIN food_item fi
                        ON fi.Food_ID = bf.Food_ID
                    WHERE bf.Booking_ID = b.Booking_ID
                ) AS Food_Items,

                (
                    SELECT COALESCE(SUM(p.Amount), 0)
                    FROM payment p
                    WHERE p.Booking_ID = b.Booking_ID
                      AND p.Payment_Status = 'Paid'
                ) AS Paid_Amount

            FROM booking b

            JOIN customer c
                ON c.Customer_ID = b.Customer_ID

            JOIN showtime s
                ON s.Showtime_ID = b.Showtime_ID

            JOIN movie m
                ON m.Movie_ID = s.Movie_ID

            JOIN hall h
                ON h.Hall_ID = s.Hall_ID

            JOIN branch br
                ON br.Branch_ID = h.Branch_ID

            ORDER BY b.Booking_Date DESC
        ";

        $result = $conn->query($sql);

        $bookings = [];

        while ($row = $result->fetch_assoc()) {

            $bookings[] = [
                "id" => (int)$row["Booking_ID"],
                "reference" => $row["Booking_Reference"],
                "customer" => $row["Customer_Name"],
                "phone" => $row["Customer_Phone"],
                "movie" => $row["Movie_Name"],
                "date" => $row["Show_Date"],
                "time" => $row["Show_Time"],
                "branch" => $row["Branch_Name"],
                "hall" => $row["Hall_Name"],
                "seats" => $row["Seats"] ?? "",
                "food" => $row["Food_Items"] ?? "",
                "ticketTotal" => (float)$row["Ticket_Total"],
                "foodTotal" => (float)$row["Food_Total"],
                "total" => (float)$row["Grand_Total"],
                "paidAmount" => (float)$row["Paid_Amount"],
                "status" => $row["Booking_Status"],
                "bookingDate" => $row["Booking_Date"]
            ];
        }

        echo json_encode([
            "success" => true,
            "total" => count($bookings),
            "bookings" => $bookings
        ]);

        exit;
    }

    // PUT: Cancel booking
    if ($method === "PUT") {

        $data = json_decode(file_get_contents("php://input"), true);

        $bookingId = isset($data["id"]) ? (int)$data["id"] : 0;

        if ($bookingId <= 0) {
            http_response_code(400);
            echo json_encode([
                "success" => false,
                "message" => "Invalid booking ID."
            ]);
            exit;
        }

        $conn->begin_transaction();

        $stmt = $conn->prepare("
            SELECT Booking_Status
            FROM booking
            WHERE Booking_ID = ?
            FOR UPDATE
        ");

        $stmt->bind_param("i", $bookingId);
        $stmt->execute();

        $booking = $stmt->get_result()->fetch_assoc();
        $stmt->close();

        if (!$booking) {
            $conn->rollback();

            http_response_code(404);
            echo json_encode([
                "success" => false,
                "message" => "Booking not found."
            ]);
            exit;
        }

        if ($booking["Booking_Status"] === "Cancelled") {
            $conn->rollback();

            echo json_encode([
                "success" => true,
                "message" => "Booking is already cancelled."
            ]);
            exit;
        }

        $stmt = $conn->prepare("
            UPDATE booking_seat
            SET
                Seat_Status = 'Cancelled',
                Active_Showtime_ID = NULL
            WHERE Booking_ID = ?
        ");

        $stmt->bind_param("i", $bookingId);
        $stmt->execute();
        $stmt->close();

        $stmt = $conn->prepare("
            UPDATE booking
            SET Booking_Status = 'Cancelled'
            WHERE Booking_ID = ?
        ");

        $stmt->bind_param("i", $bookingId);
        $stmt->execute();
        $stmt->close();

        $conn->commit();

        echo json_encode([
            "success" => true,
            "message" => "Booking cancelled and seats released successfully."
        ]);

        exit;
    }

    http_response_code(405);

    echo json_encode([
        "success" => false,
        "message" => "Method not allowed."
    ]);

} catch (Throwable $e) {

    if ($conn->errno === 0) {
        // No active SQL error to report.
    }

    try {
        $conn->rollback();
    } catch (Throwable $ignored) {
    }

    error_log("CineSphere Booking API Error: " . $e->getMessage());

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => "Booking API failed. Check PHP error log."
    ]);
}

?>
