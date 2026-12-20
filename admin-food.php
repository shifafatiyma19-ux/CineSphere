
<?php

header("Content-Type: application/json; charset=UTF-8");

session_start();

require_once "../config/db.php";

function sendResponse($success, $message, $data = [], $status = 200) {
    http_response_code($status);

    echo json_encode(array_merge([
        "success" => $success,
        "message" => $message
    ], $data));

    exit;
}

// Admin authentication
if (!isset($_SESSION["admin_id"])) {
    sendResponse(false, "Admin login required.", [], 401);
}

$method = $_SERVER["REQUEST_METHOD"];

try {

    // GET: Fetch all food items
    if ($method === "GET") {

        $sql = "SELECT Food_ID, Food_Name, Price, Is_Available
                FROM food_item
                ORDER BY Food_ID ASC";

        $result = $conn->query($sql);

        $foodItems = [];

        while ($row = $result->fetch_assoc()) {
            $foodItems[] = [
                "id" => "f" . $row["Food_ID"],
                "name" => $row["Food_Name"],
                "price" => (float)$row["Price"],
                "available" => (int)$row["Is_Available"]
            ];
        }

        sendResponse(true, "Food items fetched successfully.", [
            "total" => count($foodItems),
            "food" => $foodItems
        ]);
    }

    // Read JSON input
    $input = json_decode(file_get_contents("php://input"), true);

    if (!is_array($input)) {
        sendResponse(false, "Invalid request data.", [], 400);
    }

    // Validate food ID
    $id = $input["id"] ?? "";

    if (!preg_match("/^f[0-9]+$/", (string)$id)) {
        sendResponse(false, "Invalid food ID.", [], 400);
    }

    $foodID = (int)substr($id, 1);

    // PUT: Update food price
    if ($method === "PUT") {

        $price = $input["price"] ?? null;

        if (!is_numeric($price) || (float)$price <= 0) {
            sendResponse(false, "Enter a valid food price.", [], 400);
        }

        $stmt = $conn->prepare(
            "UPDATE food_item SET Price = ? WHERE Food_ID = ?"
        );

        $price = (float)$price;
        $stmt->bind_param("di", $price, $foodID);
        $stmt->execute();

        if ($stmt->affected_rows === 0) {

            $check = $conn->prepare(
                "SELECT Food_ID FROM food_item WHERE Food_ID = ?"
            );

            $check->bind_param("i", $foodID);
            $check->execute();

            if ($check->get_result()->num_rows === 0) {
                sendResponse(false, "Food item not found.", [], 404);
            }
        }

        sendResponse(true, "Food price updated successfully.");
    }

    // DELETE: Delete food item
    if ($method === "DELETE") {

        $stmt = $conn->prepare(
            "DELETE FROM food_item WHERE Food_ID = ?"
        );

        $stmt->bind_param("i", $foodID);
        $stmt->execute();

        if ($stmt->affected_rows === 0) {
            sendResponse(false, "Food item not found.", [], 404);
        }

        sendResponse(true, "Food item deleted successfully.");
    }

    sendResponse(false, "Method not allowed.", [], 405);

} catch (Throwable $error) {

    error_log("CineSphere Food API Error: " . $error->getMessage());

    if ($conn->errno === 1451) {
        sendResponse(
            false,
            "This food item is linked to an existing booking and cannot be deleted.",
            [],
            409
        );
    }

    sendResponse(false, "Food operation failed.", [], 500);
}

?>
