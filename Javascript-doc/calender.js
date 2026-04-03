import { db, auth } from "./firebase.js";
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  setDoc,
  deleteDoc,
} from "https://www.gstatic.com/firebasejs/10.1.0/firebase-firestore.js";

const monthYearDisplay = document.getElementById("monthYear");
const prevButton = document.getElementById("prevMonth");
const nextButton = document.getElementById("nextMonth");
const calendarGrid = document.getElementById("calendarDates");
const periodForm = document.getElementById("periodForm");
const lastPeriodInput = document.getElementById("lastPeriod");
const cycleLengthInput = document.getElementById("cycleLength");
const periodLengthInput = document.getElementById("periodLength");
const dayPopup = document.getElementById("dayPopup");
const popupDate = document.getElementById("popupDate");
const symptomsInput = document.getElementById("symptomsInput");
const savePopup = document.getElementById("savePopup");
const closePopup = document.getElementById("closePopup");
const overlay = document.getElementById("overlay");
const quoteText = document.getElementById("quoteText");

const months = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

let periods = [];
let periodDays = [];
let activeDateKey = "";

//Get current month and year
let today = new Date();
let monthNumber = today.getMonth();
let year = today.getFullYear();

//Chart setup
const ctx = document.getElementById("irregularityChart").getContext("2d");

let irregularityChart = new Chart(ctx, {
  type: "line",
  data: {
    labels: [periods.map((p) => new Date(p.lastPeriodDate).toLocaleDateString())],
    datasets: [
      {
        label: "Period Length (days)",
        data: [periods.map((p) => p.periodLength)],
        fill: true,
        borderColor: "rgba(255, 121, 180, 1)",
        tension: 0.2,
      },
    ],
  },
  options: {
    responsive: true,
    plugins: {
      legend: { display: true },
      tooltip: { enabled: true },
    },
    scales: {
      y: {
        beginAtZero: true,
        title: { display: true, text: "Period Length (Days)" },
      },
      x: {
        title: { display: true, text: "Period Start Date" },
      },
    },
  },
});

//Helper function to add days to a date
function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

//Helper function for calculating period days
function calculatePeriodDays() {
  periodDays = [];
  for (const period of periods) {
    const start = new Date(period.lastPeriodDate);
    for (let i = 0; i < period.periodLength; i++) {
      periodDays.push(addDays(start, i));
    }
  }
}

//Helper function to avoid selction of future dates
function disableFutureDates() {
  const todayISO = new Date().toISOString().split("T")[0];
  lastPeriodInput.max = todayISO;
}

//Helper function to update header
function updateHeader() {
  const monthName = months[monthNumber];
  monthYearDisplay.textContent = `${monthName} ${year}`;
}

// Helper function to update chart data
function updateChart() {
  irregularityChart.data.labels = periods.map((p) =>
    new Date(p.lastPeriodDate).toLocaleDateString(),
  );
  irregularityChart.data.datasets[0].data = periods.map((p) => p.periodLength);
  irregularityChart.update();
}

//Function to open popup with animation
function openPopUpFn() {
  overlay.classList.add("active");
  dayPopup.classList.add("active");
}

//Function to close popup with animation
function closePopUpFn() {
  overlay.classList.remove("active");
  dayPopup.classList.remove("active");
}

//Populate calendar
function populateCalendar() {
  const daysInMonth = new Date(year, monthNumber + 1, 0).getDate();
  const firstDay = new Date(year, monthNumber, 1).getDay();

  // Clear previous cells
  calendarGrid.innerHTML = "";

  // Create empty cells for days before the first day of the month
  for (let i = 0; i < firstDay; i++) {
    const emptyCell = document.createElement("div");
    emptyCell.classList.add("date-cell", "empty");
    calendarGrid.appendChild(emptyCell);
  }

  //Loop through all days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    const dayCell = document.createElement("div");
    dayCell.classList.add("date-cell");

    const dayNumber = document.createElement("div");
    dayNumber.classList.add("date-num");
    dayNumber.textContent = day;
    dayCell.appendChild(dayNumber);

    //Add tooltip
    const tooltip = document.createElement("span");
    tooltip.classList.add("tooltip");
    tooltip.textContent = `${day} ${months[monthNumber]} ${year}`;
    dayCell.appendChild(tooltip);

    //Highlight period days
    for (const d of periodDays) {
      if (
        d.getDate() === day &&
        d.getMonth() === monthNumber &&
        d.getFullYear() === year
      ) {
        dayCell.classList.add("period");
        dayCell.style.color = "white";
      }
    }

    //Add click event to show popup
    dayCell.addEventListener("click", async () => {
      const clickedDate = `${day}-${monthNumber + 1}-${year}`;
      activeDateKey = clickedDate;
      popupDate.textContent = `${day} ${months[monthNumber]} ${year}`;

      const user = auth.currentUser;

      if (user) {
        const docRef = doc(db, "users", user.uid, "symptoms", activeDateKey);
        const docSnap = await getDoc(docRef);

        symptomsInput.value = docSnap.exists() ? docSnap.data().note : "";
      } else {
        symptomsInput.value = "";
      }

      openPopUpFn();
    });

    //Highlight today's date
    if (
      day === today.getDate() &&
      monthNumber === today.getMonth() &&
      year === today.getFullYear()
    ) {
      dayCell.classList.add("date-cell", "today");
    }

    calendarGrid.appendChild(dayCell);
  }
}

