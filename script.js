
"use strict";

/* =========================================
   CINESPHERE
   Customer Website JavaScript
   MySQL Movies + MySQL Showtimes + MySQL Bookings
   LocalStorage: Food + Local Booking History
========================================= */


/* =========================================
   1. DEFAULT FOOD ITEMS
========================================= */

const defaultFood = [
    { id: "f1", name: "Salty Popcorn", price: 300 },
    { id: "f2", name: "Caramel Popcorn", price: 300 },
    { id: "f3", name: "Salty Caramel Popcorn", price: 300 },
    { id: "f4", name: "Coke", price: 100 },
    { id: "f5", name: "Sprite", price: 100 },
    { id: "f6", name: "Dew", price: 100 },
    { id: "f7", name: "Water", price: 70 }
];


/* =========================================
   2. API AND STORAGE CONFIGURATION
========================================= */

const API = {
    movies: "api/movies.php",
    showtimes: "api/showtimes.php",
    booking: "api/customer-booking.php"
};

const STORAGE_KEYS = {
    food: "cine_food",
    bookings: "cine_bookings"
};


/* =========================================
   3. LOCAL STORAGE FUNCTIONS
========================================= */

function getData(key, fallback = []) {
    try {
        const stored = localStorage.getItem(key);

        if (stored === null) {
            return fallback;
        }

        const parsed = JSON.parse(stored);

        return Array.isArray(parsed) ? parsed : fallback;

    } catch (error) {
        console.error("Storage reading error:", error);
        return fallback;
    }
}


function saveData(key, data) {
    try {
        localStorage.setItem(key, JSON.stringify(data));
        return true;

    } catch (error) {
        console.error("Storage saving error:", error);
        return false;
    }
}


if (localStorage.getItem(STORAGE_KEYS.food) === null) {
    saveData(STORAGE_KEYS.food, defaultFood);
}

if (localStorage.getItem(STORAGE_KEYS.bookings) === null) {
    saveData(STORAGE_KEYS.bookings, []);
}


/* =========================================
   4. GLOBAL VARIABLES
========================================= */

let movies = [];
let foodItems = [];
let bookings = [];

let showtimes = [];

let selectedMovie = null;
let selectedShowtime = null;
let selectedSeats = [];

let activeCategory = "All";

let isBookingProcessing = false;


/* =========================================
   5. HTML ELEMENTS
========================================= */

const movieContainer =
    document.getElementById("movie-container");

const upcomingContainer =
    document.getElementById("upcoming-container");

const foodContainer =
    document.getElementById("food-container");

const movieSearch =
    document.getElementById("movie-search");

const bookingModal =
    document.getElementById("booking-modal");

const closeModalButton =
    document.getElementById("close-modal");

const branchSelect =
    document.getElementById("branch-select");

const hallSelect =
    document.getElementById("hall-select");

const bookingDate =
    document.getElementById("booking-date");

const showTime =
    document.getElementById("show-time");

const seatContainer =
    document.getElementById("seat-container");

const bookingFood =
    document.getElementById("booking-food");

const customerName =
    document.getElementById("customer-name");

const customerPhone =
    document.getElementById("customer-phone");

const bookingMessage =
    document.getElementById("booking-message");

const confirmButton =
    document.getElementById("confirm-booking");

const bookingSearch =
    document.getElementById("booking-search");

const bookingHistory =
    document.getElementById("booking-history");


