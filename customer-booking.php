
<?php
header("Content-Type: application/json; charset=UTF-8");

require_once "../config/db.php";

function respond($success, $message, $extra = [], $status = 200) {
    http_response_code($status);

    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $extra));

    exit;
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond(false, "Invalid request method.", [], 405);
}

$data = json_decode(file_get_contents("php://input"), true);

if (!is_array($data)) {
    respond(false, "Invalid JSON data.", [], 400);
}

$customerName  = trim($data["customerName"] ?? "");
$customerPhone = trim($data["customerPhone"] ?? "");
$movieCode     = trim((string)($data["movieId"] ?? ""));
$showtimeId    = (int)($data["showtimeId"] ?? 0);
$seats         = $data["seats"] ?? [];
$food          = $data["food"] ?? [];

if ($customerName === "" || $customerPhone === "") {
    respond(false, "Please enter customer name and phone number.", [], 400);
}

if (!preg_match('/^m?[0-9]+$/i', $movieCode)) {
    respond(false, "Invalid movie ID.", [], 400);
}

$movieId = (int)ltrim(strtolower($movieCode), "m");

if ($movieId <= 0 || $showtimeId <= 0) {
    respond(false, "Please select a valid movie and showtime.", [], 400);
}

if (!is_array($seats) || count($seats) === 0) {
    respond(false, "Please select at least one seat.", [], 400);
}

if (!is_array($food)) {
    respond(false, "Invalid food selection.", [], 400);
}

$seats = array_values(array_unique(array_map(
    fn($seat) => strtoupper(trim((string)$seat)),
    $seats
)));

if (count($seats) === 0) {
    respond(false, "Please select at least one seat.", [], 400);
}

