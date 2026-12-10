// Display temples and pilgrimage places in one database table

let allDestinations = [];

function getElement(id) {
    return document.getElementById(id);
}

function showMessage(message) {
    const toast = getElement("toast");

    if (!toast) {
        console.log(message);
        return;
    }

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function getVisitorInfo(temple) {
    const info = temple.visitor_info;

    if (Array.isArray(info)) {
        return info[0] || {};
    }

    return info || {};
}

//  Indian states
const indianStates = [
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal"
];

function populateStates() {
    const select = getElement("databaseState");

    if (!select) return;

    select.innerHTML = "";

    const option = document.createElement("option");
    option.value = "";
    option.textContent = "All States";
    select.appendChild(option);

    indianStates.forEach(function (state) {
        const stateOption = document.createElement("option");
        stateOption.value = state;
        stateOption.textContent = state;
        select.appendChild(stateOption);
    });
}

populateStates();

//  TEMPLES and PILGRIMAGE PLACES from SUPABASE

async function loadDestinations() {
    const table = getElement("databaseTable");

    if (!table) return;

    if (typeof supabaseClient === "undefined") {
        table.innerHTML = `
            <tr>
                <td colspan="5">Database connection unavailable.</td>
            </tr>
        `;
        return;
    }

    table.innerHTML = `
        <tr>
            <td colspan="5">Loading destinations...</td>
        </tr>
    `;

    try {
        const [templeResult, routeResult] = await Promise.all([
            supabaseClient
                .from("temples")
                .select(`
                    *,
                    visitor_info (
                        darshan_timings,
                        visitor_guidelines,
                        entry_fee
                    )
                `),

            supabaseClient
                .from("pilgrimage_routes")
                .select("*")
        ]);

        if (templeResult.error) throw templeResult.error;
        if (routeResult.error) throw routeResult.error;

        const temples = (templeResult.data || []).map(function (temple) {
            return {
                kind: "temple",
                name: temple.temple_name,
                location: temple.city || "",
                state: temple.state || "",
                type: temple.destination_type || "Temple",
                data: temple
            };
        });

        const routes = (routeResult.data || []).map(function (route) {
            return {
                kind: "route",
                name: route.route_name,
                location: route.starting_point || "",
                state: route.state || "",
                type: "Pilgrimage Place",
                data: route
            };
        });

        // combine temples and pilgrimage places
        allDestinations = [...temples, ...routes];

        updateStatistics();
        renderDatabase(allDestinations);

    } catch (error) {
        console.error("Error loading destinations:", error);

        table.innerHTML = `
            <tr>
                <td colspan="5">Unable to load destinations.</td>
            </tr>
        `;

        showMessage("Unable to load destinations.");
    }
}

//  Statistics
function updateStatistics() {
    const recordCount = getElement("recordCount");
    const stateCount = getElement("stateCount");
    const customCount = getElement("customCount");

    const states = new Set(
        allDestinations
            .map(item => item.state)
            .filter(Boolean)
    );

    if (recordCount) {
        recordCount.textContent = allDestinations.length;
    }

    if (stateCount) {
        stateCount.textContent = states.size;
    }

    if (customCount) {
    customCount.textContent =
        allDestinations.filter(d => d.kind === "temple").length;
    }
}

// display both type in the db table
function renderDatabase(destinations) {
    const table = getElement("databaseTable");
    const empty = getElement("databaseEmpty");

    if (!table) return;

    table.innerHTML = "";

    if (!destinations.length) {
        if (empty) empty.hidden = false;
        return;
    }

    if (empty) empty.hidden = true;

    destinations.forEach(function (item) {
        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent = item.name || "Unnamed destination";

        const locationCell = document.createElement("td");
        locationCell.textContent = item.location || "Not available";

        const stateCell = document.createElement("td");
        stateCell.textContent = item.state || "Not available";

        const typeCell = document.createElement("td");
        typeCell.textContent = item.type;

        const actionCell = document.createElement("td");

        const viewButton = document.createElement("button");
        viewButton.type = "button";
        viewButton.className = "btn btn-primary";
        viewButton.textContent = "View";

        viewButton.addEventListener("click", function () {
            showDestinationDetails(item);
        });

        actionCell.appendChild(viewButton);

        row.append(
            nameCell,
            locationCell,
            stateCell,
            typeCell,
            actionCell
        );

        table.appendChild(row);
    });
}

// filter db by state
const databaseState = getElement("databaseState");

if (databaseState) {
    databaseState.addEventListener("change", function () {
        const selectedState = databaseState.value;

        const filtered = selectedState
            ? allDestinations.filter(
                item => item.state === selectedState
            )
            : allDestinations;

        renderDatabase(filtered);
    });
}

//  pop up
function showDestinationDetails(item) {
    const dialog = getElement("viewTempleDialog");

    if (!dialog) return;

    const data = item.data;

    if (item.kind === "temple") {
        const visitor = getVisitorInfo(data);

        setDetail("viewTempleName", data.temple_name);
        setDetail("viewTempleNameInfo", data.temple_name);
        setDetail("viewTempleLocation", [data.city, data.state].filter(Boolean).join(", "));
        setDetail("viewTempleCity", data.city);
        setDetail("viewTempleState", data.state);
        setDetail("viewTempleType", data.destination_type || "Temple");
        setDetail("viewTempleDeity", data.deity);
        setDetail("viewTempleHistory", data.history);
        setDetail("viewTempleTimings", visitor.darshan_timings);
        setDetail("viewTempleFee", visitor.entry_fee);
        setDetail("viewTempleGuidelines", visitor.visitor_guidelines);



        setDetailImage(data.image_url, data.temple_name);

    } else {
        setDetail("viewTempleName", data.route_name);
        setDetail("viewTempleNameInfo", data.route_name);
        setDetail("viewTempleLocation", data.state);
        setDetail("viewTempleCity", data.starting_point);
        setDetail("viewTempleState", data.state);
        setDetail("viewTempleType", "Pilgrimage Place");
        setDetail("viewTempleDeity", "Not available");
        setDetail("viewTempleHistory", data.description);
        setDetail("viewTempleTimings", "Not available");
        setDetail("viewTempleFee", "Not available");
        setDetail("viewTempleGuidelines", data.route_path);


        setDetailImage(data.image_url, data.route_name);
    }

    if (!dialog.open) {
        dialog.showModal();
    }
}

function setDetail(id, value) {
    const element = getElement(id);

    if (element) {
        element.textContent = value || "Not available";
    }
}

function setDetailImage(url, name) {
    const image = getElement("viewTempleImage");

    if (!image) return;

    if (url) {
        image.src = url;
        image.alt = name || "Destination";
        image.style.display = "block";
    } else {
        image.removeAttribute("src");
        image.style.display = "none";
    }
}

// close temple detail popup
const viewTempleDialog = getElement("viewTempleDialog");

const dialogDone = getElement("dialogDone");


if (dialogDone && viewTempleDialog) {
    dialogDone.addEventListener("click", function () {
        viewTempleDialog.close();
    });
}

if (viewTempleDialog) {
    viewTempleDialog.addEventListener("click", function (event) {
        if (event.target === viewTempleDialog) {
            viewTempleDialog.close();
        }
    });
}

// load data
loadDestinations();

// feedback form

const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const message = document.getElementById("message").value.trim();

        if (!name || !email || !message) {
            showMessage("Please fill in all fields.");
            return;
        }

        try {
            const { error } = await supabaseClient
                .from("feedback")
                .insert([
                    {
                        name: name,
                        email: email,
                        message: message
                    }
                ]);

            if (error) throw error;

            showMessage("Thank you! Your feedback has been submitted.");
            contactForm.reset();

        } catch (error) {
            console.error("Feedback error:", error);
            showMessage("Unable to submit feedback. Please try again.");
        }
    });
}