/* =========================================
   6. HELPER FUNCTIONS
========================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


function getLocalDate() {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}


function formatPrice(amount) {
    return Number(amount || 0).toLocaleString("en-PK");
}


function refreshData() {
    foodItems = getData(STORAGE_KEYS.food, defaultFood);
    bookings = getData(STORAGE_KEYS.bookings, []);
}


function formatTime(time) {
    if (!time) return "";

    const parts = String(time).split(":");

    if (parts.length < 2) return String(time);

    let hours = Number(parts[0]);
    const minutes = parts[1];

    const period = hours >= 12 ? "PM" : "AM";

    hours = hours % 12 || 12;

    return `${hours}:${minutes} ${period}`;
}


async function fetchJSON(url, options = {}) {
    const response = await fetch(url, options);

    const text = await response.text();

    let data;

    try {
        data = JSON.parse(text);
    } catch (error) {
        console.error("Invalid server response:", text);
        throw new Error("Server returned an invalid response. Check the PHP API.");
    }

    if (!response.ok) {
        throw new Error(
            data.message || `Server error: ${response.status}`
        );
    }

    return data;
}


/* =========================================
   7. LOAD MOVIES FROM MYSQL
========================================= */

async function loadMoviesFromDatabase() {
    try {
        movieContainer.innerHTML = "<p>Loading movies...</p>";
        upcomingContainer.innerHTML = "<p>Loading upcoming movies...</p>";

        const data = await fetchJSON(API.movies);

        if (!data.success || !Array.isArray(data.movies)) {
            throw new Error(data.message || "Invalid movie data.");
        }

        movies = data.movies;

        console.log("Movies loaded from MySQL:", movies.length);

        renderMovies();
        renderUpcomingMovies();

    } catch (error) {
        console.error("Movie loading error:", error);

        movieContainer.innerHTML =
            `<p>${escapeHTML(error.message)}</p>`;

        upcomingContainer.innerHTML =
            "<p>Unable to load upcoming movies.</p>";
    }
}


/* =========================================
   8. DISPLAY NOW SHOWING MOVIES
========================================= */

function renderMovies() {
    if (!movieContainer) return;

    const searchText = movieSearch
        ? movieSearch.value.toLowerCase().trim()
        : "";

    const availableMovies = movies.filter(movie => {
        const name = String(movie.name || "").toLowerCase();
        const category = String(movie.category || "");
        const status = String(movie.status || "").toLowerCase();

        const matchesCategory =
            activeCategory === "All" ||
            category === activeCategory;

        const matchesSearch =
            name.includes(searchText);

        return status === "now showing" &&
            matchesCategory &&
            matchesSearch;
    });

    if (!availableMovies.length) {
        movieContainer.innerHTML = "<p>No movies found.</p>";
        return;
    }

    movieContainer.innerHTML = availableMovies.map(movie => `
        <div class="movie-card">

            <img
                src="${escapeHTML(movie.image)}"
                alt="${escapeHTML(movie.name)}"
                loading="lazy"
                onerror="this.style.display='none'"
            >

            <div class="movie-info">

                <h3>${escapeHTML(movie.name)}</h3>

                <p>${escapeHTML(movie.category)}</p>

                <p class="movie-price">
                    Rs. ${formatPrice(movie.price)}
                </p>

                <button
                    type="button"
                    class="gold-button book-movie-button"
                    data-movie-id="${escapeHTML(movie.id)}"
                >
                    Book Now
                </button>

            </div>
        </div>
    `).join("");
}


/* =========================================
   9. UPCOMING MOVIES
========================================= */

function renderUpcomingMovies() {
    if (!upcomingContainer) return;

    const upcomingMovies = movies.filter(movie =>
        String(movie.status || "").toLowerCase() === "upcoming"
    );

    if (!upcomingMovies.length) {
        upcomingContainer.innerHTML =
            "<p>No upcoming movies currently.</p>";
        return;
    }

    upcomingContainer.innerHTML = upcomingMovies.map(movie => `
        <div class="upcoming-card">

            <img
                src="${escapeHTML(movie.image)}"
                alt="${escapeHTML(movie.name)}"
                loading="lazy"
                onerror="this.style.display='none'"
            >

            <div class="upcoming-info">

                <span class="upcoming-badge">Coming Soon</span>

                <h3>${escapeHTML(movie.name)}</h3>

                <p>${escapeHTML(movie.category)}</p>

                <p class="movie-price">
                    Rs. ${formatPrice(movie.price)}
                </p>

            </div>
        </div>
    `).join("");
}


