
// ==========================================
// HOMEFEAST - COOK DASHBOARD
// ==========================================

// 1. SUPABASE CONNECTION
const SUPABASE_URL = "https://nlkpcsnfioslnzywnjpm.supabase.co";
const SUPABASE_KEY = "sb_publishable_KukcoRrMw-t8tuqF6SInSg_Lf4N9CY6";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

let currentCook = null;
let orderChannel = null;


// ==========================================
// 2. SHOW MESSAGES
// ==========================================

function showMessage(message, isError = false) {
    const messageElement =
        document.getElementById("mealMessage") ||
        document.getElementById("message");

    if (!messageElement) return;

    messageElement.textContent = message;
    messageElement.style.color = isError ? "red" : "green";
}


// ==========================================
// 3. CHECK COOK LOGIN
// ==========================================

async function checkCookLogin() {
    const { data: { user }, error } =
        await supabaseClient.auth.getUser();

    if (error || !user) {
        window.location.href = "auth.html";
        return;
    }

    // Check user role
    const { data: profile, error: profileError } =
        await supabaseClient
            .from("profiles")
            .select("role, full_name")
            .eq("id", user.id)
            .single();

    if (profileError || !profile || profile.role !== "cook") {
        alert("Access denied. Cook account required.");
        window.location.href = "index.html";
        return;
    }

    currentCook = user;

    // Load dashboard information
    await loadMyMeals();
    await loadCookOrders();

    // Listen for new orders
    listenForOrderChanges();
}


// ==========================================
// 4. ADD NEW MEAL
// ==========================================

const mealForm = document.getElementById("mealForm");

if (mealForm) {
    mealForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        if (!currentCook) {
            showMessage("Please log in again.", true);
            return;
        }

        const name =
            document.getElementById("mealName").value.trim();

        const description =
            document.getElementById("mealDescription").value.trim();

        const price =
            Number(document.getElementById("mealPrice").value);

        const type =
            document.getElementById("mealType").value;

        const plan =
            document.getElementById("mealPlan").value;

        const imageFile =
            document.getElementById("mealImage").files[0];

        if (!name || !description || !type || !plan) {
            showMessage("Please fill in all required fields.", true);
            return;
        }

        if (!Number.isFinite(price) || price <= 0) {
            showMessage("Please enter a valid meal price.", true);
            return;
        }

        showMessage("Adding your meal...");

        let imageURL = null;

        // Upload image only if a photo was selected
        if (imageFile) {
            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedTypes.includes(imageFile.type)) {
                showMessage("Please upload a JPG, PNG, or WEBP image.", true);
                return;
            }

            if (imageFile.size > 5 * 1024 * 1024) {
                showMessage("Image must be smaller than 5 MB.", true);
                return;
            }

            const fileExtension =
                imageFile.name.split(".").pop().toLowerCase();

            const filePath =
                `${currentCook.id}/${Date.now()}.${fileExtension}`;

            const { error: uploadError } =
                await supabaseClient.storage
                    .from("meal-images")
                    .upload(filePath, imageFile);

            if (uploadError) {
                console.error(uploadError);
                showMessage("Image upload failed: " + uploadError.message, true);
                return;
            }

            const { data: imageData } =
                supabaseClient.storage
                    .from("meal-images")
                    .getPublicUrl(filePath);

            imageURL = imageData.publicUrl;
        }

        // Save meal in Supabase
        const { error } = await supabaseClient
            .from("meals")
            .insert({
                cook_id: currentCook.id,
                name: name,
                description: description,
                price: price,
                meal_type: type,
                plan: plan,
                image_url: imageURL,
                available: true
            });

        if (error) {
            console.error(error);
            showMessage("Could not add meal: " + error.message, true);
            return;
        }

        showMessage("Meal added successfully!");

        mealForm.reset();

        await loadMyMeals();
    });
}


// ==========================================
// 5. LOAD COOK'S MEALS
// ==========================================

async function loadMyMeals() {
    if (!currentCook) return;

    const container = document.getElementById("myMeals");

    if (!container) return;

    container.innerHTML = "Loading your meals...";

    const { data: meals, error } =
        await supabaseClient
            .from("meals")
            .select("*")
            .eq("cook_id", currentCook.id)
            .order("created_at", { ascending: false });

    if (error) {
        console.error(error);
        container.innerHTML = "Could not load meals.";
        return;
    }

    document.getElementById("totalMeals").textContent =
        meals.length;

    if (meals.length === 0) {
        container.innerHTML = "You have not added any meals yet.";
        return;
    }

    container.innerHTML = meals.map(meal => `
        <div class="meal-card">
            ${meal.image_url
                ? `<img src="${meal.image_url}" alt="${escapeHTML(meal.name)}"
                    style="width:100%; max-height:180px; object-fit:cover;">`
                : ""
            }

            <h3>${escapeHTML(meal.name)}</h3>
            <p>${escapeHTML(meal.description || "")}</p>
            <p>Price: ₹${Number(meal.price).toFixed(2)}</p>
            <p>Type: ${escapeHTML(meal.meal_type || "Not specified")}</p>
            <p>Plan: ${escapeHTML(meal.plan || "Daily")}</p>
            <p>Status: ${meal.available ? "Available" : "Unavailable"}</p>
        </div>
    `).join("");
}


