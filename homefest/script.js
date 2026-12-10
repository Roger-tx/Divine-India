
// ======================================
// HOMEFEAST - SUPABASE CONNECTION
// ======================================

const SUPABASE_URL = "https://nlkpcsnfioslnzywnjpm.supabase.co";
const SUPABASE_KEY = "sb_publishable_KukcoRrMw-t8tuqF6SInSg_Lf4N9CY6";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


console.log("HomeFeast connected to Supabase!");

// ======================================
// SUPABASE CLIENT
// ======================================
// IMPORTANT:
// Keep your existing Supabase client initialization.
// It must run before this file and create:
// const supabaseClient = window.supabase.createClient(URL, KEY);


// ======================================
// STORE MEALS FROM DATABASE
// ======================================

let meals = [];


// ======================================
// HELPER: SAFE HTML
// ======================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}


// ======================================
// LOAD MEALS FROM SUPABASE
// ======================================

async function loadMeals() {
    const container = document.getElementById("mealContainer");

    if (!container) return;

    container.innerHTML = "<p>Loading meals...</p>";

    const { data, error } = await supabaseClient
        .from("meals")
        .select("*")
        .eq("available", true)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Could not load meals:", error.message);
        container.innerHTML = "<p>Could not load meals. Please try again.</p>";
        return;
    }

    meals = data || [];
    displayMeals(meals);
}


// ======================================
// DISPLAY MEALS
// ======================================

function displayMeals(list) {
    const container = document.getElementById("mealContainer");

    if (!container) {
        console.error("mealContainer not found in index.html");
        return;
    }

    container.innerHTML = "";

    if (!list || list.length === 0) {
        container.innerHTML = "<p>No meals available right now.</p>";
        return;
    }

    list.forEach(meal => {
        const image = meal.image_url
            ? `<img src="${escapeHTML(meal.image_url)}" alt="${escapeHTML(meal.name)}">`
            : "";

        const foodType = (meal.meal_type || "").toLowerCase();

        container.innerHTML += `
            <div class="meal-card">
                ${image}

                <div class="meal-info">
                    <h3>${escapeHTML(meal.name)}</h3>

                    <p>👩‍🍳 Home Cook</p>

                    <p>
                        ${foodType.includes("non")
                            ? "🔴 Non-Vegetarian"
                            : "🟢 Vegetarian"}
                    </p>

                    <p>📅 ${escapeHTML(meal.plan || "Daily")} Plan</p>

                    <div class="meal-price">
                        ₹${Number(meal.price).toFixed(2)} / meal
                    </div>

                    <button onclick="orderMeal(${Number(meal.id)})">
                        Order Now
                    </button>
                </div>
            </div>
        `;
    });
}


// ======================================
// SEARCH AND FILTER
// ======================================

function filterMeals() {
    const searchInput = document.getElementById("searchInput");
    const foodFilter = document.getElementById("foodFilter");
    const planFilter = document.getElementById("planFilter");

    if (!searchInput || !foodFilter || !planFilter) {
        console.error("Search or filter element missing in HTML");
        return;
    }

    const search = searchInput.value.toLowerCase();
    const type = foodFilter.value;
    const plan = planFilter.value;

    const filtered = meals.filter(meal => {
        const name = (meal.name || "").toLowerCase();
        const mealType = (meal.meal_type || "").toLowerCase();
        const mealPlan = meal.plan || "Daily";

        const matchesSearch = name.includes(search);
        const matchesType =
            type === "all" || mealType === type;

        const matchesPlan =
            plan === "all" || mealPlan === plan;

        return matchesSearch && matchesType && matchesPlan;
    });

    displayMeals(filtered);
}


// ======================================
// PLACE CUSTOMER ORDER
// ======================================