/* =========================================
   10. CATEGORY FILTERS
========================================= */

function setupCategoryFilters() {
    const buttons = document.querySelectorAll(".category-btn");

    buttons.forEach(button => {
        button.addEventListener("click", function() {

            buttons.forEach(item =>
                item.classList.remove("active")
            );

            this.classList.add("active");

            activeCategory = this.dataset.category || "All";

            renderMovies();
        });
    });
}


/* =========================================
   11. MOVIE SEARCH
========================================= */

if (movieSearch) {
    movieSearch.addEventListener("input", renderMovies);
}


/* =========================================
   12. MOVIE BOOK BUTTONS
========================================= */

if (movieContainer) {
    movieContainer.addEventListener("click", event => {

        const button = event.target.closest(".book-movie-button");

        if (!button) return;

        openBooking(button.dataset.movieId);
    });
}


/* =========================================
   13. DISPLAY FOOD ITEMS
========================================= */

function renderFood() {
    if (!foodContainer) return;

    refreshData();

    if (!foodItems.length) {
        foodContainer.innerHTML =
            "<p>No food items available.</p>";
        return;
    }

    foodContainer.innerHTML = foodItems.map(item => `
        <div class="food-card">

            <h3>${escapeHTML(item.name)}</h3>

            <p>Rs. ${formatPrice(item.price)}</p>

        </div>
    `).join("");
}


/* =========================================
   14. LOAD SHOWTIMES FROM MYSQL
========================================= */

async function loadShowtimes(movieId) {
    try {
        showtimes = [];

        selectedShowtime = null;
        selectedSeats = [];

        resetScheduleControls();

        seatContainer.innerHTML =
            "<p>Select a showtime to view seats.</p>";

        const url =
            `${API.showtimes}?movieId=${encodeURIComponent(movieId)}`;

        const data = await fetchJSON(url);

        if (!data.success || !Array.isArray(data.showtimes)) {
            throw new Error(data.message || "Unable to load showtimes.");
        }

        showtimes = data.showtimes;

        if (!showtimes.length) {
            bookingMessage.textContent =
                "No available showtimes for this movie.";

            return;
        }

        populateBranchOptions();

    } catch (error) {
        console.error("Showtime loading error:", error);

        bookingMessage.textContent = error.message;

        resetScheduleControls();

        seatContainer.innerHTML =
            "<p>Showtimes could not be loaded.</p>";
    }
}


/* =========================================
   15. RESET SCHEDULE CONTROLS
========================================= */

function resetScheduleControls() {
    branchSelect.innerHTML =
        '<option value="">Select Branch</option>';

    hallSelect.innerHTML =
        '<option value="">Select Hall</option>';

    showTime.innerHTML =
        '<option value="">Select Show Time</option>';

    branchSelect.disabled = false;
    hallSelect.disabled = true;
    showTime.disabled = true;

    bookingDate.value = "";
    bookingDate.removeAttribute("max");
}


/* =========================================
   16. POPULATE BRANCHES FROM SHOWTIMES
========================================= */

function populateBranchOptions() {
    const branches = new Map();

    showtimes.forEach(item => {
        const id = String(item.branchId);

        branches.set(id, {
            id,
            name: item.branchName
        });
    });

    branchSelect.innerHTML =
        '<option value="">Select Branch</option>';

    branches.forEach(branch => {
        const option = document.createElement("option");

        option.value = branch.id;
        option.textContent = branch.name;

        branchSelect.appendChild(option);
    });

    hallSelect.innerHTML =
        '<option value="">Select Hall</option>';

    showTime.innerHTML =
        '<option value="">Select Show Time</option>';

    hallSelect.disabled = true;
    showTime.disabled = true;
}


/* =========================================
   17. POPULATE HALLS
========================================= */

