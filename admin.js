
/* =========================================
   CINESPHERE ADMIN PANEL
   Shared Storage with Customer Website
========================================= */

const initialMovies = [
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

const initialFood = [
    {id:"f1",name:"Salty Popcorn",price:300},
    {id:"f2",name:"Caramel Popcorn",price:300},
    {id:"f3",name:"Salty Caramel Popcorn",price:300},
    {id:"f4",name:"Coke",price:100},
    {id:"f5",name:"Sprite",price:100},
    {id:"f6",name:"Dew",price:100},
    {id:"f7",name:"Water",price:70}
];

/* STORAGE */

function getData(key, fallback) {
    try {
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : fallback;
    } catch (error) {
        console.error("Storage error:", error);
        return fallback;
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

if (localStorage.getItem("cine_movies") === null) {
    saveData("cine_movies", initialMovies);
}

if (localStorage.getItem("cine_food") === null) {
    saveData("cine_food", initialFood);
}

if (localStorage.getItem("cine_bookings") === null) {
    saveData("cine_bookings", []);
}

/* ELEMENTS */

const movieForm = document.getElementById("movie-form");
const movieTable = document.getElementById("movie-table");
const foodTable = document.getElementById("food-table");
const bookingTable = document.getElementById("booking-table");

let movies = [];
let foodItems = [];
let bookings = [];

/* SECURITY HELPER */

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#039;"
    })[char]);
}

function showMessage(message) {
    document.getElementById("admin-message").textContent = message;
}

/* DASHBOARD */

function updateDashboard() {
    movies = getData("cine_movies", initialMovies);
    bookings = getData("cine_bookings", []);

    const confirmed = bookings.filter(
        booking => booking.status === "Confirmed"
    );

    const revenue = confirmed.reduce(
        (sum, booking) => sum + Number(booking.total || 0), 0
    );

    document.getElementById("total-movies").textContent = movies.length;
    document.getElementById("total-bookings").textContent = bookings.length;
    document.getElementById("confirmed-bookings").textContent = confirmed.length;
    document.getElementById("total-revenue").textContent =
        "Rs. " + revenue.toLocaleString("en-PK");
}

/* MOVIE MANAGEMENT */

function renderMovies() {
    movies = getData("cine_movies", initialMovies);

    if (!movies.length) {
        movieTable.innerHTML =
            '<tr><td colspan="5">No movies available.</td></tr>';
        return;
    }

    movieTable.innerHTML = movies.map(movie => `
        <tr>
            <td>${escapeHTML(movie.name)}</td>
            <td>${escapeHTML(movie.category)}</td>
            <td>Rs. ${Number(movie.price)}</td>
            <td>${escapeHTML(movie.status)}</td>
            <td>
                <button class="edit-button"
                    onclick="editMovie('${escapeHTML(movie.id)}')">
                    Edit
                </button>
                <button class="delete-button"
                    onclick="deleteMovie('${escapeHTML(movie.id)}')">
                    Delete
                </button>
            </td>
        </tr>
    `).join("");
}

function resetMovieForm() {
    movieForm.reset();
    document.getElementById("movie-id").value = "";
    document.getElementById("save-movie").textContent = "Add Movie";
}

function editMovie(id) {
    movies = getData("cine_movies", initialMovies);

    const movie = movies.find(item => item.id === id);
    if (!movie) return;

    document.getElementById("movie-id").value = movie.id;
    document.getElementById("movie-name").value = movie.name;
    document.getElementById("movie-category").value = movie.category;
    document.getElementById("movie-price").value = movie.price;
    document.getElementById("movie-image").value = movie.image;
    document.getElementById("movie-status").value = movie.status;

    document.getElementById("save-movie").textContent = "Update Movie";

    movieForm.scrollIntoView({behavior:"smooth"});
}

function deleteMovie(id) {
    if (!confirm("Are you sure you want to delete this movie?")) {
        return;
    }

    movies = getData("cine_movies", initialMovies);
    movies = movies.filter(movie => movie.id !== id);

    saveData("cine_movies", movies);

    renderMovies();
    updateDashboard();
    showMessage("Movie deleted successfully.");
}

