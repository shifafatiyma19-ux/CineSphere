// ==============================
// CINESPHERE
// MOVIE DATA
// ==============================

const movies = [

    {
        name: "Avengers: Endgame",
        category: "Action & Adventure",
        price: 1400
    },

    {
        name: "Avengers: Infinity War",
        category: "Action & Adventure",
        price: 1400
    },

    {
        name: "Fast X",
        category: "Action & Adventure",
        price: 1400
    },

    {
        name: "Fast & Furious",
        category: "Action & Adventure",
        price: 1400
    },

    {
        name: "PK",
        category: "Comedy",
        price: 900
    },

    {
        name: "3 Idiots",
        category: "Comedy",
        price: 900
    },

    {
        name: "Baby's Day Out",
        category: "Comedy",
        price: 900
    },

    {
        name: "Hera Pheri",
        category: "Comedy",
        price: 900
    },

    {
        name: "The Lion King",
        category: "Animation & Family",
        price: 1000
    },

    {
        name: "Coco",
        category: "Animation & Family",
        price: 1000
    },

    {
        name: "Zootopia",
        category: "Animation & Family",
        price: 1000
    },

    {
        name: "Tangled",
        category: "Animation & Family",
        price: 1000
    },

    {
        name: "Haq",
        category: "Drama & Romance",
        price: 1200
    },

    {
        name: "Be With You",
        category: "Drama & Romance",
        price: 1200
    },

    {
        name: "Jab We Met",
        category: "Drama & Romance",
        price: 1200
    },

    {
        name: "20th Century Girl",
        category: "Drama & Romance",
        price: 1200
    },

    {
        name: "Mirzapur",
        category: "Thriller, Crime & Mystery",
        price: 1100
    },

    {
        name: "Drishyam",
        category: "Thriller, Crime & Mystery",
        price: 1100
    },

    {
        name: "Train to Busan",
        category: "Thriller, Crime & Mystery",
        price: 1100
    },

    {
        name: "The Colony",
        category: "Thriller, Crime & Mystery",
        price: 1100
    }

];


// DISPLAY MOVIES

function displayMovies(movieList) {

    const container =
        document.getElementById("movie-container");

    container.innerHTML = "";

    movieList.forEach(movie => {

        const card = document.createElement("div");

        card.className = "movie-card";

        card.innerHTML = `
            <div class="movie-placeholder">
                <h3>${movie.name}</h3>
            </div>

            <h3>${movie.name}</h3>

            <p>${movie.category}</p>

            <p class="price">
                Rs. ${movie.price}
            </p>
        `;

        container.appendChild(card);

    });

}


// INITIAL DISPLAY

displayMovies(movies);