function populateHallOptions() {
    const branchId = branchSelect.value;

    hallSelect.innerHTML =
        '<option value="">Select Hall</option>';

    showTime.innerHTML =
        '<option value="">Select Show Time</option>';

    showTime.disabled = true;

    selectedShowtime = null;
    selectedSeats = [];

    const halls = new Map();

    showtimes
        .filter(item => String(item.branchId) === branchId)
        .forEach(item => {
            const id = String(item.hallId);

            halls.set(id, {
                id,
                name: item.hallName
            });
        });

    halls.forEach(hall => {
        const option = document.createElement("option");

        option.value = hall.id;
        option.textContent = hall.name;

        hallSelect.appendChild(option);
    });

    hallSelect.disabled = halls.size === 0;

    bookingDate.value = "";

    seatContainer.innerHTML =
        "<p>Select a hall and schedule to view seats.</p>";

    updateTotal();
}


/* =========================================
   18. AVAILABLE SHOW DATES
========================================= */

function getAvailableDates() {
    const branchId = branchSelect.value;
    const hallId = hallSelect.value;

    return [...new Set(
        showtimes
            .filter(item =>
                String(item.branchId) === branchId &&
                String(item.hallId) === hallId
            )
            .map(item => item.date)
    )].sort();
}


/* =========================================
   19. UPDATE DATE OPTIONS
========================================= */

function updateDateOptions() {
    const dates = getAvailableDates();

    selectedShowtime = null;
    selectedSeats = [];

    showTime.innerHTML =
        '<option value="">Select Show Time</option>';

    showTime.disabled = true;

    if (!dates.length) {
        bookingDate.value = "";

        seatContainer.innerHTML =
            "<p>No dates available for this hall.</p>";

        updateTotal();
        return;
    }

    bookingDate.min = dates[0];
    bookingDate.max = dates[dates.length - 1];

    bookingDate.value = dates[0];

    updateTimeOptions();

    updateTotal();
}


/* =========================================
   20. AVAILABLE SHOW TIMES
========================================= */

function updateTimeOptions() {
    const branchId = branchSelect.value;
    const hallId = hallSelect.value;
    const date = bookingDate.value;

    selectedShowtime = null;
    selectedSeats = [];

    showTime.innerHTML =
        '<option value="">Select Show Time</option>';

    const availableTimes = showtimes.filter(item =>
        String(item.branchId) === branchId &&
        String(item.hallId) === hallId &&
        item.date === date
    );

    availableTimes.forEach(item => {
        const option = document.createElement("option");

        option.value = String(item.showtimeId);
        option.textContent = formatTime(item.time);

        showTime.appendChild(option);
    });

    showTime.disabled = availableTimes.length === 0;

    seatContainer.innerHTML =
        availableTimes.length
            ? "<p>Select show time to view seats.</p>"
            : "<p>No shows available on this date.</p>";

    updateTotal();
}


/* =========================================
   21. FIND SELECTED SHOWTIME
========================================= */

function findSelectedShowtime() {
    const showtimeId = showTime.value;

    return showtimes.find(item =>
        String(item.showtimeId) === String(showtimeId)
    ) || null;
}


/* =========================================
   22. OPEN BOOKING MODAL
========================================= */

async function openBooking(movieId) {
    refreshData();

    selectedMovie = movies.find(movie =>
        String(movie.id) === String(movieId)
    );

    if (!selectedMovie) {
        alert("Movie not found. Please refresh the website.");
        return;
    }

    if (
        String(selectedMovie.status || "").toLowerCase()
        !== "now showing"
    ) {
        alert("This movie is not available for booking.");
        return;
    }

    selectedSeats = [];
    selectedShowtime = null;
    showtimes = [];

    customerName.value = "";
    customerPhone.value = "";

    bookingDate.value = "";
    bookingDate.min = getLocalDate();

    bookingMessage.textContent = "";

    document.getElementById("booking-movie-title").textContent =
        selectedMovie.name;

    document.getElementById("booking-movie-price").textContent =
        "Ticket prices depend on the selected showtime.";

    resetScheduleControls();

    renderBookingFood();

    seatContainer.innerHTML = "<p>Loading showtimes...</p>";

    updateTotal();

    bookingModal.classList.add("show");

    document.body.style.overflow = "hidden";

    await loadShowtimes(selectedMovie.id);
}