//Navigate Months
nextButton.addEventListener("click", function () {
  monthNumber++;
  if (monthNumber > 11) {
    monthNumber = 0;
    year++;
  }
  updateHeader();
  populateCalendar();
});

prevButton.addEventListener("click", function () {
  monthNumber--;
  if (monthNumber < 0) {
    monthNumber = 11;
    year--;
  }
  updateHeader();
  populateCalendar();
});

//Form submission to set period and cycle length
periodForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const lastPeriodDate = new Date(lastPeriodInput.value);
  const cycleLength = parseInt(cycleLengthInput.value);
  const periodLength = parseInt(periodLengthInput.value);

  const user = auth.currentUser; // Get the currently logged-in user

  if (user) {
    // Check that someone is logged in
    await addDoc(collection(db, "users", user.uid, "cycles"), {
      lastPeriodDate: lastPeriodDate.toISOString(), // The start date of the cycle
      cycleLength: cycleLength, // Number of days between cycles
      periodLength: periodLength, // Duration of period
      createdAt: new Date(), // Timestamp for when this entry was made
    });
  }

  // Add to local periods array and save to localStorage
  periods.push({
    lastPeriodDate: lastPeriodDate.toISOString(),
    cycleLength: cycleLength,
    periodLength: periodLength,
  });
  localStorage.setItem("periods", JSON.stringify(periods));

  //Calculate period days
  calculatePeriodDays();

  disableFutureDates();
  updateHeader();
  populateCalendar();

  //Update chart
  updateChart();
});

// Display the current month and year
disableFutureDates();
updateHeader();
populateCalendar();

//Close popup
closePopup.addEventListener("click", closePopUpFn);

//Save popup data
savePopup.addEventListener("click", async () => {
  const note = symptomsInput.value;

  const user = auth.currentUser; // Get the logged-in user

  if (user) {
    await setDoc(
      doc(db, "users", user.uid, "symptoms", activeDateKey),
      { note: note },
      { merge: true },
    );
  }
  closePopUpFn();
});

//Close popup when clicking outside
overlay.addEventListener("click", (event) => {
  if (event.target === overlay) {
    closePopUpFn();
  }
});

//Load data on auth state change
auth.onAuthStateChanged(async (user) => {
  if (user) {
    const cyclesSnapshot = await getDocs(
      collection(db, "users", user.uid, "cycles"),
    );
    periods = cyclesSnapshot.docs.map((doc) => doc.data());
  } else {
    periods = JSON.parse(localStorage.getItem("periods")) || [];
  }

  calculatePeriodDays();
  disableFutureDates();
  updateHeader();
  populateCalendar();
  updateChart();

  //Random Quotes

  try {
    const response = await fetch("../pcosData.json");
    const data = await response.json();

    const quotes = data.quotes;

    const randomIndex = Math.floor(Math.random() * quotes.length);
    const randomQuote = quotes[randomIndex];

    quoteText.textContent = randomQuote;
  } catch (error) {
    console.error("Error loading quotes:", error);
  }
});

async function clearFirestoreData() {
  const user = auth.currentUser;
  if (!user) return;

  // Delete cycles
  const cyclesSnapshot = await getDocs(collection(db, "users", user.uid, "cycles"));
  for (const cycleDoc of cyclesSnapshot.docs) {
    await deleteDoc(doc(db, "users", user.uid, "cycles", cycleDoc.id));
  }

  // Delete symptoms
  const symptomsSnapshot = await getDocs(collection(db, "users", user.uid, "symptoms"));
  for (const symptomDoc of symptomsSnapshot.docs) {
    await deleteDoc(doc(db, "users", user.uid, "symptoms", symptomDoc.id));
  }

  alert("All your data has been cleared!");
}

//Reset all data
document.getElementById("resetBtn").addEventListener("click", async () => {
  localStorage.clear();
  await clearFirestoreData();
  location.reload(); // Refresh UI
});