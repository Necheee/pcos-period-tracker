//Signup logic using Firebase Authentication
import { auth } from "./firebase.js";
import {createUserWithEmailAndPassword} from "https://www.gstatic.com/firebasejs/10.1.0/firebase-auth.js";

// Your signup logic here
const form = document.getElementById("signup-form");
const message = document.getElementById("message");

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

    try {
        await createUserWithEmailAndPassword(auth, email, password);

        message.textContent = "Signup successful! Redirecting to login...";
        message.style.color = "green";

        setTimeout(() => {
            window.location.href = "/index.html";
        }, 1500);
        
    } catch (error) {
        if (error.code === "auth/email-already-in-use") {
            message.textContent = "Account already exists. Redirecting to login...";
            message.style.color = "orange";

            setTimeout(() => {
                window.location.href = "/index.html";
            }, 2000);
        } else {
            message.style.color = "red";
            message.textContent = error.message;
        }
    };

});
