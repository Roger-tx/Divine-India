
// ==========================================
// HOMEFEAST - SUPABASE CONFIGURATION
// ==========================================

const SUPABASE_URL = "https://nlkpcsnfioslnzywnjpm.supabase.co";
const SUPABASE_KEY = "sb_publishable_KukcoRrMw-t8tuqF6SInSg_Lf4N9CY6";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


// ==========================================
// SHOW LOGIN FORM
// ==========================================

function showLogin() {
    document.getElementById("loginForm").classList.remove("hidden");
    document.getElementById("registerForm").classList.add("hidden");

    document.getElementById("loginTab").classList.add("active");
    document.getElementById("registerTab").classList.remove("active");

    showMessage("");
}


// ==========================================
// SHOW REGISTRATION FORM
// ==========================================

function showRegister() {
    document.getElementById("registerForm").classList.remove("hidden");
    document.getElementById("loginForm").classList.add("hidden");

    document.getElementById("registerTab").classList.add("active");
    document.getElementById("loginTab").classList.remove("active");

    showMessage("");
}


// ==========================================
// DISPLAY SUCCESS OR ERROR MESSAGES
// ==========================================

function showMessage(message, isError = false) {
    const element = document.getElementById("authMessage");

    if (!element) return;

    element.textContent = message;
    element.style.color = isError ? "red" : "green";
}


// ==========================================
// REDIRECT USER BASED ON ACCOUNT ROLE
// ==========================================

async function redirectUser(user) {
    const { data: profile, error } = await supabaseClient
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

    if (error || !profile) {
        showMessage(
            "Your account profile was not found. Please contact support.",
            true
        );
        return;
    }

    if (profile.role === "cook") {
        window.location.href = "cook-dashboard.html";
    } else if (profile.role === "customer") {
        window.location.href = "index.html";
    } else {
        showMessage("This account does not have a valid role.", true);
    }
}


// ==========================================
// CUSTOMER AND COOK REGISTRATION
// ==========================================

document.getElementById("registerForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("registerEmail").value.trim();
    const password = document.getElementById("registerPassword").value;
    const role = document.getElementById("userRole").value;

    if (!fullName || !email || password.length < 6) {
        showMessage(
            "Please enter valid details. Password must have at least 6 characters.",
            true
        );
        return;
    }

    if (!["customer", "cook"].includes(role)) {
        showMessage("Please select a valid account type.", true);
        return;
    }

    showMessage("Creating your account...");

    const redirectURL = "http://127.0.0.1:5500/homefest/auth.html";

    const { data, error } = await supabaseClient.auth.signUp({
        email: email,
        password: password,

        options: {
            emailRedirectTo: redirectURL,

            data: {
                full_name: fullName,
                role: role
            }
        }
    });

    if (error) {
        showMessage(error.message, true);
        return;
    }

    if (data.session && data.user) {
        showMessage("Registration successful! Redirecting...");

        await redirectUser(data.user);

    } else {
        showMessage(
            "Account created successfully! Please confirm your email, then log in."
        );
    }

});


// ==========================================
// LOGIN FOR CUSTOMERS AND COOKS
// ==========================================

document.getElementById("loginForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    showMessage("Checking your account...");

    const { data, error } = await supabaseClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        showMessage(error.message, true);
        return;
    }

    await redirectUser(data.user);

});


// ==========================================
// AUTOMATIC COOK REGISTRATION
// ==========================================

const urlParams = new URLSearchParams(window.location.search);

if (urlParams.get("mode") === "register") {

    showRegister();

    const role = urlParams.get("role");

    if (role === "cook") {
        document.getElementById("userRole").value = "cook";
    }
}


// ==========================================
// CHECK EXISTING LOGIN SESSION
// ==========================================

async function checkExistingSession() {

    const { data } = await supabaseClient.auth.getSession();

    if (data.session) {
        await redirectUser(data.session.user);
    }

}

