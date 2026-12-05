/* =========================================
   CINESPHERE
   Customer Website JavaScript
   Shared Storage with Admin Panel
========================================= */
/* =========================================
   1. DEFAULT MOVIES
========================================= */
const defaultMovies = [
    {id:"m1", name:"Avengers: Endgame", category:"Action & Adventure", price:1400, image:"Avengers_Endgame_poster.jpg", status:"Now Showing"},
    {id:"m2", name:"Avengers: Infinity War", category:"Action & Adventure", price:1400, image:"Avengers_INFINETE WAR_poster.jpg", status:"Now Showing"},
    {id:"m3", name:"Fast X", category:"Action & Adventure", price:1400, image:"fast X.webp", status:"Now Showing"},
    {id:"m4", name:"Fast & Furious", category:"Action & Adventure", price:1400, image:"FAST AND FURIOUS.jpg", status:"Now Showing"},
    {id:"m5", name:"PK", category:"Comedy", price:900, image:"PK.jpeg", status:"Now Showing"},
    {id:"m6", name:"3 Idiots", category:"Comedy", price:900, image:"3 idiots.webp", status:"Now Showing"},
    {id:"m7", name:"Baby's Day Out", category:"Comedy", price:900, image:"babysdaysout.jpeg", status:"Now Showing"},
    {id:"m8", name:"Hera Pheri", category:"Comedy", price:900, image:"hera pheri.webp", status:"Now Showing"},
    {id:"m9", name:"The Lion King", category:"Animation & Family", price:1000, image:"the lion king.webp", status:"Now Showing"},
    {id:"m10", name:"Coco", category:"Animation & Family", price:1000, image:"coco.webp", status:"Now Showing"},
    {id:"m11", name:"Zootopia", category:"Animation & Family", price:1000, image:"zootopia.webp", status:"Now Showing"},
    {id:"m12", name:"Tangled", category:"Animation & Family", price:1000, image:"tangled.webp", status:"Now Showing"},
    {id:"m13", name:"Haq", category:"Drama & Romance", price:1200, image:"haq.jpg", status:"Now Showing"},
    {id:"m14", name:"Be With You", category:"Drama & Romance", price:1200, image:"be with you.jpg", status:"Now Showing"},
    {id:"m15", name:"Jab We Met", category:"Drama & Romance", price:1200, image:"jab we met.jpg", status:"Now Showing"},
    {id:"m16", name:"20th Century Girl", category:"Drama & Romance", price:1200, image:"20th century girl.webp", status:"Now Showing"},
    {id:"m17", name:"Mirzapur", category:"Thriller, Crime & Mystery", price:1100, image:"mirzapur.jpg", status:"Now Showing"},
    {id:"m18", name:"Drishyam", category:"Thriller, Crime & Mystery", price:1100, image:"drishyam.webp", status:"Now Showing"},
    {id:"m19", name:"Train to Busan", category:"Thriller, Crime & Mystery", price:1100, image:"train to busan.webp", status:"Now Showing"},
    {id:"m20", name:"The Colony", category:"Thriller, Crime & Mystery", price:1100, image:"the colony.avif", status:"Now Showing"},
    {id:"m21", name:"Avengers: Doomsday", category:"Action & Adventure", price:1400, image:"doomsday.webp", status:"Upcoming"}
];


/* =========================================
   2. DEFAULT FOOD ITEMS
========================================= */

const defaultFood = [
    {id:"f1", name:"Salty Popcorn", price:300},
    {id:"f2", name:"Caramel Popcorn", price:300},
    {id:"f3", name:"Salty Caramel Popcorn", price:300},
    {id:"f4", name:"Coke", price:100},
    {id:"f5", name:"Sprite", price:100},
    {id:"f6", name:"Dew", price:100},
    {id:"f7", name:"Water", price:70}
];


/* =========================================
   3. CINEMA BRANCHES AND HALLS
========================================= */

const cinemaBranches = [
    {
        id:"1",
        name:"Branch 1",
        halls:[
            {id:"1-1", name:"Hall 1"},
            {id:"1-2", name:"Hall 2"},
            {id:"1-3", name:"Hall 3"}
        ]
    },
    {
        id:"2",
        name:"Branch 2",
        halls:[
            {id:"2-1", name:"Hall 1"},
            {id:"2-2", name:"Hall 2"},
            {id:"2-3", name:"Hall 3"}
        ]
    },
    {
        id:"3",
        name:"Branch 3",
        halls:[
            {id:"3-1", name:"Hall 1"},
            {id:"3-2", name:"Hall 2"},
            {id:"3-3", name:"Hall 3"}
        ]
    }
];