// ==========================================
// 6. LOAD CUSTOMER ORDERS
// ==========================================

async function loadCookOrders() {
    if (!currentCook) return;

    const container = document.getElementById("cookOrders");

    if (!container) return;

    container.innerHTML = "Loading orders...";

    // Find meals belonging to this cook
    const { data: meals, error: mealsError } =
        await supabaseClient
            .from("meals")
            .select("id, name, price")
            .eq("cook_id", currentCook.id);

    if (mealsError) {
        console.error(mealsError);
        container.innerHTML = "Could not load your meals.";
        return;
    }

    if (!meals || meals.length === 0) {
        container.innerHTML = "Add meals to start receiving orders.";
        updateOrderStats([]);
        return;
    }

    const mealIds = meals.map(meal => meal.id);

    // Get orders for those meals
    const { data: orders, error: ordersError } =
        await supabaseClient
            .from("orders")
            .select("*")
            .in("meal_id", mealIds)
            .order("created_at", { ascending: false });

    if (ordersError) {
        console.error(ordersError);
        container.innerHTML =
            "Could not load orders. Please check your Supabase order policies.";
        return;
    }

    updateOrderStats(orders);

    if (!orders || orders.length === 0) {
        container.innerHTML = "No customer orders yet.";
        return;
    }

    container.innerHTML = orders.map(order => {
        const meal = meals.find(
            item => item.id === order.meal_id
        );

        const mealName = meal ? meal.name : "Meal";
        const total = meal
            ? Number(meal.price) * Number(order.quantity)
            : 0;

        const status = (order.status || "pending").toLowerCase();

        return `
            <div class="order-card">
                <h3>${escapeHTML(mealName)}</h3>

                <p>Order ID: ${order.id}</p>
                <p>Quantity: ${order.quantity}</p>
                <p>Total: ₹${total.toFixed(2)}</p>

                <p>
                    <strong>Delivery Address:</strong><br>
                    ${escapeHTML(order.delivery_address || "Address not provided")}
                </p>

                <p>
                    Status:
                    <strong>${escapeHTML(status.toUpperCase())}</strong>
                </p>

                ${
                    status === "pending"
                    ? `
                        <button onclick="updateOrderStatus(${Number(order.id)}, 'accepted')">
                            Accept
                        </button>

                        <button onclick="updateOrderStatus(${Number(order.id)}, 'declined')">
                            Decline
                        </button>
                    `
                    : ""
                }
            </div>
        `;
    }).join("");
}


// ==========================================
// 7. UPDATE ORDER STATISTICS
// ==========================================

function updateOrderStats(orders) {
    const totalOrdersElement =
        document.getElementById("totalOrders");

    const acceptedOrdersElement =
        document.getElementById("acceptedOrders");

    if (totalOrdersElement) {
        totalOrdersElement.textContent = orders.length;
    }

    if (acceptedOrdersElement) {
        acceptedOrdersElement.textContent =
            orders.filter(order =>
                order.status === "accepted"
            ).length;
    }
}


// ==========================================
// 8. ACCEPT OR DECLINE ORDER
// ==========================================

async function updateOrderStatus(orderId, newStatus) {
    if (!["accepted", "declined"].includes(newStatus)) {
        return;
    }

    if (!currentCook) {
        alert("Please log in again.");
        return;
    }

    const confirmation = confirm(
        `Are you sure you want to ${newStatus} this order?`
    );

    if (!confirmation) return;

    const { data, error } = await supabaseClient
        .from("orders")
        .update({ status: newStatus })
        .eq("id", orderId)
        .eq("status", "pending")
        .select("id");

    if (error) {
        console.error("Order update error:", error);
        alert("Order update failed: " + error.message);
        return;
    }

    if (!data || data.length === 0) {
        alert(
            "Order was not updated. Check its current status and Supabase permissions."
        );
        return;
    }

    alert(`Order ${newStatus} successfully!`);

    await loadCookOrders();
}



// ==========================================
// 9. REALTIME NEW ORDER NOTIFICATIONS
// ==========================================

function listenForOrderChanges() {
    if (!currentCook) return;

    if (orderChannel) {
        supabaseClient.removeChannel(orderChannel);
    }

    orderChannel = supabaseClient
        .channel("cook-orders-" + currentCook.id)
        .on(
            "postgres_changes",
            {
                event: "*",
                schema: "public",
                table: "orders"
            },
            async function(payload) {
                await loadCookOrders();

                if (payload.eventType === "INSERT") {
                    alert("You have received a new customer order!");
                }
            }
        )
        .subscribe();
}


// ==========================================
// 10. LOGOUT
// ==========================================

async function logoutCook() {
    if (orderChannel) {
        await supabaseClient.removeChannel(orderChannel);
        orderChannel = null;
    }

    await supabaseClient.auth.signOut();

    window.location.href = "auth.html";
}


// ==========================================
// 11. SAFE TEXT DISPLAY
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(character) {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];
    });
}


// ==========================================
// 12. START DASHBOARD
// ==========================================

checkCookLogin();
