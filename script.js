
// ============================================
// CINESPHERE - COMPLETE FRONTEND JAVASCRIPT
// Branches, Halls, Movies, Food & Bookings
// ============================================


// 1. DEFAULT MOVIES

const defaultMovies = [
    {id:"m1",name:"Avengers: Endgame",category:"Action & Adventure",price:1400,image:"Avengers_Endgame_poster.jpg",status:"Now Showing"},
    {id:"m2",name:"Avengers: Infinity War",category:"Action & Adventure",price:1400,image:"Avengers_INFINETE WAR_poster.jpg",status:"Now Showing"},
    {id:"m3",name:"Fast X",category:"Action & Adventure",price:1400,image:"fast X.webp",status:"Now Showing"},
    {id:"m4",name:"Fast & Furious",category:"Action & Adventure",price:1400,image:"FAST AND FURIOUS.jpg",status:"Now Showing"},

    {id:"m5",name:"PK",category:"Comedy",price:900,image:"PK.jpeg",status:"Now Showing"},
    {id:"m6",name:"3 Idiots",category:"Comedy",price:900,image:"3 idiots.webp",status:"Now Showing"},
    {id:"m7",name:"Baby's Day Out",category:"Comedy",price:900,image:"babysdaysout.jpeg",status:"Now Showing"},
    {id:"m8",name:"Hera Pheri",category:"Comedy",price:900,image:"hera pheri.webp",status:"Now Showing"},

    {id:"m9",name:"The Lion King",category:"Animation & Family",price:1000,image:"the lion king.webp",status:"Now Showing"},
    {id:"m10",name:"Coco",category:"Animation & Family",price:1000,image:"coco.webp",status:"Now Showing"},
    {id:"m11",name:"Zootopia",category:"Animation & Family",price:1000,image:"zootopia.webp",status:"Now Showing"},
    {id:"m12",name:"Tangled",category:"Animation & Family",price:1000,image:"tangled.webp",status:"Now Showing"},

    {id:"m13",name:"Haq",category:"Drama & Romance",price:1200,image:"haq.jpg",status:"Now Showing"},
    {id:"m14",name:"Be With You",category:"Drama & Romance",price:1200,image:"be with you.jpg",status:"Now Showing"},
    {id:"m15",name:"Jab We Met",category:"Drama & Romance",price:1200,image:"jab we met.jpg",status:"Now Showing"},
    {id:"m16",name:"20th Century Girl",category:"Drama & Romance",price:1200,image:"20th century girl.webp",status:"Now Showing"},

    {id:"m17",name:"Mirzapur",category:"Thriller, Crime & Mystery",price:1100,image:"mirzapur.jpg",status:"Now Showing"},
    {id:"m18",name:"Drishyam",category:"Thriller, Crime & Mystery",price:1100,image:"drishyam.webp",status:"Now Showing"},
    {id:"m19",name:"Train to Busan",category:"Thriller, Crime & Mystery",price:1100,image:"train to busan.webp",status:"Now Showing"},
    {id:"m20",name:"The Colony",category:"Thriller, Crime & Mystery",price:1100,image:"the colony.avif",status:"Now Showing"},

    {id:"m21",name:"Avengers: Doomsday",category:"Action & Adventure",price:1400,image:"doomsday.webp",status:"Upcoming"}
];


// 2. DEFAULT FOOD

const defaultFood = [
    {id:"f1",name:"Salty Popcorn",price:300},
    {id:"f2",name:"Caramel Popcorn",price:300},
    {id:"f3",name:"Salty Caramel Popcorn",price:300},
    {id:"f4",name:"Coke",price:100},
    {id:"f5",name:"Sprite",price:100},
    {id:"f6",name:"Dew",price:100},
    {id:"f7",name:"Water",price:70}
];


// 3. CINEMA BRANCHES AND HALLS

const cinemaBranches = [
    {
        id:"1",
        name:"Branch 1",
        halls:[
            {id:"1-1",name:"Hall 1"},
            {id:"1-2",name:"Hall 2"},
            {id:"1-3",name:"Hall 3"}
        ]
    },
    {
        id:"2",
        name:"Branch 2",
        halls:[
            {id:"2-1",name:"Hall 1"},
            {id:"2-2",name:"Hall 2"},
            {id:"2-3",name:"Hall 3"}
        ]
    },
    {
        id:"3",
        name:"Branch 3",
        halls:[
            {id:"3-1",name:"Hall 1"},
            {id:"3-2",name:"Hall 2"},
            {id:"3-3",name:"Hall 3"}
        ]
    }
];