/* =========================================
   4. LOCAL STORAGE
========================================= */

const STORAGE_KEYS = {
    movies:"cine_movies",
    food:"cine_food",
    bookings:"cine_bookings"
};

function getData(key, fallback) {
    try {
        const storedData = localStorage.getItem(key);

        if (storedData === null) {
            return fallback;
        }

        const parsedData = JSON.parse(storedData);

        return Array.isArray(parsedData) ? parsedData : fallback;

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
        alert("Unable to save data. Please check browser storage.");
        return false;
    }
}


/* Initialize default data only when storage is empty */

if (localStorage.getItem(STORAGE_KEYS.movies) === null) {
    saveData(STORAGE_KEYS.movies, defaultMovies);
}

if (localStorage.getItem(STORAGE_KEYS.food) === null) {
    saveData(STORAGE_KEYS.food, defaultFood);
}

if (localStorage.getItem(STORAGE_KEYS.bookings) === null) {
    saveData(STORAGE_KEYS.bookings, []);
}


/* =========================================
   5. GLOBAL VARIABLES
========================================= */

let movies = [];
let foodItems = [];
let bookings = [];

let selectedMovie = null;
let selectedSeats = [];

let activeCategory = "All";


/* =========================================
   6. HTML ELEMENTS
========================================= */

const movieContainer = document.getElementById("movie-container");
const upcomingContainer = document.getElementById("upcoming-container");
const foodContainer = document.getElementById("food-container");

const bookingModal = document.getElementById("booking-modal");
const closeModalButton = document.getElementById("close-modal");

const branchSelect = document.getElementById("branch-select");
const hallSelect = document.getElementById("hall-select");

const seatContainer = document.getElementById("seat-container");
const bookingFood = document.getElementById("booking-food");

const customerName = document.getElementById("customer-name");
const customerPhone = document.getElementById("customer-phone");
const bookingDate = document.getElementById("booking-date");
const showTime = document.getElementById("show-time");

const bookingMessage = document.getElementById("booking-message");


/* =========================================
   7. HELPER FUNCTIONS
========================================= */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#039;"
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
    movies = getData(STORAGE_KEYS.movies, defaultMovies);
    foodItems = getData(STORAGE_KEYS.food, defaultFood);
    bookings = getData(STORAGE_KEYS.bookings, []);
}


/* =========================================
   8. DISPLAY MOVIES
========================================= */

