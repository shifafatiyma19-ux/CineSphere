
"use strict";

/* =========================================
   CINESPHERE ADMIN PANEL
   Movies       : MySQL
   Food         : MySQL
   Bookings     : MySQL
   Dashboard    : MySQL
========================================= */

/* API CONFIGURATION */

const MOVIES_API = "api/admin-movies.php";
const FOOD_API = "api/admin-food.php";
const BOOKINGS_API = "api/admin-bookings.php";

/* GLOBAL DATA */

let movies = [];
let foodItems = [];
let bookings = [];

/* HTML SECURITY */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

/* MESSAGE */

function showMessage(message, type = "success") {
    const box = document.getElementById("admin-message");
    if (!box) return;

    box.textContent = message;
    box.className = "admin-message " + type;
}

/* API HELPER */

async function apiRequest(url, method = "GET", data = null) {
    const options = {
        method,
        credentials: "include",
        headers: {
            Accept: "application/json"
        }
    };

    if (data !== null) {
        options.headers["Content-Type"] = "application/json";
        options.body = JSON.stringify(data);
    }

    const response = await fetch(url, options);

    let result;

    try {
        result = await response.json();
    } catch {
        throw new Error("Invalid PHP response. Check the API file.");
    }

    if (!response.ok || result.success === false) {
        if (response.status === 401) {
            throw new Error("Admin session expired. Please log in again.");
        }

        throw new Error(result.message || "Server operation failed.");
    }

    return result;
}

/* VALUE HELPERS */

function getValue(object, keys, fallback = "") {
    for (const key of keys) {
        if (object && object[key] !== undefined && object[key] !== null) {
            return object[key];
        }
    }

    return fallback;
}

function getBookingStatus(booking) {
    return String(
        getValue(booking, ["status", "Booking_Status", "bookingStatus"], "Pending")
    ).trim();
}

function getBookingTotal(booking) {
    return Number(
        getValue(
            booking,
            ["total", "grandTotal", "Grand_Total", "paidAmount", "Ticket_Total"],
            0
        )
    ) || 0;
}

/* LOAD MOVIES */

async function loadMovies() {
    const table = document.getElementById("movie-table");

    if (table) {
        table.innerHTML = `<tr><td colspan="5">Loading movies...</td></tr>`;
    }

    try {
        const result = await apiRequest(MOVIES_API);

        movies = Array.isArray(result.movies) ? result.movies : [];

        renderMovies();
        updateDashboard();

    } catch (error) {
        console.error("Movies:", error);
        if (table) {
            table.innerHTML = `<tr><td colspan="5">${escapeHTML(error.message)}</td></tr>`;
        }
        showMessage(error.message, "error");
    }
}

/* LOAD FOOD */

async function loadFood() {
    const table = document.getElementById("food-table");

    if (table) {
        table.innerHTML = `<tr><td colspan="3">Loading food...</td></tr>`;
    }

    try {
        const result = await apiRequest(FOOD_API);

        foodItems = Array.isArray(result.food) ? result.food : [];

        renderFood();

    } catch (error) {
        console.error("Food:", error);
        if (table) {
            table.innerHTML = `<tr><td colspan="3">${escapeHTML(error.message)}</td></tr>`;
        }
        showMessage(error.message, "error");
    }
}

/* LOAD BOOKINGS */

async function loadBookings() {
    const table = document.getElementById("booking-table");

    if (table) {
        table.innerHTML = `<tr><td colspan="9">Loading bookings...</td></tr>`;
    }

    try {
        const result = await apiRequest(BOOKINGS_API);

        bookings = Array.isArray(result.bookings) ? result.bookings : [];

        const search = document.getElementById("booking-search");

        renderBookings(search ? search.value : "");
        updateDashboard();

    } catch (error) {
        console.error("Bookings:", error);
        if (table) {
            table.innerHTML = `<tr><td colspan="9">${escapeHTML(error.message)}</td></tr>`;
        }
        showMessage(error.message, "error");
    }
}

/* DASHBOARD */

