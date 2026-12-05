
// ==================================
// CineSphere Admin Login
// Frontend - PHP Backend Integration
// ==================================
const loginForm = document.getElementById("admin-login-form");
const loginMessage = document.getElementById("login-message");
loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    loginMessage.textContent = "Checking login...";
    loginMessage.style.color = "#D4AF37";

    try {
        // PHP API endpoint will be provided by PHP teammate.
        const response = await fetch("api/admin-login.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                username: username,
                password: password
            })
        });
        const result = await response.json();
        if (response.ok && result.success) {
            loginMessage.textContent = "Login successful!";
            loginMessage.style.color = "#4CAF50";
            // Open the protected admin dashboard.
            window.location.href = "admin.html";
by
        } else {
            loginMessage.textContent =
                result.message || "Invalid username or password.";
            loginMessage.style.color = "#ff6b6b";
        }
    } catch (error) {
        loginMessage.textContent =
            "Server connection failed. Please try again.";
        loginMessage.style.color = "#ff6b6b";
       console.error("Login error:", error);
    }
});