function renderMovies() {
    refreshData();

    const searchInput = document.getElementById("movie-search");
    const searchText = searchInput.value.toLowerCase().trim();

    const availableMovies = movies.filter(movie => {
        const matchesCategory =
            activeCategory === "All" ||
            movie.category === activeCategory;

        const matchesSearch =
            movie.name.toLowerCase().includes(searchText);

        return movie.status === "Now Showing" &&
               matchesCategory &&
               matchesSearch;
    });

    if (!availableMovies.length) {
        movieContainer.innerHTML =
            "<p>No movies found.</p>";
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
                    class="gold-button"
                    onclick="openBooking('${escapeHTML(movie.id)}')"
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
    refreshData();

    const upcomingMovies = movies.filter(
        movie => movie.status === "Upcoming"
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

                <span class="upcoming-badge">
                    Coming Soon
                </span>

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
   10. CATEGORY FILTER
========================================= */

function setupCategoryFilters() {
    const categoryButtons = document.querySelectorAll(".category-btn");

    categoryButtons.forEach(button => {

        button.addEventListener("click", function() {

            categoryButtons.forEach(item => {
                item.classList.remove("active");
            });

            this.classList.add("active");

            activeCategory = this.dataset.category || "All";

            renderMovies();
        });

    });
}


/* =========================================
   11. MOVIE SEARCH
========================================= */

document.getElementById("movie-search")
    .addEventListener("input", renderMovies);


/* =========================================
   12. DISPLAY FOOD ITEMS
========================================= */

function renderFood() {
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
   13. OPEN BOOKING MODAL
========================================= */

function openBooking(movieId) {

    refreshData();

    selectedMovie = movies.find(
        movie => movie.id === movieId
    );

    if (!selectedMovie) {
        alert("Movie not found. Please refresh the website.");
        return;
    }

    if (selectedMovie.status !== "Now Showing") {
        alert("This movie is not available for booking yet.");
        return;
    }

    selectedSeats = [];

    document.getElementById("booking-movie-title").textContent =
        selectedMovie.name;

    document.getElementById("booking-movie-price").textContent =
        "Ticket Price: Rs. " + formatPrice(selectedMovie.price);

    customerName.value = "";
    customerPhone.value = "";

    bookingDate.value = "";
    bookingDate.min = getLocalDate();

    showTime.value = "";

    branchSelect.value = "";
    hallSelect.innerHTML =
        '<option value="">Select Hall</option>';
    hallSelect.disabled = true;

    bookingMessage.textContent = "";

    renderSeats();
    renderBookingFood();
    updateTotal();

    bookingModal.classList.add("show");

    document.body.style.overflow = "hidden";
}


/* Make function available to movie card buttons */

window.openBooking = openBooking;


/* =========================================
   14. LOAD HALLS AFTER BRANCH SELECTION
========================================= */

function loadBranchHalls() {

    const selectedBranch = cinemaBranches.find(
        branch => branch.id === branchSelect.value
    );

    hallSelect.innerHTML =
        '<option value="">Select Hall</option>';

    if (!selectedBranch) {
        hallSelect.disabled = true;
        renderSeats();
        return;
    }

    selectedBranch.halls.forEach(hall => {

        const option = document.createElement("option");

        option.value = hall.id;
        option.textContent = hall.name;

        hallSelect.appendChild(option);

    });

    hallSelect.disabled = false;

    selectedSeats = [];

    renderSeats();
    updateTotal();
}


/* =========================================
   15. SELECTED BRANCH AND HALL
========================================= */

function getSelectedBranchAndHall() {

    const branch = cinemaBranches.find(
        item => item.id === branchSelect.value
    );

    if (!branch) {
        return null;
    }

    const hall = branch.halls.find(
        item => item.id === hallSelect.value
    );

    if (!hall) {
        return null;
    }

    return {
        branchId:branch.id,
        branchName:branch.name,
        hallId:hall.id,
        hallName:hall.name
    };
}


/* =========================================
   16. CHECK ALREADY BOOKED SEATS
========================================= */

function getTakenSeats() {

    refreshData();

    const selection = getSelectedBranchAndHall();

    if (
        !selection ||
        !bookingDate.value ||
        !showTime.value
    ) {
        return [];
    }

    const takenSeats = [];

    bookings.forEach(booking => {

        const sameShow =
            booking.status === "Confirmed" &&
            booking.branchId === selection.branchId &&
            booking.hallId === selection.hallId &&
            booking.date === bookingDate.value &&
            booking.time === showTime.value;

        if (sameShow && Array.isArray(booking.seats)) {
            takenSeats.push(...booking.seats);
        }

    });

    return takenSeats;
}


/* =========================================
   17. DISPLAY SEATS
========================================= */

function renderSeats() {

    if (!seatContainer) return;

    const rows = ["A", "B", "C", "D"];
    const seatsPerRow = 8;

    const takenSeats = getTakenSeats();

    seatContainer.innerHTML = "";

    rows.forEach(row => {

        for (let number = 1; number <= seatsPerRow; number++) {

            const seatName = row + number;

            const seatButton = document.createElement("button");

            seatButton.type = "button";
            seatButton.className = "seat";
            seatButton.textContent = seatName;
            seatButton.dataset.seat = seatName;

            if (takenSeats.includes(seatName)) {

                seatButton.classList.add("booked");
                seatButton.disabled = true;

            } else if (selectedSeats.includes(seatName)) {

                seatButton.classList.add("selected");

            }

            seatButton.addEventListener("click", function() {
                toggleSeat(seatName);
            });

            seatContainer.appendChild(seatButton);

        }

    });
}


/* =========================================
   18. SELECT OR DESELECT SEAT
========================================= */

function toggleSeat(seatName) {

    if (!getSelectedBranchAndHall()) {
        alert("Please select your branch and hall first.");
        return;
    }

    if (!bookingDate.value || !showTime.value) {
        alert("Please select booking date and show time first.");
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
   19. DISPLAY FOOD IN BOOKING MODAL
========================================= */

function renderBookingFood() {

    refreshData();

    bookingFood.innerHTML = foodItems.map(item => `
        <label>
            <input
                type="checkbox"
                class="food-checkbox"
                value="${escapeHTML(item.id)}"
                data-price="${Number(item.price)}"
            >

            <span>
                ${escapeHTML(item.name)}
                - Rs. ${formatPrice(item.price)}
            </span>
        </label>
    `).join("");

    document.querySelectorAll(".food-checkbox").forEach(input => {

        input.addEventListener("change", updateTotal);

    });
}


/* =========================================
   20. CALCULATE FOOD TOTAL
========================================= */

function calculateFoodTotal() {

    let total = 0;

    const selectedFood = document.querySelectorAll(
        ".food-checkbox:checked"
    );

    selectedFood.forEach(input => {
        total += Number(input.dataset.price || 0);
    });

    return total;
}


/* =========================================
   21. UPDATE BOOKING TOTAL
========================================= */

function updateTotal() {

    const ticketPrice = selectedMovie
        ? Number(selectedMovie.price) * selectedSeats.length
        : 0;

    const foodPrice = calculateFoodTotal();

    const grandTotal = ticketPrice + foodPrice;

    document.getElementById("ticket-total").textContent =
        "Rs. " + formatPrice(ticketPrice);

    document.getElementById("food-total").textContent =
        "Rs. " + formatPrice(foodPrice);

    document.getElementById("grand-total").textContent =
        "Rs. " + formatPrice(grandTotal);
}


/* =========================================
   22. GENERATE BOOKING ID
========================================= */

function generateBookingId() {

    return "CS-" +
        Date.now().toString().slice(-8);
}


/* =========================================
   23. CONFIRM BOOKING
========================================= */

function confirmBooking() {

    refreshData();

    if (!selectedMovie) {
        alert("Please select a movie.");
        return;
    }

    const name = customerName.value.trim();
    const phone = customerPhone.value.trim();

    const date = bookingDate.value;
    const time = showTime.value;

    const selection = getSelectedBranchAndHall();

    if (!name) {
        alert("Please enter your full name.");
        customerName.focus();
        return;
    }

    if (!/^[0-9+\-\s()]{10,18}$/.test(phone)) {
        alert("Please enter a valid phone number.");
        customerPhone.focus();
        return;
    }

    if (!selection) {
        alert("Please select your cinema branch and hall.");
        branchSelect.focus();
        return;
    }

    if (!date || date < getLocalDate()) {
        alert("Please select a valid booking date.");
        bookingDate.focus();
        return;
    }

    if (!time) {
        alert("Please select a show time.");
        showTime.focus();
        return;
    }

    if (selectedSeats.length === 0) {
        alert("Please select at least one seat.");
        seatContainer.scrollIntoView({
            behavior:"smooth",
            block:"center"
        });
        return;
    }

    /* Check seats again before saving */

    const takenSeats = getTakenSeats();

    const unavailableSeat = selectedSeats.find(
        seat => takenSeats.includes(seat)
    );

    if (unavailableSeat) {
        alert(
            "Seat " + unavailableSeat +
            " has already been booked. Please select another seat."
        );

        selectedSeats = selectedSeats.filter(
            seat => !takenSeats.includes(seat)
        );

        renderSeats();
        updateTotal();

        return;
    }


    /* Selected food */

    const selectedFood = [];

    document.querySelectorAll(".food-checkbox:checked")
        .forEach(input => {

            const item = foodItems.find(
                food => food.id === input.value
            );

            if (item) {
                selectedFood.push({
                    id:item.id,
                    name:item.name,
                    price:Number(item.price)
                });
            }

        });


    /* Calculate bill */

    const ticketTotal =
        Number(selectedMovie.price) * selectedSeats.length;

    const foodTotal = selectedFood.reduce(
        (sum, item) => sum + item.price,
        0
    );

    const grandTotal = ticketTotal + foodTotal;


    /* Booking record */

    const booking = {

        bookingId:generateBookingId(),

        customerName:name,
        customerPhone:phone,

        movieId:selectedMovie.id,
        movieTitle:selectedMovie.name,

        branchId:selection.branchId,
        branchName:selection.branchName,

        hallId:selection.hallId,
        hallName:selection.hallName,

        date:date,
        time:time,

        seats:[...selectedSeats],

        food:selectedFood,

        ticketTotal:ticketTotal,
        foodTotal:foodTotal,
        total:grandTotal,

        status:"Confirmed",

        createdAt:new Date().toISOString()

    };


    /* Save booking */

    bookings = getData(STORAGE_KEYS.bookings, []);

    bookings.push(booking);

    const saved = saveData(STORAGE_KEYS.bookings, bookings);

    if (!saved) {
        return;
    }


    /* Confirmation message */

    bookingMessage.textContent =
        "Booking confirmed! Your Booking ID: " +
        booking.bookingId;

    alert(
        "Booking Successful!\n\n" +
        "Booking ID: " + booking.bookingId +
        "\nMovie: " + booking.movieTitle +
        "\nBranch: " + booking.branchName +
        "\nHall: " + booking.hallName +
        "\nSeats: " + booking.seats.join(", ") +
        "\nTotal: Rs. " + formatPrice(booking.total)
    );

    renderBookingHistory();

    setTimeout(() => {
        closeBookingModal();
    }, 1200);

}


/* =========================================
   24. CLOSE BOOKING MODAL
========================================= */

function closeBookingModal() {

    bookingModal.classList.remove("show");

    document.body.style.overflow = "";

    selectedMovie = null;
    selectedSeats = [];

}

closeModalButton.addEventListener(
    "click",
    closeBookingModal
);


/* Close modal when clicking outside */

bookingModal.addEventListener("click", function(event) {

    if (event.target === bookingModal) {
        closeBookingModal();
    }

});


/* =========================================
   25. BRANCH, HALL, DATE AND TIME EVENTS
========================================= */

branchSelect.addEventListener("change", function() {

    loadBranchHalls();

});

hallSelect.addEventListener("change", function() {

    selectedSeats = [];

    renderSeats();
    updateTotal();

});

bookingDate.addEventListener("change", function() {

    selectedSeats = [];

    renderSeats();
    updateTotal();

});

showTime.addEventListener("change", function() {

    selectedSeats = [];

    renderSeats();
    updateTotal();

});


/* =========================================
   26. CONFIRM BOOKING BUTTON
========================================= */

document.getElementById("confirm-booking")
    .addEventListener("click", confirmBooking);


/* =========================================
   27. CUSTOMER BOOKING HISTORY
========================================= */

function renderBookingHistory() {

    refreshData();

    const searchInput = document.getElementById("booking-search");

    const query = searchInput.value.toLowerCase().trim();

    const bookingHistory = document.getElementById("booking-history");

    const filteredBookings = bookings.filter(booking => {

        return [
            booking.bookingId,
            booking.customerName,
            booking.customerPhone,
            booking.movieTitle
        ].some(value =>
            String(value || "").toLowerCase().includes(query)
        );

    });

    if (!filteredBookings.length) {

        bookingHistory.innerHTML =
            "<p>No bookings found. Please check your search details.</p>";

        return;
    }

    bookingHistory.innerHTML = filteredBookings.map(booking => `

        <div class="booking-card">

            <h3>${escapeHTML(booking.movieTitle)}</h3>

            <p>
                <strong>Booking ID:</strong>
                ${escapeHTML(booking.bookingId)}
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
                ${escapeHTML(booking.time)}
            </p>

            <p>
                <strong>Seats:</strong>
                ${(Array.isArray(booking.seats) ? booking.seats : [])
                    .map(seat => escapeHTML(seat))
                    .join(", ")}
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
   28. FIND BOOKINGS BUTTON
========================================= */

document.getElementById("find-bookings")
    .addEventListener("click", renderBookingHistory);

document.getElementById("booking-search")
    .addEventListener("input", renderBookingHistory);


/* =========================================
   29. REFRESH WHEN ADMIN CHANGES DATA
========================================= */

window.addEventListener("storage", function(event) {

    if (
        event.key === null ||
        [
            STORAGE_KEYS.movies,
            STORAGE_KEYS.food,
            STORAGE_KEYS.bookings
        ].includes(event.key)
    ) {

        renderMovies();
        renderUpcomingMovies();
        renderFood();
        renderBookingHistory();

        if (bookingModal.classList.contains("show")) {

            if (selectedMovie) {

                const updatedMovie = getData(
                    STORAGE_KEYS.movies,
                    defaultMovies
                ).find(movie => movie.id === selectedMovie.id);

                if (updatedMovie) {
                    selectedMovie = updatedMovie;

                    document.getElementById("booking-movie-title").textContent =
                        selectedMovie.name;

                    document.getElementById("booking-movie-price").textContent =
                        "Ticket Price: Rs. " + formatPrice(selectedMovie.price);
                }
            }

            renderSeats();
            updateTotal();
        }

    }

});


/* =========================================
   30. INITIALIZE WEBSITE
========================================= */

function initializeWebsite() {

    refreshData();

    setupCategoryFilters();

    renderMovies();
    renderUpcomingMovies();
    renderFood();
    renderBookingHistory();

    bookingDate.min = getLocalDate();

}

initializeWebsite();