// 4. LOCAL STORAGE FUNCTIONS

function getData(key,fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch(error) {
        console.error("Storage reading error:",error);
        return fallback;
    }
}

function saveData(key,data) {
    try {
        localStorage.setItem(key,JSON.stringify(data));
    } catch(error) {
        console.error("Storage saving error:",error);
        alert("Unable to save data in this browser.");
    }
}


// Initialize storage

if (localStorage.getItem("cine_movies") === null) {
    saveData("cine_movies",defaultMovies);
}

if (localStorage.getItem("cine_food") === null) {
    saveData("cine_food",defaultFood);
}

if (localStorage.getItem("cine_bookings") === null) {
    saveData("cine_bookings",[]);
}


// 5. GLOBAL VARIABLES

let movies = getData("cine_movies",defaultMovies);
let foodItems = getData("cine_food",defaultFood);
let bookings = getData("cine_bookings",[]);

let selectedCategory = "All";
let selectedMovie = null;
let selectedSeats = [];


// 6. HTML ELEMENTS

const movieContainer = document.getElementById("movie-container");
const upcomingContainer = document.getElementById("upcoming-container");
const foodContainer = document.getElementById("food-container");
const modal = document.getElementById("booking-modal");


// 7. HELPER FUNCTIONS

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g,char => ({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#039;"
    })[char]);
}

function getLocalDate() {
    const today = new Date();

    return new Date(
        today.getTime()-today.getTimezoneOffset()*60000
    ).toISOString().slice(0,10);
}


// ============================================
// 8. MOVIE DISPLAY
// ============================================

function renderMovies() {

    movies = getData("cine_movies",defaultMovies);

    const searchInput = document.getElementById("movie-search");
    const search = searchInput ? searchInput.value.toLowerCase() : "";

    const showing = movies.filter(movie =>
        movie.status === "Now Showing"
    );

    const filtered = showing.filter(movie => {

        const categoryMatch =
            selectedCategory === "All" ||
            movie.category === selectedCategory;

        const searchMatch =
            movie.name.toLowerCase().includes(search);

        return categoryMatch && searchMatch;
    });

    movieContainer.innerHTML = filtered.length
        ? filtered.map(movie => `
            <div class="movie-card">

                <img src="${escapeHTML(movie.image)}"
                     alt="${escapeHTML(movie.name)}"
                     onerror="this.src='https://placehold.co/400x600/1C1735/D4AF37?text=Movie+Poster'">

                <div class="movie-info">

                    <h3>${escapeHTML(movie.name)}</h3>

                    <p>${escapeHTML(movie.category)}</p>

                    <p class="movie-price">
                        Rs. ${Number(movie.price)}
                    </p>

                    <button class="gold-button"
                        onclick="openBooking('${escapeHTML(movie.id)}')">
                        Book Now
                    </button>

                </div>
            </div>
        `).join("")
        : "<p>No movies found.</p>";


    // Upcoming Movies

    const upcoming = movies.filter(movie =>
        movie.status === "Upcoming"
    );

    upcomingContainer.innerHTML = upcoming.length
        ? upcoming.map(movie => `
            <div class="movie-card">

                <img src="${escapeHTML(movie.image)}"
                     alt="${escapeHTML(movie.name)}"
                     onerror="this.src='https://placehold.co/400x600/1C1735/D4AF37?text=Coming+Soon'">

                <div class="movie-info">

                    <h3>${escapeHTML(movie.name)}</h3>

                    <p>${escapeHTML(movie.category)}</p>

                    <p class="movie-price">Coming Soon</p>

                </div>
            </div>
        `).join("")
        : "<p>No upcoming movies currently.</p>";
}


// ============================================
// 9. FOOD DISPLAY
// ============================================

function renderFood() {

    foodItems = getData("cine_food",defaultFood);

    const icons = ["🍿","🍿","🍿","🥤","🥤","🥤","💧"];

    foodContainer.innerHTML = foodItems.map((item,index) => `

        <div class="food-card">

            <div class="food-icon">
                ${icons[index] || "🍽️"}
            </div>

            <div class="food-info">

                <h3>${escapeHTML(item.name)}</h3>

                <p class="movie-price">
                    Rs. ${Number(item.price)}
                </p>

            </div>
        </div>

    `).join("");
}


// ============================================
// 10. BRANCH AND HALL SELECTION
// ============================================

