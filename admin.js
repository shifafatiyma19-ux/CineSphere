"use strict";

/* =========================================
   CINESPHERE ADMIN PANEL
   Shared LocalStorage with Customer Website
========================================= */

const MOVIES_KEY = "cine_movies";
const FOOD_KEY = "cine_food";
const BOOKINGS_KEY = "cine_bookings";

/* =========================================
   LOCAL STORAGE FUNCTIONS
========================================= */

function getData(key) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error("Storage reading error:", error);
        return [];
    }
}

function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Storage saving error:", error);
        showMessage("Unable to save data. Please check browser storage.", "error");
        return false;
    }
}

function getMovies() {
    return getData(MOVIES_KEY);
}

function getFood() {
    return getData(FOOD_KEY);
}

function getBookings() {
    return getData(BOOKINGS_KEY);
}

/* =========================================
   HTML SECURITY HELPER
========================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function (character) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

/* =========================================
   ADMIN MESSAGE
========================================= */

function showMessage(message, type = "success") {
    const messageBox = document.getElementById("admin-message");

    if (!messageBox) return;

    messageBox.textContent = message;
    messageBox.className = "admin-message " + type;
}

/* =========================================
   DASHBOARD STATISTICS
========================================= */

function updateDashboard() {
    const movies = getMovies();
    const bookings = getBookings();

    const totalMovies = document.getElementById("total-movies");
    const totalBookings = document.getElementById("total-bookings");
    const confirmedBookings = document.getElementById("confirmed-bookings");
    const totalRevenue = document.getElementById("total-revenue");

    const confirmed = bookings.filter(function (booking) {
        return booking.status === "Confirmed";
    });

    const revenue = confirmed.reduce(function (total, booking) {
        return total + Number(booking.total || 0);
    }, 0);

    if (totalMovies) {
        totalMovies.textContent = movies.length;
    }

    if (totalBookings) {
        totalBookings.textContent = bookings.length;
    }

    if (confirmedBookings) {
        confirmedBookings.textContent = confirmed.length;
    }

    if (totalRevenue) {
        totalRevenue.textContent = "Rs. " + revenue.toLocaleString("en-PK");
    }
}

/* =========================================
   RENDER MOVIES
========================================= */