window.openBooking = openBooking;


/* =========================================
   23. BRANCH CHANGE
========================================= */

branchSelect.addEventListener("change", function() {
    populateHallOptions();
});


/* =========================================
   24. HALL CHANGE
========================================= */

hallSelect.addEventListener("change", function() {
    updateDateOptions();
});


/* =========================================
   25. DATE CHANGE
========================================= */

bookingDate.addEventListener("change", function() {
    selectedSeats = [];

    updateTimeOptions();
});


/* =========================================
   26. TIME CHANGE
========================================= */

showTime.addEventListener("change", function() {
    selectedSeats = [];

    selectedShowtime = findSelectedShowtime();

    renderSeats();

    updateTotal();
});


/* =========================================
   27. GET LOCALLY KNOWN BOOKED SEATS
========================================= */

function getTakenSeats() {
    refreshData();

    if (!selectedShowtime) return [];

    const takenSeats = [];

    bookings.forEach(booking => {
        const sameShow =
            String(booking.showtimeId) ===
            String(selectedShowtime.showtimeId) &&
            String(booking.status || "").toLowerCase() === "confirmed";

        if (sameShow && Array.isArray(booking.seats)) {
            takenSeats.push(...booking.seats);
        }
    });

    return takenSeats;
}


/* =========================================
   28. GENERATE SEAT ROW LETTER
========================================= */

function getRowLabel(index) {
    let label = "";

    while (index >= 0) {
        label = String.fromCharCode((index % 26) + 65) + label;
        index = Math.floor(index / 26) - 1;
    }

    return label;
}


/* =========================================
   29. DISPLAY DYNAMIC SEATS
========================================= */

function renderSeats() {
    if (!seatContainer) return;

    seatContainer.innerHTML = "";

    if (!selectedShowtime) {
        seatContainer.innerHTML =
            "<p>Select a showtime to view seats.</p>";
        return;
    }

    const rows = Number(selectedShowtime.seatRows);
    const columns = Number(selectedShowtime.seatsPerRow);

    if (
        !Number.isInteger(rows) ||
        !Number.isInteger(columns) ||
        rows < 1 ||
        columns < 1 ||
        rows > 26 ||
        columns > 30
    ) {
        seatContainer.innerHTML =
            "<p>Invalid seat layout received from database.</p>";
        return;
    }

    seatContainer.style.setProperty(
        "--seat-columns",
        columns
    );

    const takenSeats = getTakenSeats();

    for (let row = 0; row < rows; row++) {
        const rowLabel = getRowLabel(row);

        for (let number = 1; number <= columns; number++) {
            const seatName = rowLabel + number;

            const button = document.createElement("button");

            button.type = "button";
            button.className = "seat";
            button.textContent = seatName;
            button.dataset.seat = seatName;
            button.setAttribute(
                "aria-label",
                `Seat ${seatName}`
            );

            if (takenSeats.includes(seatName)) {
                button.classList.add("booked");
                button.disabled = true;

            } else if (selectedSeats.includes(seatName)) {
                button.classList.add("selected");
                button.setAttribute("aria-pressed", "true");

            } else {
                button.setAttribute("aria-pressed", "false");
            }

            button.addEventListener("click", function() {
                toggleSeat(seatName);
            });

            seatContainer.appendChild(button);
        }
    }
}


/* =========================================
   30. SELECT / DESELECT SEATS
========================================= */