async function orderMeal(mealId) {
    try {
        // Check whether customer is logged in
        const { data: { user }, error: userError } =
            await supabaseClient.auth.getUser();

        if (userError || !user) {
            alert("Please log in before placing an order.");
            window.location.href = "auth.html";
            return;
        }

        // Check that this is a customer account
        const { data: profile, error: profileError } =
            await supabaseClient
                .from("profiles")
                .select("role")
                .eq("id", user.id)
                .single();

        if (profileError || !profile) {
            alert("Your profile could not be found. Please contact support.");
            return;
        }

        if (profile.role !== "customer") {
            alert("Only customer accounts can place meal orders.");
            return;
        }

        // Find selected meal
        const selectedMeal = meals.find(
            meal => Number(meal.id) === Number(mealId)
        );

        if (!selectedMeal) {
            alert("This meal is no longer available.");
            await loadMeals();
            return;
        }

        // Ask customer for quantity
        const quantityInput = prompt(
            `How many portions of ${selectedMeal.name} would you like?`,
            "1"
        );

        if (quantityInput === null) return;

        const quantity = Number(quantityInput);

        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 50) {
            alert("Please enter a quantity between 1 and 50.");
            return;
        }

        // Ask for delivery address
        const deliveryAddress = prompt(
            "Please enter your complete delivery address:"
        );

        if (deliveryAddress === null) return;

        if (deliveryAddress.trim().length < 10) {
            alert("Please enter a complete delivery address.");
            return;
        }

        // Confirm order
        const confirmed = confirm(
            `Meal: ${selectedMeal.name}\n` +
            `Quantity: ${quantity}\n` +
            `Delivery Address: ${deliveryAddress.trim()}\n` +
            `Total: ₹${(Number(selectedMeal.price) * quantity).toFixed(2)}\n\n` +
            "Place this order?"
        );

        if (!confirmed) return;

        // Save order in Supabase
        const { error: orderError } = await supabaseClient
            .from("orders")
            .insert({
                customer_id: user.id,
                meal_id: selectedMeal.id,
                quantity: quantity,
                delivery_address: deliveryAddress.trim(),
                status: "pending"
            });

        if (orderError) {
            console.error("Order error:", orderError);
            alert("Order could not be placed: " + orderError.message);
            return;
        }

        alert(
            "Your order has been placed successfully!\n" +
            "The cook will review and accept or decline it."
        );

    } catch (error) {
        console.error("Order failed:", error);
        alert("Something went wrong. Please try again.");
    }
}

// ======================================
// LOGIN MODAL
// ======================================

function openLogin() {
    const modal = document.getElementById("loginModal");

    if (modal) modal.style.display = "flex";
}


// ======================================
// COOK MODAL
// ======================================

function openCook() {
    const modal = document.getElementById("cookModal");

    if (modal) modal.style.display = "flex";
}


// ======================================
// CLOSE MODALS
// ======================================

function closeModal() {
    document.querySelectorAll(".modal").forEach(modal => {
        modal.style.display = "none";
    });
}


function demoMessage() {
    alert("Please use the Login or Registration page.");
    closeModal();
}


// ======================================
// MOBILE MENU
// ======================================

function toggleMenu() {
    const nav = document.getElementById("nav");

    if (nav) {
        nav.classList.toggle("open");
    }
}


// ======================================
// CLOSE MODAL ON OUTSIDE CLICK
// ======================================

window.addEventListener("click", event => {
    if (event.target.classList.contains("modal")) {
        closeModal();
    }
});


// ======================================
// REGISTER AS COOK
// ======================================

function registerAsCook() {
    window.location.href = "auth.html?mode=register&role=cook";
}


// ======================================
// LOGIN OR LOGOUT BUTTON
// ======================================

async function handleAuthButton() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        alert(error.message);
        return;
    }

    if (data.session) {
        const { error: logoutError } =
            await supabaseClient.auth.signOut();

        if (logoutError) {
            alert(logoutError.message);
            return;
        }

        alert("You have logged out successfully!");
        window.location.reload();

    } else {
        window.location.href = "auth.html";
    }
}


