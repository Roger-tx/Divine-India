const supabaseClient = window.supabase.createClient(
    "https://jtdfgofkwkpqmzpgvunk.supabase.co",
    "sb_publishable_gz-9rKoFE2I1LhYaywsjgQ_j7-wMUF6"
);

const isMainPage = !!document.getElementById("databaseTable");
const isLoginPage = !!document.getElementById("loginForm");

// show a mesage on the page
function setMessage(id, text, isError = true) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = text;
    el.style.color = isError ? "#ff6b6b" : "#6bff95";
}

// login check before oepn main page
async function protectMainPage() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error || !data.session) {
        window.location.replace("login.html");
    }
}

if (isMainPage) protectMainPage();

// after log in redricte to main page
if (isLoginPage) {
    supabaseClient.auth.getSession().then(({ data }) => {
        if (data.session) window.location.replace("index.html");
    });
}

// login
document.getElementById("loginForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const btn = document.getElementById("loginButton");
    btn.disabled = true;
    setMessage("loginMessage", "Logging in...", false);

    const { error } = await supabaseClient.auth.signInWithPassword({
        email: document.getElementById("loginEmail").value.trim(),
        password: document.getElementById("loginPassword").value
    });

    btn.disabled = false;

    if (error) {
        setMessage("loginMessage", error.message);
    } else {
        window.location.replace("index.html");
    }
});

// signup
document.getElementById("signupForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("signupName").value.trim();
    const email = document.getElementById("signupEmail").value.trim();
    const password = document.getElementById("signupPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    if (password !== confirmPassword) {
        setMessage("signupMessage", "Passwords do not match!");
        return;
    }

    const btn = document.getElementById("signupButton");
    btn.disabled = true;
    setMessage("signupMessage", "Creating account...", false);

    const { data, error } = await supabaseClient.auth.signUp({
        email,
        password,
        options: {
            data: { full_name: name },
            emailRedirectTo: new URL("login.html", window.location.href).href
        }
    });

    btn.disabled = false;

    if (error) {
        setMessage("signupMessage", error.message);
    } else if (data.session) {
        window.location.replace("index.html");
    } else {
        setMessage("signupMessage", "Account created! Please verify your email.", false);
    }
});

// logout button
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

async function checkUser() {
    const { data } = await supabaseClient.auth.getSession();

    if (data.session) {
        if (loginBtn) loginBtn.style.display = "none";
        if (logoutBtn) logoutBtn.style.display = "inline-block";
    } else {
        if (loginBtn) loginBtn.style.display = "inline-block";
        if (logoutBtn) logoutBtn.style.display = "none";
    }
}

checkUser();

// logout
if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            console.error(error);
            if (typeof showMessage === "function") showMessage(error.message);
        } else {
            window.location.replace("login.html");
        }
    });
}