function loadBranchHalls() {

    const branchSelect = document.getElementById("branch-select");
    const hallSelect = document.getElementById("hall-select");

    const branch = cinemaBranches.find(item =>
        item.id === branchSelect.value
    );

    hallSelect.innerHTML = "";

    if (!branch) {

        hallSelect.innerHTML =
            '<option value="">Select a Branch First</option>';

        hallSelect.disabled = true;

        return;
    }

    hallSelect.innerHTML =
        '<option value="">Choose a Hall</option>' +

        branch.halls.map(hall => `
            <option value="${hall.id}">
                ${escapeHTML(hall.name)}
            </option>
        `).join("");

    hallSelect.disabled = false;
}


function getSelectedBranchAndHall() {

    const branchId =
        document.getElementById("branch-select").value;

    const hallId =
        document.getElementById("hall-select").value;

    const branch = cinemaBranches.find(item =>
        item.id === branchId
    );

    const hall = branch?.halls.find(item =>
        item.id === hallId
    );

    return {branch,hall};
}


// ============================================
// 11. OPEN BOOKING MODAL
// ============================================

function openBooking(movieId) {

    movies = getData("cine_movies",defaultMovies);

    selectedMovie = movies.find(movie =>
        movie.id === movieId
    );

    if (!selectedMovie) return;

    if (selectedMovie.status === "Upcoming") {
        alert("This movie is coming soon!");
        return;
    }

    selectedSeats = [];

    document.getElementById("booking-movie-title").textContent =
        selectedMovie.name;

    document.getElementById("booking-movie-price").textContent =
        "Ticket Price: Rs. " + selectedMovie.price;


    // Date

    const dateInput = document.getElementById("booking-date");

    dateInput.min = getLocalDate();
    dateInput.value = getLocalDate();


    // Customer information

    document.getElementById("customer-name").value = "";
    document.getElementById("customer-phone").value = "";

    document.getElementById("booking-message").textContent = "";


    // Reset branch

    document.getElementById("branch-select").value = "";

    document.getElementById("hall-select").innerHTML =
        '<option value="">Select a Branch First</option>';

    document.getElementById("hall-select").disabled = true;


    // Reset showtime

    document.getElementById("show-time").selectedIndex = 0;


    // Refresh booking details

    renderSeats();
    renderBookingFood();
    updateTotal();

    modal.classList.add("show");
}


// ============================================
// 12. GET ALREADY BOOKED SEATS
// ============================================

function getTakenSeats() {

    const date = document.getElementById("booking-date").value;

    const time = document.getElementById("show-time").value;

    const {branch,hall} = getSelectedBranchAndHall();

    if (!branch || !hall) {
        return [];
    }

    bookings = getData("cine_bookings",[]);

    return bookings
        .filter(booking =>

            booking.date === date &&

            booking.time === time &&

            booking.branchId === branch.id &&

            booking.hallId === hall.id &&

            booking.status === "Confirmed"

        )
        .flatMap(booking => booking.seats || []);
}


// ============================================
// 13. SEAT DISPLAY
// ============================================

function renderSeats() {

    const container = document.getElementById("seat-container");

    if (!container) return;

    const {branch,hall} = getSelectedBranchAndHall();

    const takenSeats = getTakenSeats();

    const seatNames = [];

    for (let row=1;row<=5;row++) {

        for (let col=1;col<=6;col++) {

            seatNames.push("R"+row+"S"+col);

        }
    }

    container.innerHTML = seatNames.map(seat => {

        const booked = takenSeats.includes(seat);

        const selected = selectedSeats.includes(seat);

        const unavailable = !branch || !hall;

        return `
            <button type="button"

                class="seat
                ${booked ? "booked" : ""}
                ${selected ? "selected" : ""}"

                ${booked || unavailable ? "disabled" : ""}

                onclick="toggleSeat('${seat}')">

                ${seat}

            </button>
        `;

    }).join("");
}


// ============================================
// 14. SELECT AND DESELECT SEATS
// ============================================

function toggleSeat(seat) {

    const {branch,hall} = getSelectedBranchAndHall();

    if (!branch || !hall) {

        alert("Please select a branch and hall first.");

        return;
    }

    if (getTakenSeats().includes(seat)) {
        return;
    }

    if (selectedSeats.includes(seat)) {

        selectedSeats = selectedSeats.filter(item =>
            item !== seat
        );

    } else {

        selectedSeats.push(seat);

    }

    renderSeats();
    updateTotal();
}


// ============================================
// 15. FOOD IN BOOKING MODAL
// ============================================