function toggleSeat(seatName) {
    if (!selectedShowtime) {
        alert("Please select a showtime first.");
        return;
    }

    const takenSeats = getTakenSeats();

    if (takenSeats.includes(seatName)) {
        alert("This seat is already booked.");
        return;
    }

    if (selectedSeats.includes(seatName)) {
        selectedSeats = selectedSeats.filter(
            seat => seat !== seatName
        );

    } else {
        selectedSeats.push(seatName);
    }

    renderSeats();
    updateTotal();
}


/* =========================================
   31. DISPLAY FOOD IN BOOKING MODAL
========================================= */

function renderBookingFood() {
    refreshData();

    if (!bookingFood) return;

    if (!foodItems.length) {
        bookingFood.innerHTML =
            "<p>No food items available.</p>";
        return;
    }

    bookingFood.innerHTML = foodItems.map(item => `
        <label>

            <input
                type="checkbox"
                class="food-checkbox"
                value="${escapeHTML(item.id)}"
            >

            <span>
                ${escapeHTML(item.name)}
                - Rs. ${formatPrice(item.price)}
            </span>

        </label>
    `).join("");

    bookingFood.querySelectorAll(".food-checkbox")
        .forEach(input => {
            input.addEventListener("change", updateTotal);
        });
}


/* =========================================
   32. GET SELECTED FOOD
========================================= */

function getSelectedFood() {
    refreshData();

    const selectedFood = [];

    document.querySelectorAll(".food-checkbox:checked")
        .forEach(input => {

            const item = foodItems.find(food =>
                String(food.id) === String(input.value)
            );

            if (item) {
                selectedFood.push({
                    name: item.name,
                    quantity: 1
                });
            }
        });

    return selectedFood;
}


/* =========================================
   33. CALCULATE FOOD TOTAL
========================================= */

function calculateFoodTotal() {
    refreshData();

    let total = 0;

    document.querySelectorAll(".food-checkbox:checked")
        .forEach(input => {

            const item = foodItems.find(food =>
                String(food.id) === String(input.value)
            );

            if (item) {
                total += Number(item.price);
            }
        });

    return total;
}


/* =========================================
   34. UPDATE BOOKING TOTAL
========================================= */

function updateTotal() {
    const ticketPrice = selectedShowtime
        ? Number(selectedShowtime.ticketPrice) *
          selectedSeats.length
        : 0;

    const foodPrice = calculateFoodTotal();

    const grandTotal = ticketPrice + foodPrice;

    document.getElementById("ticket-total").textContent =
        "Rs. " + formatPrice(ticketPrice);

    document.getElementById("food-total").textContent =
        "Rs. " + formatPrice(foodPrice);

    document.getElementById("grand-total").textContent =
        "Rs. " + formatPrice(grandTotal);

    if (selectedShowtime) {
        document.getElementById("booking-movie-price").textContent =
            "Ticket Price: Rs. " +
            formatPrice(selectedShowtime.ticketPrice);
    }
}


/* =========================================
   35. CONFIRM BOOKING
   SEND TO MYSQL PHP API
========================================= */

