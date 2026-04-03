// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.1.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs } from "https://www.gstatic.com/firebasejs/10.1.0/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.1.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBDHJaAPobKYmxCyXcCvfIs5HKrv2W93X0",
  authDomain: "pcos-tracker-945e5.firebaseapp.com",
  projectId: "pcos-tracker-945e5",
  storageBucket: "pcos-tracker-945e5.firebasestorage.app",
  messagingSenderId: "865410671510",
  appId: "1:865410671510:web:5df15bcd795efa836433b7",
  measurementId: "G-Q4B9Q758YE",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