function renderBookingFood() {

    foodItems = getData("cine_food",defaultFood);

    document.getElementById("booking-food").innerHTML =

        foodItems.map(item => `

            <div class="booking-food-row">

                <span>
                    ${escapeHTML(item.name)}
                    — Rs. ${Number(item.price)}
                </span>

                <input type="number"

                    min="0"
                    max="20"
                    value="0"

                    class="food-quantity"

                    data-id="${escapeHTML(item.id)}">

            </div>

        `).join("");


    document.querySelectorAll(".food-quantity").forEach(input => {

        input.addEventListener("input",updateTotal);

    });
}


// ============================================
// 16. CALCULATE FOOD TOTAL
// ============================================

function calculateFoodTotal() {

    let total = 0;

    document.querySelectorAll(".food-quantity").forEach(input => {

        const item = foodItems.find(food =>
            food.id === input.dataset.id
        );

        const quantity = Math.max(
            0,
            Math.min(20,Number(input.value) || 0)
        );

        if (item) {

            total += Number(item.price)*quantity;

        }

    });

    return total;
}


// ============================================
// 17. TOTAL BILL CALCULATION
// ============================================

function updateTotal() {

    const ticketTotal = selectedMovie

        ? selectedSeats.length * Number(selectedMovie.price)

        : 0;

    const foodTotal = calculateFoodTotal();

    document.getElementById("ticket-total").textContent =
        ticketTotal;

    document.getElementById("food-total").textContent =
        foodTotal;

    document.getElementById("grand-total").textContent =
        ticketTotal + foodTotal;
}


// ============================================
// 18. CONFIRM BOOKING
// ============================================

function confirmBooking() {

    if (!selectedMovie) {
        return;
    }

    const name =
        document.getElementById("customer-name").value.trim();

    const phone =
        document.getElementById("customer-phone").value.trim();

    const date =
        document.getElementById("booking-date").value;

    const time =
        document.getElementById("show-time").value;

    const message =
        document.getElementById("booking-message");

    const {branch,hall} = getSelectedBranchAndHall();


    // Customer validation

    if (!name || !phone || !date) {

        message.textContent =
            "Please complete all customer details.";

        return;
    }


    // Branch and hall validation

    if (!branch || !hall) {

        message.textContent =
            "Please select a branch and cinema hall.";

        return;
    }


    // Phone validation

    if (!/^[0-9+\-\s]{7,15}$/.test(phone)) {

        message.textContent =
            "Please enter a valid phone number.";

        return;
    }


    // Seat validation

    if (selectedSeats.length === 0) {

        message.textContent =
            "Please select at least one seat.";

        return;
    }


    // Date validation

    if (date < getLocalDate()) {

        message.textContent =
            "Please select today or a future date.";

        return;
    }


    // Refresh bookings

    bookings = getData("cine_bookings",[]);


    // Check seat conflict

    const conflict = bookings.some(booking =>

        booking.date === date &&

        booking.time === time &&

        booking.branchId === branch.id &&

        booking.hallId === hall.id &&

        booking.status === "Confirmed" &&

        (booking.seats || []).some(seat =>
            selectedSeats.includes(seat)
        )

    );


    if (conflict) {

        message.textContent =
            "One or more seats have just been booked. Please select again.";

        selectedSeats = [];

        renderSeats();
        updateTotal();

        return;
    }


    // Collect food orders

    const orderedFood = [];

    document.querySelectorAll(".food-quantity").forEach(input => {

        const quantity = Math.max(
            0,
            Math.min(20,Number(input.value) || 0)
        );

        const item = foodItems.find(food =>
            food.id === input.dataset.id
        );

        if (item && quantity > 0) {

            orderedFood.push({

                name:item.name,

                price:Number(item.price),

                quantity:quantity

            });

        }

    });


    // Calculate bill

    const ticketTotal =
        selectedSeats.length * Number(selectedMovie.price);

    const foodTotal = calculateFoodTotal();


    // Create booking record

    const booking = {

        bookingId:"CS"+Date.now().toString().slice(-8),

        movieId:selectedMovie.id,

        movieTitle:selectedMovie.name,

        customerName:name,

        customerPhone:phone,

        branchId:branch.id,

        branchName:branch.name,

        hallId:hall.id,

        hallName:hall.name,

        date:date,

        time:time,

        seats:[...selectedSeats],

        food:orderedFood,

        ticketTotal:ticketTotal,

        foodTotal:foodTotal,

        total:ticketTotal+foodTotal,

        status:"Confirmed",

        createdAt:new Date().toLocaleString()

    };


    // Save booking

    bookings.push(booking);

    saveData("cine_bookings",bookings);


    // Success message

    alert(
        "Booking successful!\n" +

        "Booking ID: " + booking.bookingId +

        "\nMovie: " + selectedMovie.name +

        "\nBranch: " + branch.name +

        "\nHall: " + hall.name +

        "\nSeats: " + selectedSeats.join(", ") +

        "\nTotal: Rs. " + booking.total
    );


    // Close modal

    modal.classList.remove("show");

    selectedSeats = [];

}