movieForm.addEventListener("submit", function(event) {
    event.preventDefault();

    movies = getData("cine_movies", initialMovies);

    const id = document.getElementById("movie-id").value;
    const name = document.getElementById("movie-name").value.trim();
    const category = document.getElementById("movie-category").value;
    const price = Number(document.getElementById("movie-price").value);
    const image = document.getElementById("movie-image").value.trim();
    const status = document.getElementById("movie-status").value;

    if (!name || !image || !Number.isFinite(price) || price <= 0) {
        showMessage("Please enter valid movie details.");
        return;
    }

    const movieData = {
        id: id || "m" + Date.now(),
        name,
        category,
        price,
        image,
        status
    };

    if (id) {
        movies = movies.map(movie =>
            movie.id === id ? movieData : movie
        );
        showMessage("Movie updated successfully.");
    } else {
        movies.push(movieData);
        showMessage("New movie added successfully.");
    }

    saveData("cine_movies", movies);

    renderMovies();
    updateDashboard();
    resetMovieForm();
});

document.getElementById("reset-movie")
    .addEventListener("click", resetMovieForm);

/* FOOD MANAGEMENT */

function renderFood() {
    foodItems = getData("cine_food", initialFood);

    foodTable.innerHTML = foodItems.map(item => `
        <tr>
            <td>${escapeHTML(item.name)}</td>
            <td>Rs. ${Number(item.price)}</td>
            <td>
                <input
                    type="number"
                    min="1"
                    id="price-${escapeHTML(item.id)}"
                    value="${Number(item.price)}"
                >
                <button class="edit-button"
                    onclick="updateFoodPrice('${escapeHTML(item.id)}')">
                    Update
                </button>
            </td>
        </tr>
    `).join("");
}

function updateFoodPrice(id) {
    foodItems = getData("cine_food", initialFood);

    const input = document.getElementById("price-" + id);
    const newPrice = Number(input.value);

    if (!Number.isFinite(newPrice) || newPrice <= 0) {
        showMessage("Please enter a valid food price.");
        return;
    }

    foodItems = foodItems.map(item =>
        item.id === id ? {...item, price:newPrice} : item
    );

    saveData("cine_food", foodItems);

    renderFood();
    showMessage("Food price updated successfully.");
}

/* CUSTOMER BOOKINGS */

function renderBookings() {
    bookings = getData("cine_bookings", []);

    const searchInput = document.getElementById("booking-search");
    const query = searchInput.value.toLowerCase().trim();

    const filtered = bookings.filter(booking => {
        return [
            booking.bookingId,
            booking.customerName,
            booking.customerPhone,
            booking.movieTitle
        ].some(value =>
            String(value || "").toLowerCase().includes(query)
        );
    });

    if (!filtered.length) {
        bookingTable.innerHTML =
            '<tr><td colspan="8">No bookings found.</td></tr>';
        return;
    }

    bookingTable.innerHTML = filtered.map(booking => `
        <tr>
            <td>${escapeHTML(booking.bookingId)}</td>
            <td>
                ${escapeHTML(booking.customerName)}
                <br>
                ${escapeHTML(booking.customerPhone)}
            </td>
            <td>${escapeHTML(booking.movieTitle)}</td>
            <td>
                ${escapeHTML(booking.date)}
                <br>
                ${escapeHTML(booking.time)}
            </td>
            <td>
                ${(Array.isArray(booking.seats) ? booking.seats : [])
                    .map(seat => escapeHTML(seat)).join(", ")}
            </td>
            <td>Rs. ${Number(booking.total || 0)}</td>
            <td>${escapeHTML(booking.status)}</td>
            <td>
                ${booking.status === "Confirmed" ? `
                    <button class="cancel-button"
                        onclick="cancelBooking('${escapeHTML(booking.bookingId)}')">
                        Cancel
                    </button>
                ` : "—"}
            </td>
        </tr>
    `).join("");
}

function cancelBooking(id) {
    if (!confirm("Are you sure you want to cancel this booking?")) {
        return;
    }

    bookings = getData("cine_bookings", []);

    bookings = bookings.map(booking =>
        booking.bookingId === id
            ? {...booking, status:"Cancelled"}
            : booking
    );

    saveData("cine_bookings", bookings);

    renderBookings();
    updateDashboard();

    showMessage("Booking cancelled successfully.");
}

document.getElementById("booking-search")
    .addEventListener("input", renderBookings);

/* CROSS-PAGE STORAGE REFRESH */

window.addEventListener("storage", function(event) {
    if (
        ["cine_movies", "cine_food", "cine_bookings"].includes(event.key)
    ) {
        renderMovies();
        renderFood();
        renderBookings();
        updateDashboard();
    }
});

/* INITIAL LOAD */

function initializeAdmin() {
    renderMovies();
    renderFood();
    renderBookings();
    updateDashboard();
}

initializeAdmin();