async function confirmBooking() {
    if (isBookingProcessing) return;

    refreshData();

    if (!selectedMovie) {
        alert("Please select a movie.");
        return;
    }

    const name = customerName.value.trim();
    const phone = customerPhone.value.trim();

    if (name.length < 2) {
        alert("Please enter your full name.");
        customerName.focus();
        return;
    }

    if (!/^[0-9+\-\s()]{10,18}$/.test(phone)) {
        alert("Please enter a valid phone number.");
        customerPhone.focus();
        return;
    }

    if (!selectedShowtime) {
        alert("Please select a valid showtime.");
        showTime.focus();
        return;
    }

    if (!selectedSeats.length) {
        alert("Please select at least one seat.");
        return;
    }

    const takenSeats = getTakenSeats();

    const unavailableSeat = selectedSeats.find(seat =>
        takenSeats.includes(seat)
    );

    if (unavailableSeat) {
        alert(
            `Seat ${unavailableSeat} is already booked. Please select another seat.`
        );

        selectedSeats = selectedSeats.filter(seat =>
            !takenSeats.includes(seat)
        );

        renderSeats();
        updateTotal();

        return;
    }

    const bookingPayload = {
        customerName: name,
        customerPhone: phone,
        movieId: selectedMovie.id,
        showtimeId: selectedShowtime.showtimeId,
        seats: [...selectedSeats],
        food: getSelectedFood()
    };

    isBookingProcessing = true;

    confirmButton.disabled = true;
    confirmButton.textContent = "Processing...";

    bookingMessage.textContent = "Saving your booking...";

    try {
        const result = await fetchJSON(API.booking, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(bookingPayload)
        });

        if (!result.success) {
            throw new Error(
                result.message || "Booking could not be completed."
            );
        }

        const bookingReference =
            result.bookingReference;

        const ticketTotal =
            Number(result.ticketTotal || 0);

        const foodTotal =
            Number(result.foodTotal || 0);

        const grandTotal =
            Number(result.grandTotal ?? result.total ??
                (ticketTotal + foodTotal));

        const booking = {
            bookingId: bookingReference,
            bookingReference: bookingReference,

            customerName: name,
            customerPhone: phone,

            movieId: selectedMovie.id,
            movieTitle: selectedMovie.name,

            showtimeId: selectedShowtime.showtimeId,

            branchId: selectedShowtime.branchId,
            branchName: selectedShowtime.branchName,

            hallId: selectedShowtime.hallId,
            hallName: selectedShowtime.hallName,

            date: selectedShowtime.date,
            time: selectedShowtime.time,

            seats: [...selectedSeats],
            food: getSelectedFood(),

            ticketTotal,
            foodTotal,
            total: grandTotal,

            status: "Confirmed",
            createdAt: new Date().toISOString()
        };

        const updatedBookings = getData(
            STORAGE_KEYS.bookings,
            []
        );

        updatedBookings.push(booking);

        const saved = saveData(
            STORAGE_KEYS.bookings,
            updatedBookings
        );

        bookingMessage.textContent =
            "Booking confirmed! Booking ID: " + bookingReference;

        if (saved) {
            renderBookingHistory();
        }

        alert(
            "BOOKING SUCCESSFUL!\n\n" +
            "Booking ID: " + bookingReference +
            "\nMovie: " + selectedMovie.name +
            "\nBranch: " + selectedShowtime.branchName +
            "\nHall: " + selectedShowtime.hallName +
            "\nDate: " + selectedShowtime.date +
            "\nTime: " + formatTime(selectedShowtime.time) +
            "\nSeats: " + selectedSeats.join(", ") +
            "\nTicket Total: Rs. " + formatPrice(ticketTotal) +
            "\nFood Total: Rs. " + formatPrice(foodTotal) +
            "\nGrand Total: Rs. " + formatPrice(grandTotal)
        );

        // Refresh schedule data after a successful booking.
        await loadShowtimes(selectedMovie.id);

        setTimeout(() => {
            closeBookingModal();
        }, 1200);

    } catch (error) {
        console.error("Booking error:", error);

        bookingMessage.textContent =
            error.message || "Unable to complete booking.";

        alert(
            error.message ||
            "Unable to complete booking. Please try again."
        );

        // Refresh the selected show's availability.
        if (selectedMovie) {
            await loadShowtimes(selectedMovie.id);
        }

    } finally {
        isBookingProcessing = false;

        confirmButton.disabled = false;
        confirmButton.textContent = "Confirm Booking";
    }
}


/* =========================================
   36. CONFIRM BOOKING BUTTON
========================================= */

if (confirmButton) {
    confirmButton.addEventListener(
        "click",
        confirmBooking
    );
}


/* =========================================
   37. CLOSE BOOKING MODAL
========================================= */