// ============================================
// 19. BOOKING HISTORY
// ============================================

function findBookings() {

    const phone =
        document.getElementById("booking-search").value.trim();

    const history =
        document.getElementById("booking-history");

    if (!phone) {

        history.innerHTML =
            "<p>Please enter your phone number.</p>";

        return;
    }

    bookings = getData("cine_bookings",[]);

    const results = bookings.filter(booking =>
        booking.customerPhone === phone
    );


    if (!results.length) {

        history.innerHTML =
            "<p>No bookings found for this phone number.</p>";

        return;
    }


    history.innerHTML = results.map(booking => `

        <div class="booking-item">

            <h3>${escapeHTML(booking.movieTitle)}</h3>

            <p>
                Booking ID:
                ${escapeHTML(booking.bookingId)}
            </p>

            <p>
                Branch:
                ${escapeHTML(booking.branchName || "Not recorded")}
            </p>

            <p>
                Hall:
                ${escapeHTML(booking.hallName || "Not recorded")}
            </p>

            <p>
                Date: ${escapeHTML(booking.date)}
                |
                Time: ${escapeHTML(booking.time)}
            </p>

            <p>
                Seats:
                ${(booking.seats || []).map(escapeHTML).join(", ")}
            </p>

            <p>
                Total: Rs. ${Number(booking.total)}
            </p>

            <p>
                Status: ${escapeHTML(booking.status)}
            </p>

        </div>

    `).join("");
}


// ============================================
// 20. CATEGORY BUTTONS
// ============================================

document.getElementById("category-buttons")
    .addEventListener("click",event => {

        const button = event.target.closest(".category-btn");

        if (!button) return;

        document.querySelectorAll(".category-btn").forEach(item =>
            item.classList.remove("active")
        );

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        renderMovies();

    });


// ============================================
// 21. MOVIE SEARCH
// ============================================

document.getElementById("movie-search")
    .addEventListener("input",renderMovies);


// ============================================
// 22. CLOSE BOOKING MODAL
// ============================================

document.getElementById("close-modal")
    .addEventListener("click",() => {

        modal.classList.remove("show");

    });


modal.addEventListener("click",event => {

    if (event.target === modal) {

        modal.classList.remove("show");

    }

});


// ============================================
// 23. DATE CHANGE
// ============================================

document.getElementById("booking-date")
    .addEventListener("change",() => {

        selectedSeats = [];

        renderSeats();

        updateTotal();

    });


// ============================================
// 24. SHOWTIME CHANGE
// ============================================

document.getElementById("show-time")
    .addEventListener("change",() => {

        selectedSeats = [];

        renderSeats();

        updateTotal();

    });


// ============================================
// 25. BRANCH CHANGE
// ============================================

document.getElementById("branch-select")
    .addEventListener("change",() => {

        loadBranchHalls();

        selectedSeats = [];

        renderSeats();

        updateTotal();

    });


// ============================================
// 26. HALL CHANGE
// ============================================

document.getElementById("hall-select")
    .addEventListener("change",() => {

        selectedSeats = [];

        renderSeats();

        updateTotal();

    });


// ============================================
// 27. CONFIRM BOOKING BUTTON
// ============================================

document.getElementById("confirm-booking")
    .addEventListener("click",confirmBooking);


// ============================================
// 28. BOOKING HISTORY BUTTON
// ============================================

// Supports common button IDs.
// If your HTML uses inline onclick="findBookings()",
// that will also continue to work.

const historyButton =
    document.getElementById("find-bookings") ||
    document.getElementById("search-bookings") ||
    document.getElementById("booking-search-btn");

if (historyButton) {

    historyButton.addEventListener("click",findBookings);

}


// Allow Enter key in booking search

const bookingSearchInput =
    document.getElementById("booking-search");

if (bookingSearchInput) {

    bookingSearchInput.addEventListener("keydown",event => {

        if (event.key === "Enter") {

            findBookings();

        }

    });

}


// ============================================
// 29. INITIAL PAGE RENDER
// ============================================

renderMovies();

renderFood();