// ======================================
// UPDATE LOGIN BUTTON
// ======================================

async function updateAuthButton() {
    const button = document.getElementById("authButton");

    if (!button) return;

    const { data, error } = await supabaseClient.auth.getSession();

    if (!error) {
        button.textContent = data.session ? "Logout" : "Login";
    }
}


// ======================================
// INITIALIZE HOMEPAGE
// ======================================


document.addEventListener("DOMContentLoaded", async () => {

    await loadMeals();
    await updateAuthButton();
    await loadCustomerOrders();

    listenForCustomerOrderUpdates();

    supabaseClient.auth.onAuthStateChange(() => {

        setTimeout(() => {
            updateAuthButton();
            loadCustomerOrders();
            listenForCustomerOrderUpdates();
        }, 0);

    });

});


// ======================================
// CUSTOMER ORDER HISTORY
// ======================================

async function loadCustomerOrders() {
    const container = document.getElementById("customerOrders");

    if (!container) return;

    const { data: { user }, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !user) {
        container.innerHTML = "<p>Please log in to view your orders.</p>";
        return;
    }

    container.innerHTML = "<p>Loading your orders...</p>";

    // Get orders belonging to this customer
    const { data: orders, error } = await supabaseClient
        .from("orders")
        .select("id, meal_id, quantity, status, created_at")
        .eq("customer_id", user.id)
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Order history error:", error);
        container.innerHTML = "<p>Could not load your orders.</p>";
        return;
    }

    if (!orders || orders.length === 0) {
        container.innerHTML = "<p>You have not placed any orders yet.</p>";
        return;
    }

    // Get meal names
    const mealIds = [...new Set(orders.map(order => order.meal_id))];

    const { data: meals, error: mealError } = await supabaseClient
        .from("meals")
        .select("id, name")
        .in("id", mealIds);

    if (mealError) {
        console.error("Meal names error:", mealError);
    }

    const mealMap = {};

    (meals || []).forEach(meal => {
        mealMap[meal.id] = meal.name;
    });

    container.innerHTML = orders.map(order => {
        const status = (order.status || "pending").toLowerCase();

        let statusColor = "#f0ad4e";

        if (status === "accepted") statusColor = "#198754";
        if (status === "declined") statusColor = "#dc3545";

        return `
            <div class="order-card">
                <h3>${escapeHTML(mealMap[order.meal_id] || "Meal")}</h3>

                <p>Order ID: ${order.id}</p>
                <p>Quantity: ${order.quantity}</p>

                <p>
                    Order Status:
                    <strong style="color:${statusColor}">
                        ${escapeHTML(status.toUpperCase())}
                    </strong>
                </p>

                <p>
                    Ordered on:
                    ${new Date(order.created_at).toLocaleString()}
                </p>
            </div>
        `;
    }).join("");
}



// ======================================
// REALTIME CUSTOMER ORDER UPDATES
// ======================================

let customerOrderChannel = null;

async function listenForCustomerOrderUpdates() {

    // Remove any previous subscription
    if (customerOrderChannel) {
        await supabaseClient.removeChannel(customerOrderChannel);
        customerOrderChannel = null;
    }

    const { data: { user }, error } =
        await supabaseClient.auth.getUser();

    if (error || !user) return;

    customerOrderChannel = supabaseClient
        .channel("customer-orders-" + user.id)
        .on(
            "postgres_changes",
            {
                event: "UPDATE",
                schema: "public",
                table: "orders",
                filter: "customer_id=eq." + user.id
            },
            async (payload) => {

                await loadCustomerOrders();

                if (payload.new.status === "accepted") {
                    alert("🎉 Your cook has accepted your order!");
                }

                if (payload.new.status === "declined") {
                    alert("Sorry! Your cook has declined your order.");
                }
            }
        )
        .subscribe();

    console.log("Customer order updates are active!");
}