function updateDashboard() {
    const totalMovies = document.getElementById("total-movies");
    const totalBookings = document.getElementById("total-bookings");
    const confirmedBookings = document.getElementById("confirmed-bookings");
    const totalRevenue = document.getElementById("total-revenue");

    const confirmed = bookings.filter(booking => {
        return getBookingStatus(booking).toLowerCase() === "confirmed";
    });

    const revenue = bookings.reduce((sum, booking) => {
        if (getBookingStatus(booking).toLowerCase() === "cancelled") {
            return sum;
        }

        return sum + getBookingTotal(booking);
    }, 0);

    if (totalMovies) totalMovies.textContent = movies.length;
    if (totalBookings) totalBookings.textContent = bookings.length;
    if (confirmedBookings) confirmedBookings.textContent = confirmed.length;

    if (totalRevenue) {
        totalRevenue.textContent = "Rs. " + revenue.toLocaleString("en-PK");
    }
}

/* RENDER MOVIES */

function renderMovies() {
    const table = document.getElementById("movie-table");
    if (!table) return;

    if (!movies.length) {
        table.innerHTML = `<tr><td colspan="5">No movies available.</td></tr>`;
        return;
    }

    table.innerHTML = movies.map(movie => {
        const id = getValue(movie, ["id", "movieId", "Movie_ID"]);
        const name = getValue(movie, ["name", "movieName", "Movie_Name"]);
        const category = getValue(movie, ["category", "Category_Name", "categoryName"]);
        const price = getValue(movie, ["price", "ticketPrice", "Price"], 0);
        const status = getValue(movie, ["status", "movieStatus", "Movie_Status"]);

        return `
            <tr>
                <td>${escapeHTML(name)}</td>
                <td>${escapeHTML(category)}</td>
                <td>Rs. ${Number(price).toLocaleString("en-PK")}</td>
                <td>${escapeHTML(status)}</td>
                <td>
                    <button type="button" class="edit-btn"
                        data-action="edit-movie" data-id="${escapeHTML(id)}">Edit</button>

                    <button type="button" class="delete-btn"
                        data-action="delete-movie" data-id="${escapeHTML(id)}">Delete</button>
                </td>
            </tr>
        `;
    }).join("");
}

/* RESET MOVIE FORM */

function resetMovieForm() {
    const form = document.getElementById("movie-form");
    if (!form) return;

    form.reset();

    document.getElementById("movie-id").value = "";
    document.getElementById("save-movie").textContent = "Save Movie";
}

/* SAVE MOVIE */

async function saveMovie(event) {
    event.preventDefault();

    const id = document.getElementById("movie-id").value.trim();
    const name = document.getElementById("movie-name").value.trim();
    const category = document.getElementById("movie-category").value;
    const price = Number(document.getElementById("movie-price").value);
    const image = document.getElementById("movie-image").value.trim();
    const status = document.getElementById("movie-status").value;

    if (!name || !category || !image || !status || !Number.isFinite(price) || price <= 0) {
        showMessage("Please enter valid movie details.", "error");
        return;
    }

    const button = document.getElementById("save-movie");
    button.disabled = true;
    button.textContent = "Saving...";

    try {
        const data = { name, category, price, image, status };

        if (id) {
            data.id = id;
            await apiRequest(MOVIES_API, "PUT", data);
            showMessage("Movie updated successfully!");
        } else {
            await apiRequest(MOVIES_API, "POST", data);
            showMessage("Movie added successfully!");
        }

        resetMovieForm();
        await loadMovies();

    } catch (error) {
        console.error("Save movie:", error);
        showMessage(error.message, "error");

    } finally {
        button.disabled = false;
        button.textContent = document.getElementById("movie-id").value
            ? "Update Movie"
            : "Save Movie";
    }
}

/* EDIT MOVIE */

