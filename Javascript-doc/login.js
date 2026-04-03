// login.js
import { auth } from "./firebase.js";
import { signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/10.1.0/firebase-auth.js";

// Grab form and message elements
const form = document.getElementById("loginForm");
const message = document.getElementById("message");

// Listen for form submit
form.addEventListener("submit", async (e) => {
    e.preventDefault(); // stop page reload

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        // Attempt login
        await signInWithEmailAndPassword(auth, email, password);

        message.textContent = "Login successful! Redirecting to tracker...";
        message.style.color = "green";

        setTimeout(() => {
            window.location.href = "HTML-doc/home.html"; // redirect to period tracker
        }, 1500);

    } catch (error) {
        // Handle specific Firebase errors
        if (error.code === "auth/user-not-found") {
            message.textContent = "No account found. Please sign up first.";
            message.style.color = "orange";
        } else if (error.code === "auth/wrong-password") {
            message.textContent = "Incorrect password. Try again.";
            message.style.color = "red";
        } else {
            message.textContent = error.message;
            message.style.color = "red";
        }
    }
});
