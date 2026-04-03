import { initializeApp } from "https://www.gstatic.com/firebasejs/10.1.0/firebase-app.js";
import {
  getAuth,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.1.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBDHJaAPobKYmxCyXcCvfIs5HKrv2W93X0",
  authDomain: "pcos-tracker-945e5.firebaseapp.com",
  projectId: "pcos-tracker-945e5",
  storageBucket: "pcos-tracker-945e5.firebasestorage.app",
  messagingSenderId: "865410671510",
  appId: "1:865410671510:web:5df15bcd795efa836433b7",
  measurementId: "G-Q4B9Q758YE",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const logoutBtn = document.getElementById("logout");

// Listen for click
logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);              // Step 1: sign out from Firebase
    localStorage.removeItem("currentUser"); // Step 2: clean localStorage (optional but important)
    window.location.href = "../index.html"; // Step 3: redirect to login page
  } catch (error) {
    console.error("Logout error:", error);
  }
});

// Bonus: redirect unauthenticated users from home
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "../index.html"; // if not logged in, force login page
  }
});