function editMovie(id) {
    const movie = movies.find(item =>
        String(getValue(item, ["id", "movieId", "Movie_ID"])) === String(id)
    );

    if (!movie) {
        showMessage("Movie not found.", "error");
        return;
    }

    document.getElementById("movie-id").value =
        getValue(movie, ["id", "movieId", "Movie_ID"]);

    document.getElementById("movie-name").value =
        getValue(movie, ["name", "movieName", "Movie_Name"]);

    document.getElementById("movie-category").value =
        getValue(movie, ["category", "Category_Name", "categoryName"]);

    document.getElementById("movie-price").value =
        getValue(movie, ["price", "ticketPrice", "Price"]);

    document.getElementById("movie-image").value =
        getValue(movie, ["image", "imageUrl", "Image"]);

    document.getElementById("movie-status").value =
        getValue(movie, ["status", "movieStatus", "Movie_Status"], "Now Showing");

    document.getElementById("save-movie").textContent = "Update Movie";

    document.getElementById("movie-form").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

/* DELETE MOVIE */

async function deleteMovie(id) {
    const movie = movies.find(item =>
        String(getValue(item, ["id", "movieId", "Movie_ID"])) === String(id)
    );

    if (!movie) {
        showMessage("Movie not found.", "error");
        return;
    }

    if (!confirm("Delete " + getValue(movie, ["name", "movieName", "Movie_Name"]) + "?")) {
        return;
    }

    try {
        await apiRequest(MOVIES_API, "DELETE", { id });
        showMessage("Movie deleted successfully!");
        resetMovieForm();
        await loadMovies();

    } catch (error) {
        console.error("Delete movie:", error);
        showMessage(error.message, "error");
    }
}

/* RENDER FOOD */

function renderFood() {
    const table = document.getElementById("food-table");
    if (!table) return;

    if (!foodItems.length) {
        table.innerHTML = `<tr><td colspan="3">No food items available.</td></tr>`;
        return;
    }

    table.innerHTML = foodItems.map(food => {
        const id = getValue(food, ["id", "foodId", "Food_ID"]);
        const name = getValue(food, ["name", "foodName", "Food_Name"]);
        const price = getValue(food, ["price", "Price"], 0);

        return `
            <tr>
                <td>${escapeHTML(name)}</td>
                <td>Rs. ${Number(price).toLocaleString("en-PK")}</td>
                <td>
                    <button type="button" class="edit-btn"
                        data-action="edit-food" data-id="${escapeHTML(id)}">Edit Price</button>

                    <button type="button" class="delete-btn"
                        data-action="delete-food" data-id="${escapeHTML(id)}">Delete</button>
                </td>
            </tr>
        `;
    }).join("");
}

/* EDIT FOOD */

async function editFood(id) {
    const food = foodItems.find(item =>
        String(getValue(item, ["id", "foodId", "Food_ID"])) === String(id)
    );

    if (!food) {
        showMessage("Food item not found.", "error");
        return;
    }

    const name = getValue(food, ["name", "foodName", "Food_Name"]);
    const oldPrice = getValue(food, ["price", "Price"], 0);

    const newPrice = prompt("Enter new price for " + name, oldPrice);

    if (newPrice === null) return;

    const price = Number(newPrice);

    if (!Number.isFinite(price) || price <= 0) {
        showMessage("Enter a valid price.", "error");
        return;
    }

    try {
        await apiRequest(FOOD_API, "PUT", { id, price });
        showMessage("Food price updated successfully!");
        await loadFood();

    } catch (error) {
        console.error("Edit food:", error);
        showMessage(error.message, "error");
    }
}

/* DELETE FOOD */

async function deleteFood(id) {
    const food = foodItems.find(item =>
        String(getValue(item, ["id", "foodId", "Food_ID"])) === String(id)
    );

    if (!food) {
        showMessage("Food item not found.", "error");
        return;
    }

    if (!confirm("Delete " + getValue(food, ["name", "foodName", "Food_Name"]) + "?")) {
        return;
    }

    try {
        await apiRequest(FOOD_API, "DELETE", { id });
        showMessage("Food deleted successfully!");
        await loadFood();

    } catch (error) {
        console.error("Delete food:", error);
        showMessage(error.message, "error");
    }
}

/* RENDER BOOKINGS */

function renderBookings(searchTerm = "") {
    const table = document.getElementById("booking-table");
    if (!table) return;

    const search = searchTerm.trim().toLowerCase();

    const filtered = bookings.filter(booking => {
        const searchable = [
            getValue(booking, ["id", "bookingId", "Booking_ID"]),
            getValue(booking, ["reference", "bookingReference", "Booking_Reference"]),
            getValue(booking, ["customer", "customerName", "Full_Name"]),
            getValue(booking, ["phone", "customerPhone", "Phone"]),
            getValue(booking, ["movie", "movieName", "Movie_Name"]),
            getValue(booking, ["branch", "branchName", "Branch_Name"]),
            getValue(booking, ["hall", "hallName", "Hall_Name"]),
            getValue(booking, ["seats", "seatNumbers"])
        ].join(" ").toLowerCase();

        return searchable.includes(search);
    });

    if (!filtered.length) {
        table.innerHTML = `<tr><td colspan="9">No bookings found.</td></tr>`;
        return;
    }

    table.innerHTML = filtered.map(booking => {
        const id = getValue(booking, ["id", "bookingId", "Booking_ID"]);
        const reference = getValue(booking, ["reference", "bookingReference", "Booking_Reference"], id);
        const customer = getValue(booking, ["customer", "customerName", "Full_Name"], "N/A");
        const phone = getValue(booking, ["phone", "customerPhone", "Phone"]);
        const movie = getValue(booking, ["movie", "movieName", "Movie_Name"], "N/A");
        const date = getValue(booking, ["date", "showDate", "Show_Date"], "N/A");
        const time = getValue(booking, ["time", "showTime", "Show_Time"], "N/A");
        const seats = getValue(booking, ["seats", "seatNumbers"], "N/A");
        const status = getBookingStatus(booking);
        const total = getBookingTotal(booking);

        return `
            <tr>
                <td>${escapeHTML(reference)}</td>
                <td>${escapeHTML(customer)}<br>${escapeHTML(phone)}</td>
                <td>${escapeHTML(movie)}</td>
                <td>${escapeHTML(date)}</td>
                <td>${escapeHTML(time)}</td>
                <td>${escapeHTML(seats)}</td>
                <td>Rs. ${total.toLocaleString("en-PK")}</td>
                <td>${escapeHTML(status)}</td>
                <td>
                    ${
                        status.toLowerCase() === "cancelled"
                        ? "Cancelled"
                        : `<button type="button" class="cancel-btn"
                            data-action="cancel-booking"
                            data-id="${escapeHTML(id)}">Cancel</button>`
                    }
                </td>
            </tr>
        `;
    }).join("");
}

/* CANCEL BOOKING */

async function cancelBooking(id) {
    const booking = bookings.find(item =>
        String(getValue(item, ["id", "bookingId", "Booking_ID"])) === String(id)
    );

    if (!booking) {
        showMessage("Booking not found.", "error");
        return;
    }

    if (getBookingStatus(booking).toLowerCase() === "cancelled") {
        showMessage("Booking is already cancelled.", "error");
        return;
    }

    if (!confirm("Cancel booking " +
        getValue(booking, ["reference", "bookingReference", "Booking_Reference"], id) + "?")) {
        return;
    }

    try {
        await apiRequest(BOOKINGS_API, "PUT", { id });
        showMessage("Booking cancelled successfully!");
        await loadBookings();

    } catch (error) {
        console.error("Cancel booking:", error);
        showMessage(error.message, "error");
    }
}

/* TABLE BUTTON EVENTS */

document.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const { action, id } = button.dataset;
    if (!id) return;

    switch (action) {
        case "edit-movie":
            editMovie(id);
            break;
        case "delete-movie":
            deleteMovie(id);
            break;
        case "edit-food":
            editFood(id);
            break;
        case "delete-food":
            deleteFood(id);
            break;
        case "cancel-booking":
            cancelBooking(id);
            break;
    }
});

/* EVENT LISTENERS */

const movieForm = document.getElementById("movie-form");

if (movieForm) {
    movieForm.addEventListener("submit", saveMovie);
}

const resetButton = document.getElementById("reset-movie");

if (resetButton) {
    resetButton.addEventListener("click", resetMovieForm);
}

const searchInput = document.getElementById("booking-search");

if (searchInput) {
    searchInput.addEventListener("input", () => {
        renderBookings(searchInput.value);
    });
}

/* LOGOUT */

const logoutButton = document.getElementById("logout-btn");

if (logoutButton) {
    logoutButton.addEventListener("click", () => {
        if (confirm("Do you want to leave the Admin Dashboard?")) {
            window.location.href = "admin-login.html";
        }
    });
}

/* INITIAL LOAD */

async function initializeAdmin() {
    await Promise.all([
        loadMovies(),
        loadFood(),
        loadBookings()
    ]);
}

initializeAdmin();