function renderMovies() {
    const movieTable = document.getElementById("movie-table");

    if (!movieTable) return;

    const movies = getMovies();

    if (movies.length === 0) {
        movieTable.innerHTML = `
            <tr>
                <td colspan="5">No movies available.</td>
            </tr>
        `;
        return;
    }

    movieTable.innerHTML = movies.map(function (movie) {
        return `
            <tr>
                <td>${escapeHTML(movie.name)}</td>
                <td>${escapeHTML(movie.category)}</td>
                <td>Rs. ${Number(movie.price || 0).toLocaleString("en-PK")}</td>
                <td>${escapeHTML(movie.status)}</td>
                <td>
                    <button
                        type="button"
                        class="edit-btn"
                        data-action="edit-movie"
                        data-id="${escapeHTML(movie.id)}">
                        Edit
                    </button>

                    <button
                        type="button"
                        class="delete-btn"
                        data-action="delete-movie"
                        data-id="${escapeHTML(movie.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

/* =========================================
   RESET MOVIE FORM
========================================= */

function resetMovieForm() {
    const form = document.getElementById("movie-form");

    if (!form) return;

    form.reset();

    document.getElementById("movie-id").value = "";
    document.getElementById("save-movie").textContent = "Save Movie";
}

/* =========================================
   ADD OR UPDATE MOVIE
========================================= */

function saveMovie(event) {
    event.preventDefault();

    const id = document.getElementById("movie-id").value.trim();
    const name = document.getElementById("movie-name").value.trim();
    const category = document.getElementById("movie-category").value;
    const price = Number(document.getElementById("movie-price").value);
    const image = document.getElementById("movie-image").value.trim();
    const status = document.getElementById("movie-status").value;

    if (!name || !category || !image || !status) {
        showMessage("Please complete all movie fields.", "error");
        return;
    }

    if (!Number.isFinite(price) || price <= 0) {
        showMessage("Please enter a valid movie price.", "error");
        return;
    }

    const movies = getMovies();

    if (id) {
        const index = movies.findIndex(function (movie) {
            return String(movie.id) === id;
        });

        if (index === -1) {
            showMessage("Movie not found.", "error");
            return;
        }

        movies[index] = {
            ...movies[index],
            name: name,
            category: category,
            price: price,
            image: image,
            status: status
        };

        if (!saveData(MOVIES_KEY, movies)) return;

        showMessage("Movie updated successfully!");
    } else {
        const newMovie = {
            id: "m" + Date.now(),
            name: name,
            category: category,
            price: price,
            image: image,
            status: status
        };

        movies.push(newMovie);

        if (!saveData(MOVIES_KEY, movies)) return;

        showMessage("New movie added successfully!");
    }

    resetMovieForm();
    renderMovies();
    updateDashboard();
}

/* =========================================
   EDIT MOVIE
========================================= */

function editMovie(id) {
    const movies = getMovies();

    const movie = movies.find(function (item) {
        return String(item.id) === String(id);
    });

    if (!movie) {
        showMessage("Movie not found.", "error");
        return;
    }

    document.getElementById("movie-id").value = movie.id;
    document.getElementById("movie-name").value = movie.name || "";
    document.getElementById("movie-category").value = movie.category || "";
    document.getElementById("movie-price").value = movie.price || "";
    document.getElementById("movie-image").value = movie.image || "";
    document.getElementById("movie-status").value = movie.status || "Now Showing";

    document.getElementById("save-movie").textContent = "Update Movie";

    document.getElementById("movie-form").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

/* =========================================
   DELETE MOVIE
========================================= */

function deleteMovie(id) {
    const movies = getMovies();

    const movie = movies.find(function (item) {
        return String(item.id) === String(id);
    });

    if (!movie) {
        showMessage("Movie not found.", "error");
        return;
    }

    const confirmed = window.confirm(
        "Are you sure you want to delete " + movie.name + "?"
    );

    if (!confirmed) return;

    const updatedMovies = movies.filter(function (item) {
        return String(item.id) !== String(id);
    });

    if (!saveData(MOVIES_KEY, updatedMovies)) return;

    renderMovies();
    updateDashboard();

    showMessage("Movie deleted successfully!");
}

/* =========================================
   RENDER FOOD ITEMS
========================================= */

function renderFood() {
    const foodTable = document.getElementById("food-table");

    if (!foodTable) return;

    const foodItems = getFood();

    if (foodItems.length === 0) {
        foodTable.innerHTML = `
            <tr>
                <td colspan="3">No food items available.</td>
            </tr>
        `;
        return;
    }

    foodTable.innerHTML = foodItems.map(function (food) {
        return `
            <tr>
                <td>${escapeHTML(food.name)}</td>
                <td>Rs. ${Number(food.price || 0).toLocaleString("en-PK")}</td>
                <td>
                    <button
                        type="button"
                        class="edit-btn"
                        data-action="edit-food"
                        data-id="${escapeHTML(food.id)}">
                        Edit Price
                    </button>

                    <button
                        type="button"
                        class="delete-btn"
                        data-action="delete-food"
                        data-id="${escapeHTML(food.id)}">
                        Delete
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

/* =========================================
   EDIT FOOD PRICE
========================================= */

function editFood(id) {
    const foodItems = getFood();

    const food = foodItems.find(function (item) {
        return String(item.id) === String(id);
    });

    if (!food) {
        showMessage("Food item not found.", "error");
        return;
    }

    const newPrice = window.prompt(
        "Enter new price for " + food.name,
        food.price
    );

    if (newPrice === null) return;

    const price = Number(newPrice);

    if (!Number.isFinite(price) || price <= 0) {
        showMessage("Please enter a valid price.", "error");
        return;
    }

    food.price = price;

    if (!saveData(FOOD_KEY, foodItems)) return;

    renderFood();
    showMessage("Food price updated successfully!");
}

/* =========================================
   DELETE FOOD ITEM
========================================= */

function deleteFood(id) {
    const foodItems = getFood();

    const food = foodItems.find(function (item) {
        return String(item.id) === String(id);
    });

    if (!food) {
        showMessage("Food item not found.", "error");
        return;
    }

    const confirmed = window.confirm(
        "Are you sure you want to delete " + food.name + "?"
    );

    if (!confirmed) return;

    const updatedFood = foodItems.filter(function (item) {
        return String(item.id) !== String(id);
    });

    if (!saveData(FOOD_KEY, updatedFood)) return;

    renderFood();
    showMessage("Food item deleted successfully!");
}

/* =========================================
   RENDER BOOKINGS
========================================= */

function renderBookings(searchTerm = "") {
    const bookingTable = document.getElementById("booking-table");

    if (!bookingTable) return;

    const bookings = getBookings();

    const search = searchTerm.trim().toLowerCase();

    const filteredBookings = bookings.filter(function (booking) {
        const searchableText = [
            booking.bookingId,
            booking.id,
            booking.customerName,
            booking.customerPhone,
            booking.movieTitle
        ].join(" ").toLowerCase();

        return searchableText.includes(search);
    });

    if (filteredBookings.length === 0) {
        bookingTable.innerHTML = `
            <tr>
                <td colspan="9">No bookings found.</td>
            </tr>
        `;
        return;
    }

    bookingTable.innerHTML = filteredBookings.map(function (booking) {
        const bookingId = booking.bookingId || booking.id || "N/A";

        const seats = Array.isArray(booking.seats)
            ? booking.seats.join(", ")
            : "N/A";

        const isCancelled = booking.status === "Cancelled";

        return `
            <tr>
                <td>${escapeHTML(bookingId)}</td>

                <td>
                    ${escapeHTML(booking.customerName || "N/A")}
                    <br>
                    ${escapeHTML(booking.customerPhone || "")}
                </td>

                <td>${escapeHTML(booking.movieTitle || "N/A")}</td>

                <td>${escapeHTML(booking.date || "N/A")}</td>

                <td>${escapeHTML(booking.time || "N/A")}</td>

                <td>${escapeHTML(seats)}</td>

                <td>
                    Rs. ${Number(booking.total || 0).toLocaleString("en-PK")}
                </td>

                <td>${escapeHTML(booking.status || "Pending")}</td>

                <td>
                    ${
                        isCancelled
                            ? "Cancelled"
                            : `
                                <button
                                    type="button"
                                    class="cancel-btn"
                                    data-action="cancel-booking"
                                    data-id="${escapeHTML(bookingId)}">
                                    Cancel
                                </button>
                            `
                    }
                </td>
            </tr>
        `;
    }).join("");
}

/* =========================================
   CANCEL BOOKING
========================================= */

function cancelBooking(id) {
    const bookings = getBookings();

    const bookingIndex = bookings.findIndex(function (booking) {
        return String(booking.bookingId || booking.id) === String(id);
    });

    if (bookingIndex === -1) {
        showMessage("Booking not found.", "error");
        return;
    }

    if (bookings[bookingIndex].status === "Cancelled") {
        showMessage("This booking is already cancelled.", "error");
        return;
    }

    const confirmed = window.confirm(
        "Are you sure you want to cancel booking " + id + "?"
    );

    if (!confirmed) return;

    bookings[bookingIndex].status = "Cancelled";

    if (!saveData(BOOKINGS_KEY, bookings)) return;

    const searchInput = document.getElementById("booking-search");

    renderBookings(searchInput ? searchInput.value : "");
    updateDashboard();

    showMessage(
        "Booking cancelled. Its record has been retained."
    );
}

/* =========================================
   TABLE BUTTON EVENTS
========================================= */

document.addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const id = button.dataset.id;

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

/* =========================================
   EVENT LISTENERS
========================================= */

document.getElementById("movie-form").addEventListener(
    "submit",
    saveMovie
);

document.getElementById("reset-movie").addEventListener(
    "click",
    resetMovieForm
);

document.getElementById("booking-search").addEventListener(
    "input",
    function () {
        renderBookings(this.value);
    }
);

/* =========================================
   LOGOUT BUTTON
========================================= */

document.getElementById("logout-btn").addEventListener(
    "click",
    function () {
        const confirmed = window.confirm(
            "Do you want to leave the Admin Dashboard?"
        );

        if (confirmed) {
            window.location.href = "admin-login.html";
        }
    }
);

/* =========================================
   STORAGE EVENT
   Updates dashboard when another tab changes data
========================================= */

window.addEventListener("storage", function (event) {
    if (
        event.key === MOVIES_KEY ||
        event.key === FOOD_KEY ||
        event.key === BOOKINGS_KEY ||
        event.key === null
    ) {
        renderMovies();
        renderFood();

        const searchInput = document.getElementById("booking-search");

        renderBookings(searchInput ? searchInput.value : "");
        updateDashboard();
    }
});

/* =========================================
   INITIAL LOAD
========================================= */

function initializeAdmin() {
    renderMovies();
    renderFood();
    renderBookings();
    updateDashboard();
}

initializeAdmin();
