/* =====================================
   CINESPHERE
   MOVIE MANAGEMENT
===================================== */

// 1. MOVIE DATABASE

const movies = [

    // ACTION & ADVENTURE

    {
        name: "Avengers: Endgame",
        category: "Action & Adventure",
        price: 1400,
        poster: "Avengers_Endgame_poster.jpg"
    },
    {
        name: "Avengers: Infinity War",
        category: "Action & Adventure",
        price: 1400,
        poster: "Avengers_INFINETE WAR_poster.jpg"
    },
    {
        name: "Fast X",
        category: "Action & Adventure",
        price: 1400,
        poster: "fast X.webp"
    },
    {
        name: "Fast & Furious",
        category: "Action & Adventure",
        price: 1400,
        poster: "FAST AND FURIOUS.jpg"
    },

    // COMEDY

    {
        name: "PK",
        category: "Comedy",
        price: 900,
        poster: "PK.jpeg"
    },
    {
        name: "3 Idiots",
        category: "Comedy",
        price: 900,
        poster: "3 idiots.webp"
    },
    {
        name: "Baby's Day Out",
        category: "Comedy",
        price: 900,
        poster: "babysdaysout.jpeg"
    },
    {
        name: "Hera Pheri",
        category: "Comedy",
        price: 900,
        poster: "hera pheri.webp"
    },

    // ANIMATION & FAMILY

    {
        name: "The Lion King",
        category: "Animation & Family",
        price: 1000,
        poster: "the lion king.webp"
    },
    {
        name: "Coco",
        category: "Animation & Family",
        price: 1000,
        poster: "coco.webp"
    },
    {
        name: "Zootopia",
        category: "Animation & Family",
        price: 1000,
        poster: "zootopia.webp"
    },
    {
        name: "Tangled",
        category: "Animation & Family",
        price: 1000,
        poster: "tangled.webp"
    },

    // DRAMA & ROMANCE

    {
        name: "Haq",
        category: "Drama & Romance",
        price: 1200,
        poster: "haq.jpg"
    },
    {
        name: "Be With You",
        category: "Drama & Romance",
        price: 1200,
        poster: "be with you.jpg"
    },
    {
        name: "Jab We Met",
        category: "Drama & Romance",
        price: 1200,
        poster: "jab we met.jpg"
    },
    {
        name: "20th Century Girl",
        category: "Drama & Romance",
        price: 1200,
        poster: "20th century girl.webp"
    },

    // THRILLER, CRIME & MYSTERY

    {
        name: "Mirzapur",
        category: "Thriller, Crime & Mystery",
        price: 1100,
        poster: "mirzapur.jpg"
    },
    {
        name: "Drishyam",
        category: "Thriller, Crime & Mystery",
        price: 1100,
        poster: "drishyam.webp"
    },
    {
        name: "Train to Busan",
        category: "Thriller, Crime & Mystery",
        price: 1100,
        poster: "train to busan.webp"
    },
    {
        name: "The Colony",
        category: "Thriller, Crime & Mystery",
        price: 1100,
        poster: "the colony.avif"
    }

];


// 2. UPCOMING MOVIE

const upcomingMovie = {
    name: "Avengers: Doomsday",
    poster: "doomsday.webp",
    status: "Coming Soon"
};


// 3. DISPLAY MOVIES

function displayMovies(movieList) {

    const container =
        document.getElementById("movie-container");

    if (!container) {
        console.error("Movie container not found!");
        return;
    }

    container.innerHTML = "";

    movieList.forEach(movie => {

        const card = document.createElement("div");

        card.className = "movie-card";

        card.innerHTML = `

            <img
                src="${movie.poster}"
                alt="${movie.name}"
                class="movie-poster"
                loading="lazy"
            >

            <div class="movie-info">

                <h3>${movie.name}</h3>

                <p>${movie.category}</p>

                <p class="price">
                    Rs. ${movie.price.toLocaleString("en-PK")}
                </p>

            </div>

        `;

        const poster = card.querySelector("img");

        poster.addEventListener("error", function () {
            this.alt = "Poster unavailable: " + movie.name;
            this.style.objectFit = "contain";
        });

        container.appendChild(card);

    });

}


// 4. CATEGORY FILTERING

function setupCategoryFilters() {

    const buttons =
        document.querySelectorAll(".category-btn");

    buttons.forEach(button => {

        button.addEventListener("click", function () {

            const selectedCategory =
                this.textContent.trim();

            let filteredMovies;

            if (selectedCategory === "All Movies") {

                filteredMovies = movies;

            } else if (
                selectedCategory === "Thriller & Mystery"
            ) {

                filteredMovies = movies.filter(movie =>
                    movie.category ===
                    "Thriller, Crime & Mystery"
                );

            } else {

                filteredMovies = movies.filter(movie =>
                    movie.category === selectedCategory
                );

            }

            displayMovies(filteredMovies);

        });

    });

}


// 5. DISPLAY UPCOMING MOVIE

function displayUpcomingMovie() {

    const foodSection =
        document.getElementById("food");

    if (!foodSection) return;

    let upcomingSection =
        document.getElementById("upcoming");

    if (!upcomingSection) {

        upcomingSection =
            document.createElement("section");

        upcomingSection.id = "upcoming";
        upcomingSection.className = "upcoming-section";

        upcomingSection.innerHTML = `

            <div class="section-heading">
                <p>COMING SOON</p>
                <h2>Upcoming Movie</h2>
            </div>

            <div id="upcoming-container"></div>

        `;

        foodSection.before(upcomingSection);

    }

    const container =
        document.getElementById("upcoming-container");

    container.innerHTML = `

        <div class="upcoming-card">

            <img
                src="${upcomingMovie.poster}"
                alt="${upcomingMovie.name}"
                class="upcoming-poster"
            >

            <div>
                <h2>${upcomingMovie.name}</h2>
                <p>${upcomingMovie.status}</p>
            </div>

        </div>

    `;

}


// 6. INITIALIZE WEBSITE

document.addEventListener("DOMContentLoaded", function () {

    displayMovies(movies);

    setupCategoryFilters();

    displayUpcomingMovie();

});
