import {auth} from "./firebase.js";
import { sendPasswordResetEmail } from "https://www.gstatic.com/firebasejs/10.1.0/firebase-auth.js";

const resetBtn = document.getElementById("resetBtn");
const message = document.getElementById("message");


resetBtn.addEventListener("click", async (event) => {
    event.preventDefault();
    const email = document.getElementById("resetEmail").value;

    if (!email) {
        message.textContent = "Please enter your email.";
        message.style.color = "red";
        return;
    }

    try {
        // send password reset email via Firebase
        await sendPasswordResetEmail(auth, email);

        message.textContent = "Password reset email sent! Check your inbox or spam.";
        message.style.color = "green";
    }
    
    catch (error) {
        // handle common errors
        if (error.code === "auth/user-not-found") {
            message.textContent = "No account found with this email.";
            message.style.color = "orange";
        } else if (error.code === "auth/invalid-email") {
            message.textContent = "Invalid email address.";
            message.style.color = "red";
        } else {
            message.textContent = error.message;
            message.style.color = "red";
        }
    }

    setTimeout(() => {
        window.location.href = "/index.html";
    }, 2000);
})