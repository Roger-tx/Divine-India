
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    // Sample destination data. Add more places as needed.
    const places = [
        {
            name: "Shri Ram Mandir",
            location: "Ayodhya, Uttar Pradesh",
            state: "UP",
            image: "https://images.unsplash.com/photo-1606293926075-69a00dbfde81?auto=format&fit=crop&w=800&q=80",
            description: "A revered temple in Ayodhya associated with Lord Rama and an important destination for Hindu pilgrims."
        },
        {
            name: "Tirumala Venkateswara Temple",
            location: "Tirupati, Andhra Pradesh",
            state: "AP",
            image: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80",
            description: "A renowned hill shrine dedicated to Lord Venkateswara, visited by pilgrims throughout the year."
        },
        {
            name: "Golden Temple",
            location: "Amritsar, Punjab",
            state: "PB",
            image: "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=800&q=80",
            description: "Sri Harmandir Sahib is a major Sikh spiritual centre, known for its sacred sanctuary and community langar."
        },
        {
            name: "Jagannath Temple",
            location: "Puri, Odisha",
            state: "OD",
            image: "https://images.unsplash.com/photo-1609947017136-9daf32a5eb16?auto=format&fit=crop&w=800&q=80",
            description: "A historic temple dedicated to Lord Jagannath and famous for the annual Rath Yatra."
        },
        {
            name: "Kedarnath Temple",
            location: "Kedarnath, Uttarakhand",
            state: "UK",
            image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80",
            description: "A revered Himalayan shrine dedicated to Lord Shiva. Access is seasonal and weather-dependent."
        },
        {
            name: "Somnath Temple",
            location: "Prabhas Patan, Gujarat",
            state: "GJ",
            image: "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=800&q=80",
            description: "A renowned Shiva temple near the Arabian Sea and one of the twelve traditional Jyotirlingas."
        }
    ];

    const queryInput = document.getElementById("resultsQuery");
    const stateSelect = document.getElementById("resultsState");
    const searchForm = document.getElementById("resultsSearchForm");
    const resultsGrid = document.getElementById("resultsGrid");
    const summary = document.getElementById("resultsSummary");
    const noResults = document.getElementById("noResults");

    const dialog = document.getElementById("resultDialog");
    const dialogImage = document.getElementById("resultImage");
    const dialogTitle = document.getElementById("resultTitle");
    const dialogLocation = document.getElementById("resultLocation");
    const dialogDescription = document.getElementById("resultDescription");

    function renderResults() {
        const query = queryInput.value.trim().toLowerCase();
        const state = stateSelect.value;

        const filteredPlaces = places.filter((place) => {
            const matchesQuery =
                !query ||
                place.name.toLowerCase().includes(query) ||
                place.location.toLowerCase().includes(query);

            const matchesState = !state || place.state === state;

            return matchesQuery && matchesState;
        });

        resultsGrid.replaceChildren();

        filteredPlaces.forEach((place) => {
            const article = document.createElement("article");
            article.className = "result-card";

            const image = document.createElement("img");
            image.src = place.image;
            image.alt = place.name;
            image.loading = "lazy";

            const content = document.createElement("div");
            content.className = "result-card-content";

            const tag = document.createElement("span");
            tag.className = "card-tag";
            tag.textContent = place.location;

            const heading = document.createElement("h3");
            heading.textContent = place.name;

            const location = document.createElement("p");
            location.textContent = place.location;

            const button = document.createElement("button");
            button.type = "button";
            button.className = "result-details";
            button.textContent = "View Details ↗";

            button.addEventListener("click", () => {
                dialogImage.src = place.image;
                dialogImage.alt = place.name;
                dialogTitle.textContent = place.name;
                dialogLocation.textContent = place.location;
                dialogDescription.textContent = place.description;

                dialog.showModal();
            });

            content.append(tag, heading, location, button);
            article.append(image, content);
            resultsGrid.append(article);
        });

        summary.textContent =
            `${filteredPlaces.length} destination${filteredPlaces.length === 1 ? "" : "s"} found`;

        noResults.hidden = filteredPlaces.length !== 0;
    }

    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const params = new URLSearchParams();

        if (queryInput.value.trim()) {
            params.set("q", queryInput.value.trim());
        }

        if (stateSelect.value) {
            params.set("state", stateSelect.value);
        }

        history.replaceState(
            null,
            "",
            `${window.location.pathname}?${params.toString()}`
        );

        renderResults();
    });

    document.getElementById("clearFilters").addEventListener("click", () => {
        queryInput.value = "";
        stateSelect.value = "";
        history.replaceState(null, "", window.location.pathname);
        renderResults();
    });

    document.getElementById("closeResultDialog").addEventListener("click", () => {
        dialog.close();
    });

    document.getElementById("doneResultDialog").addEventListener("click", () => {
        dialog.close();
    });

    // Read search criteria passed from the home page.
    const params = new URLSearchParams(window.location.search);
    queryInput.value = params.get("q") || "";
    stateSelect.value = params.get("state") || "";

    renderResults();
});
