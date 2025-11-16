// --- Data Setup ---
// Define CO2 emissions (kg) for each activity
const ACTIVITY_EMISSIONS = {
    "vegan-meal": 0.3,
    "meat-meal": 2.5,
    "drive-short": 1.2,
    "drive-long": 4.8,
    "walk-bike": 0,
    "public-transit": 0.5,
    "electricity-4h": 0.8
};

// Human-readable activity names
const ACTIVITY_NAMES = {
    "vegan-meal": "Vegan Meal",
    "meat-meal": "Meal with Meat",
    "drive-short": "Short Drive (~5 miles)",
    "drive-long": "Long Drive (~20 miles)",
    "walk-bike": "Walk/Bike",
    "public-transit": "Public Transit",
    "electricity-4h": "4 Hours of Electricity"
};

// Get stored activities from localStorage (or empty array)
let activities = JSON.parse(localStorage.getItem("ecoActivities")) || [];


// --- DOM Elements ---
const activitySelect = document.getElementById("activityType");
const logBtn = document.getElementById("logBtn");
const activitiesList = document.getElementById("activitiesList");
const totalCo2El = document.getElementById("totalCo2");
const tipCard = document.getElementById("tipCard");


// --- Core Functions ---
// Add a new activity
function logActivity() {
    const activityType = activitySelect.value;
    if (!activityType) {
        alert("Please select an activity!");
        return;
    }

    // Create activity object
    const newActivity = {
        id: Date.now(), // Unique ID using timestamp
        type: activityType,
        name: ACTIVITY_NAMES[activityType],
        co2: ACTIVITY_EMISSIONS[activityType],
        date: new Date().toLocaleString() // Human-readable date
    };

    // Add to array and save to localStorage
    activities.unshift(newActivity); // Add to front
    localStorage.setItem("ecoActivities", JSON.stringify(activities));

    // Update UI
    renderActivities();
    updateChart();
    updateTotalCo2();
    generateTip();

    // Reset form
    activitySelect.value = "";
}

// Render recent activities
function renderActivities() {
    if (activities.length === 0) {
        activitiesList.innerHTML = '<p class="empty-state">No activities yet. Log your first one!</p>';
        return;
    }

    // Show last 6 activities
    const recentActivities = activities.slice(0, 6);
    activitiesList.innerHTML = recentActivities.map(activity => `
        <div class="activity-item">
            <div class="activity-name">${activity.name}</div>
            <div class="activity-co2">${activity.co2} kg CO₂</div>
            <div class="activity-date">${activity.date}</div>
        </div>
    `).join("");
}

// Calculate total weekly CO2
function getWeeklyTotal() {
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

    return activities
        .filter(activity => new Date(activity.date) >= oneWeekAgo)
        .reduce((total, activity) => total + activity.co2, 0)
        .toFixed(2);
}

// Update total CO2 display
function updateTotalCo2() {
    totalCo2El.textContent = getWeeklyTotal();
}

// Generate a personalized tip
function generateTip() {
    if (activities.length === 0) {
        tipCard.textContent = "Start logging activities to get personalized tips!";
        return;
    }

    // Analyze recent activities to generate a tip
    const recentTypes = activities.slice(0, 5).map(a => a.type);
    let tip = "";

    if (recentTypes.includes("drive-short") || recentTypes.includes("drive-long")) {
        tip = "Try walking or taking public transit for short trips to reduce emissions!";
    } else if (recentTypes.includes("meat-meal")) {
        tip = "Swap one meat meal this week for a vegan option – it saves a lot of CO2!";
    } else if (recentTypes.includes("electricity-4h")) {
        tip = "Unplug devices when not in use to cut down on electricity usage!";
    } else {
        tip = "Great job! Keep up the sustainable habits – consider carpooling to reduce footprint further.";
    }

    tipCard.textContent = tip;
}

// Initialize Chart.js
let footprintChart;
function initChart() {
    const ctx = document.getElementById("footprintChart").getContext("2d");
    
    // Get daily data for the last 7 days
    const dailyData = getDailyData();
    
    footprintChart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: dailyData.labels, // Days of the week
            datasets: [{
                label: "CO2 Emissions (kg)",
                data: dailyData.values,
                backgroundColor: "rgba(44, 110, 73, 0.7)",
                borderColor: "rgba(44, 110, 73, 1)",
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    title: {
                        display: true,
                        text: "CO2 (kg)"
                    }
                }
            }
        }
    });
}

// Get daily emissions data for the chart
function getDailyData() {
    const labels = [];
    const values = [];

    // Get last 7 days (e.g., "Mon", "Tue", ...)
    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dayName = date.toLocaleDateString("en-US", { weekday: "short" });
        labels.push(dayName);

        // Calculate total for this day
        const dayStart = new Date(date);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(date);
        dayEnd.setHours(23, 59, 59, 999);

        const dayTotal = activities
            .filter(activity => {
                const activityDate = new Date(activity.date);
                return activityDate >= dayStart && activityDate <= dayEnd;
            })
            .reduce((total, activity) => total + activity.co2, 0)
            .toFixed(1);

        values.push(Number(dayTotal));
    }

    return { labels, values };
}

// Update chart with new data
function updateChart() {
    const dailyData = getDailyData();
    footprintChart.data.labels = dailyData.labels;
    footprintChart.data.datasets[0].data = dailyData.values;
    footprintChart.update();
}


// --- Initialize App ---
function initApp() {
    // Event listeners
    logBtn.addEventListener("click", logActivity);
    activitySelect.addEventListener("keypress", (e) => {
        if (e.key === "Enter") logActivity();
    });

    // Render initial state
    renderActivities();
    updateTotalCo2();
    generateTip();
    initChart();
}

// Start the app when the page loads
window.addEventListener("DOMContentLoaded", initApp);