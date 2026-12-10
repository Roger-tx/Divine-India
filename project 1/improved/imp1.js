
"use strict";

document.addEventListener("DOMContentLoaded", () => {
    // MOBILE NAVIGATION
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");

    menuToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");

        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.textContent = isOpen ? "✕" : "☰";
    });

    navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.textContent = "☰";
        });
    });

    // TEMPLE DETAILS DIALOG
    const dialog = document.getElementById("detailsDialog");
    const dialogImage = document.getElementById("dialogImage");
    const dialogTitle = document.getElementById("dialogTitle");
    const dialogLocation = document.getElementById("dialogLocation");
    const dialogDescription = document.getElementById("dialogDescription");

    document.querySelectorAll(".details-btn").forEach((button) => {
        button.addEventListener("click", () => {
            const card = button.closest(".place-card");

            dialogTitle.textContent = card.dataset.name;
            dialogLocation.textContent = card.dataset.location;
            dialogDescription.textContent = card.dataset.description;

            const image = card.querySelector("img");
            dialogImage.src = image.src;
            dialogImage.alt = image.alt;

            dialog.showModal();
        });
    });

    document.getElementById("closeDialog").addEventListener("click", () => {
        dialog.close();
    });

    document.getElementById("dialogDone").addEventListener("click", () => {
        dialog.close();
    });

    // ESCAPE KEY AND BACKDROP CLOSING ARE SUPPORTED
    // BY THE NATIVE HTML DIALOG ELEMENT.

    // TEMPLE SEARCH AND STATE FILTER
    const exploreForm = document.getElementById("exploreForm");
    const stateSelect = document.getElementById("stateSelect");
    const templeSearch = document.getElementById("templeSearch");
    const templeGrid = document.getElementById("templeGrid");
    const emptyMessage = document.getElementById("templeEmpty");

    const cards = [...templeGrid.querySelectorAll(".place-card")];

    function filterTemples() {
        const selectedState = stateSelect.value;
        const searchTerm = templeSearch.value.trim().toLowerCase();

        let visibleCount = 0;

        cards.forEach((card) => {
            const name = card.dataset.name.toLowerCase();
            const location = card.dataset.location.toLowerCase();

            const matchesState =
                !selectedState || card.dataset.state === selectedState;

            const matchesName =
                !searchTerm ||
                name.includes(searchTerm) ||
                location.includes(searchTerm);

            const isVisible = matchesState && matchesName;

            card.hidden = !isVisible;

            if (isVisible) {
                visibleCount++;
            }
        });

        emptyMessage.hidden = visibleCount !== 0;
    }

    exploreForm.addEventListener("submit", (event) => {
        event.preventDefault();
        filterTemples();

        document.getElementById("about").scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    });

    // Apply filters immediately as the user types or changes state.
    stateSelect.addEventListener("change", filterTemples);
    templeSearch.addEventListener("input", filterTemples);

    document.getElementById("resetSearch").addEventListener("click", () => {
        stateSelect.value = "";
        templeSearch.value = "";
        filterTemples();
    });

    // CONTACT FORM
    const contactForm = document.getElementById("contactForm");
    const contactStatus = document.getElementById("contactStatus");

    contactForm.addEventListener("submit", (event) => {
        event.preventDefault();

        contactStatus.textContent =
            "Your form is valid, but message delivery is not configured yet. Please connect a backend or email service to send your feedback.";

        contactStatus.style.color = "#7b271b";
    });
});