try {

    $conn->begin_transaction();

    // 1. Verify and lock the selected showtime

    $sql = "
        SELECT
            s.Showtime_ID,
            s.Movie_ID,
            s.Hall_ID,
            s.Show_Date,
            s.Show_Time,
            s.Ticket_Price,
            h.Branch_ID,
            h.Hall_Name,
            h.Seat_Rows,
            h.Seats_Per_Row,
            b.Branch_Name
        FROM showtime s
        INNER JOIN hall h
            ON s.Hall_ID = h.Hall_ID
        INNER JOIN branch b
            ON h.Branch_ID = b.Branch_ID
        WHERE s.Showtime_ID = ?
          AND s.Movie_ID = ?
          AND s.Show_Status = 'Scheduled'
          AND s.Show_Date >= CURDATE()
          AND (
              s.Show_Date > CURDATE()
              OR s.Show_Time > CURTIME()
          )
          AND h.Is_Active = 1
          AND b.Is_Active = 1
        LIMIT 1
        FOR UPDATE
    ";

    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ii", $showtimeId, $movieId);
    $stmt->execute();

    $stmt->bind_result(
        $dbShowtimeId,
        $dbMovieId,
        $hallId,
        $showDate,
        $showTime,
        $ticketPrice,
        $branchId,
        $hallName,
        $seatRows,
        $seatsPerRow,
        $branchName
    );

    if (!$stmt->fetch()) {
        $stmt->close();
        throw new Exception("Selected showtime is unavailable.");
    }

    $stmt->close();

    // 2. Validate seats against hall layout

    $validSeats = [];

    for ($row = 0; $row < (int)$seatRows; $row++) {

        $rowLetter = chr(65 + $row);

        for ($number = 1; $number <= (int)$seatsPerRow; $number++) {
            $validSeats[] = $rowLetter . $number;
        }
    }

    foreach ($seats as $seat) {

        if (!in_array($seat, $validSeats, true)) {
            throw new Exception("Invalid seat selected: " . $seat);
        }
    }

    // 3. Check already booked seats

    $checkSeat = $conn->prepare("
        SELECT COUNT(*)
        FROM booking_seat
        WHERE Showtime_ID = ?
          AND Seat_Number = ?
          AND Seat_Status = 'Booked'
    ");

    foreach ($seats as $seat) {

        $checkSeat->bind_param("is", $showtimeId, $seat);
        $checkSeat->execute();
        $checkSeat->bind_result($alreadyBooked);
        $checkSeat->fetch();
        $checkSeat->free_result();

        if ($alreadyBooked > 0) {
            $checkSeat->close();
            throw new Exception(
                "Seat " . $seat . " is already booked. Select another seat."
            );
        }
    }

    $checkSeat->close();

    // 4. Find or create customer

    $customerId = 0;

    $stmt = $conn->prepare("
        SELECT Customer_ID
        FROM customer
        WHERE Phone = ?
        LIMIT 1
    ");

    $stmt->bind_param("s", $customerPhone);
    $stmt->execute();
    $stmt->bind_result($foundCustomerId);

    if ($stmt->fetch()) {
        $customerId = (int)$foundCustomerId;
    }

    $stmt->close();

    if ($customerId === 0) {

        $stmt = $conn->prepare("
            INSERT INTO customer (Full_Name, Phone)
            VALUES (?, ?)
        ");

        $stmt->bind_param("ss", $customerName, $customerPhone);
        $stmt->execute();

        $customerId = (int)$conn->insert_id;
        $stmt->close();

    } else {

        $stmt = $conn->prepare("
            UPDATE customer
            SET Full_Name = ?
            WHERE Customer_ID = ?
        ");

        $stmt->bind_param("si", $customerName, $customerId);
        $stmt->execute();
        $stmt->close();
    }

    // 5. Calculate ticket price from database

    $ticketTotal = (float)$ticketPrice * count($seats);

    // 6. Validate food and calculate food total

    $foodTotal = 0;
    $validFood = [];

    $foodQuery = $conn->prepare("
        SELECT Food_ID, Food_Name, Price
        FROM food_item
        WHERE Food_Name = ?
          AND Is_Available = 1
        LIMIT 1
    ");

    foreach ($food as $item) {

        if (!is_array($item)) {
            continue;
        }

        $foodName = trim(
            (string)($item["name"] ?? $item["foodName"] ?? "")
        );

        $quantity = (int)($item["quantity"] ?? 1);

        if ($foodName === "" || $quantity <= 0) {
            continue;
        }

        $foodQuery->bind_param("s", $foodName);
        $foodQuery->execute();

        $foodQuery->bind_result(
            $foodId,
            $dbFoodName,
            $dbFoodPrice
        );

        if ($foodQuery->fetch()) {

            $foodId = (int)$foodId;
            $dbFoodPrice = (float)$dbFoodPrice;

            $validFood[] = [
                "foodId" => $foodId,
                "name" => $dbFoodName,
                "price" => $dbFoodPrice,
                "quantity" => $quantity
            ];

            $foodTotal += $dbFoodPrice * $quantity;
        }

        $foodQuery->free_result();
    }

    $foodQuery->close();

    $grandTotal = $ticketTotal + $foodTotal;

    // 7. Generate booking reference

    $bookingReference = "CS-" .
        date("YmdHis") . "-" .
        random_int(1000, 9999);

    $bookingStatus = "Confirmed";

    // 8. Insert main booking

    $stmt = $conn->prepare("
        INSERT INTO booking (
            Booking_Reference,
            Customer_ID,
            Showtime_ID,
            Ticket_Total,
            Food_Total,
            Grand_Total,
            Booking_Status
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ");

    $stmt->bind_param(
        "siiddds",
        $bookingReference,
        $customerId,
        $showtimeId,
        $ticketTotal,
        $foodTotal,
        $grandTotal,
        $bookingStatus
    );

    $stmt->execute();

    $bookingId = (int)$conn->insert_id;
    $stmt->close();

    // 9. Insert seats

    $seatPrice = (float)$ticketPrice;
    $seatStatus = "Booked";

    $stmt = $conn->prepare("
        INSERT INTO booking_seat (
            Booking_ID,
            Showtime_ID,
            Seat_Number,
            Seat_Price,
            Seat_Status,
            Active_Showtime_ID
        )
        VALUES (?, ?, ?, ?, ?, ?)
    ");

    foreach ($seats as $seat) {

        $stmt->bind_param(
            "iisdsi",
            $bookingId,
            $showtimeId,
            $seat,
            $seatPrice,
            $seatStatus,
            $showtimeId
        );

        $stmt->execute();
    }

    $stmt->close();

    // 10. Insert food items

    if (count($validFood) > 0) {

        $stmt = $conn->prepare("
            INSERT INTO booking_food (
                Booking_ID,
                Food_ID,
                Quantity,
                Unit_Price
            )
            VALUES (?, ?, ?, ?)
        ");

        foreach ($validFood as $item) {

            $foodId = $item["foodId"];
            $quantity = $item["quantity"];
            $unitPrice = $item["price"];

            $stmt->bind_param(
                "iiid",
                $bookingId,
                $foodId,
                $quantity,
                $unitPrice
            );

            $stmt->execute();
        }

        $stmt->close();
    }

    // 11. Commit transaction

    $conn->commit();

    respond(true, "Booking saved successfully.", [
        "bookingId" => $bookingId,
        "bookingReference" => $bookingReference,
        "ticketTotal" => $ticketTotal,
        "foodTotal" => $foodTotal,
        "total" => $grandTotal,
        "showtimeId" => $showtimeId,
        "branchName" => $branchName,
        "hallName" => $hallName,
        "date" => $showDate,
        "time" => $showTime,
        "seats" => $seats
    ]);

} catch (Throwable $e) {

    try {
        $conn->rollback();
    } catch (Throwable $rollbackError) {
        // Transaction may already be closed.
    }

    error_log("Customer Booking API Error: " . $e->getMessage());

    $message = $e->getMessage();

    $status = (
        strpos($message, "already booked") !== false ||
        strpos($message, "unavailable") !== false
    ) ? 409 : 400;

    respond(false, $message, [], $status);
}
?>