function closeBookingModal() {
    bookingModal.classList.remove("show");

    document.body.style.overflow = "";

    selectedMovie = null;
    selectedShowtime = null;
    selectedSeats = [];

    showtimes = [];
}


if (closeModalButton) {
    closeModalButton.addEventListener(
        "click",
        closeBookingModal
    );
}


if (bookingModal) {
    bookingModal.addEventListener("click", event => {

        if (event.target === bookingModal) {
            closeBookingModal();
        }
    });
}


document.addEventListener("keydown", event => {
    if (
        event.key === "Escape" &&
        bookingModal.classList.contains("show") &&
        !isBookingProcessing
    ) {
        closeBookingModal();
    }
});


/* =========================================
   38. LOCAL CUSTOMER BOOKING HISTORY
========================================= */

function renderBookingHistory() {
    if (!bookingHistory || !bookingSearch) return;

    refreshData();

    const query = bookingSearch.value.toLowerCase().trim();

    const filteredBookings = bookings.filter(booking => {

        const values = [
            booking.bookingId,
            booking.bookingReference,
            booking.customerName,
            booking.customerPhone,
            booking.movieTitle
        ];

        return values.some(value =>
            String(value || "").toLowerCase().includes(query)
        );
    });

    if (!filteredBookings.length) {
        bookingHistory.innerHTML =
            "<p>No local booking records found. Search only covers bookings made in this browser.</p>";

        return;
    }

    bookingHistory.innerHTML = filteredBookings.map(booking => `
        <div class="booking-card">

            <h3>${escapeHTML(booking.movieTitle)}</h3>

            <p>
                <strong>Booking ID:</strong>
                ${escapeHTML(booking.bookingReference || booking.bookingId)}
            </p>

            <p>
                <strong>Customer:</strong>
                ${escapeHTML(booking.customerName)}
            </p>

            <p>
                <strong>Phone:</strong>
                ${escapeHTML(booking.customerPhone)}
            </p>

            <p>
                <strong>Branch:</strong>
                ${escapeHTML(booking.branchName || "Not available")}
            </p>

            <p>
                <strong>Hall:</strong>
                ${escapeHTML(booking.hallName || "Not available")}
            </p>

            <p>
                <strong>Date:</strong>
                ${escapeHTML(booking.date)}
            </p>

            <p>
                <strong>Time:</strong>
                ${escapeHTML(formatTime(booking.time))}
            </p>

            <p>
                <strong>Seats:</strong>
                ${Array.isArray(booking.seats)
                    ? booking.seats.map(escapeHTML).join(", ")
                    : ""}
            </p>

            <p>
                <strong>Total:</strong>
                Rs. ${formatPrice(booking.total)}
            </p>

            <p>
                <strong>Status:</strong>
                ${escapeHTML(booking.status)}
            </p>

        </div>
    `).join("");
}


/* =========================================
   39. FIND BOOKINGS
========================================= */

const findBookingsButton =
    document.getElementById("find-bookings");

if (findBookingsButton) {
    findBookingsButton.addEventListener(
        "click",
        renderBookingHistory
    );
}

if (bookingSearch) {
    bookingSearch.addEventListener(
        "input",
        renderBookingHistory
    );
}


/* =========================================
   40. LISTEN FOR OTHER BROWSER TAB CHANGES
========================================= */

window.addEventListener("storage", event => {

    if (
        event.key === null ||
        event.key === STORAGE_KEYS.food ||
        event.key === STORAGE_KEYS.bookings
    ) {
        refreshData();

        renderFood();
        renderBookingHistory();

        if (bookingModal.classList.contains("show")) {
            renderBookingFood();
            renderSeats();
            updateTotal();
        }
    }
});


/* =========================================
   41. INITIALIZE WEBSITE
========================================= */

async function initializeWebsite() {
    refreshData();

    setupCategoryFilters();

    renderFood();
    renderBookingHistory();

    bookingDate.min = getLocalDate();

    await loadMoviesFromDatabase();
}


initializeWebsite();
