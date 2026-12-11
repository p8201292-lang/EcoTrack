
// ==========================================
// ECOTRACK - MAIN JAVASCRIPT
// ==========================================

// These are illustrative prototype factors,
// not verified or official emission factors.
const EMISSION_FACTORS = {
    transport: 0.21,  // kg CO2e per km
    electricity: 0.82, // kg CO2e per kWh
    food: 2.0,        // kg CO2e per meal
    waste: 0.5        // kg CO2e per kg of waste
};

let emissionChart = null;
let latestCalculation = null;

// Safely read saved history
function getHistory() {
    try {
        return JSON.parse(localStorage.getItem("ecoTrackHistory")) || [];
    } catch {
        return [];
    }
}

// Save history locally in this browser
function saveHistory(history) {
    localStorage.setItem("ecoTrackHistory", JSON.stringify(history));
}

// Get and validate input values
function getInputValue(id) {
    const element = document.getElementById(id);

    if (!element || element.value.trim() === "") {
        throw new Error("Please fill in all four activity fields.");
    }

    const value = Number(element.value);

    if (!Number.isFinite(value) || value < 0) {
        throw new Error("Please enter valid non-negative numbers.");
    }

    return value;
}

// Main carbon footprint calculator
function calculateFootprint() {
    const message = document.getElementById("calculatorMessage");

    try {
        const transport = getInputValue("transport");
        const electricity = getInputValue("electricity");
        const food = getInputValue("food");
        const waste = getInputValue("waste");

        const results = {
            transport: transport * EMISSION_FACTORS.transport,
            electricity: electricity * EMISSION_FACTORS.electricity,
            food: food * EMISSION_FACTORS.food,
            waste: waste * EMISSION_FACTORS.waste
        };

        const total = Object.values(results).reduce(
            (sum, value) => sum + value, 0
        );

        latestCalculation = {
            date: new Date().toLocaleString(),
            total,
            results
        };

        // Update dashboard values
        document.getElementById("total").textContent =
            total.toFixed(2) + " kg";

        document.getElementById("transportResult").textContent =
            results.transport.toFixed(2) + " kg";

        document.getElementById("electricityResult").textContent =
            results.electricity.toFixed(2) + " kg";

        document.getElementById("foodResult").textContent =
            results.food.toFixed(2) + " kg";

        document.getElementById("wasteResult").textContent =
            results.waste.toFixed(2) + " kg";

        // Update calculation count
        const history = getHistory();
        history.unshift(latestCalculation);
        saveHistory(history);

        document.getElementById("calculationCount").textContent =
            history.length;

        // Update reports and history
        updateReport();
        updateHistory();
        updateChart(results);

        message.textContent =
            "Calculation completed successfully!";

        message.style.color = "green";

    } catch (error) {
        message.textContent = error.message;
        message.style.color = "red";
    }
}

// Create or update the chart
function updateChart(results) {
    const canvas = document.getElementById("emissionChart");

    if (!canvas || typeof Chart === "undefined") {
        return;
    }

    if (emissionChart) {
        emissionChart.destroy();
    }

    emissionChart = new Chart(canvas, {
        type: "doughnut",

        data: {
            labels: [
                "Transport",
                "Electricity",
                "Food",
                "Waste"
            ],

            datasets: [{
                data: [
                    results.transport,
                    results.electricity,
                    results.food,
                    results.waste
                ],
                backgroundColor: [
                    "#31966a",
                    "#e4b44c",
                    "#5687c9",
                    "#a1a1aa"
                ],
                borderWidth: 0
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

// Save a reduction target
function saveGoal() {
    const input = document.getElementById("goalInput");
    const progress = document.getElementById("goalProgress");

    const goal = Number(input.value);

    if (
        input.value.trim() === "" ||
        !Number.isFinite(goal) ||
        goal < 1 ||
        goal > 100
    ) {
        alert("Enter a target between 1 and 100 percent.");
        return;
    }

    localStorage.setItem("ecoTrackGoal", goal);

    // This displays the target, not achieved progress.
    progress.textContent = goal + "% target";

    alert("Your reduction target has been saved!");
}

// Update report summary
function updateReport() {
    const history = getHistory();
    const summary = document.getElementById("reportSummary");

    if (!summary) return;

    if (history.length === 0) {
        summary.textContent = "No calculations available yet.";
        return;
    }

    const latest = history[0];

    summary.textContent =
        "Latest estimated footprint: " +
        latest.total.toFixed(2) +
        " kg CO2e. Calculated on " +
        latest.date;
}

// Display calculation history
function updateHistory() {
    const historyList = document.getElementById("historyList");

    if (!historyList) return;

    const history = getHistory();
    historyList.replaceChildren();

    if (history.length === 0) {
        historyList.textContent = "No calculation history yet.";
        return;
    }

    history.slice(0, 10).forEach(item => {
        const entry = document.createElement("li");

        entry.textContent =
            item.date + " — " +
            item.total.toFixed(2) + " kg CO2e";

        historyList.appendChild(entry);
    });
}

// Download a simple text report
function downloadReport() {
    const history = getHistory();

    if (history.length === 0) {
        alert("Please calculate your footprint first.");
        return;
    }

    const latest = history[0];

    const report = `
ECOTRACK - CARBON FOOTPRINT REPORT

Date: ${latest.date}

Estimated emissions:
Transport: ${latest.results.transport.toFixed(2)} kg CO2e
Electricity: ${latest.results.electricity.toFixed(2)} kg CO2e
Food: ${latest.results.food.toFixed(2)} kg CO2e
Waste: ${latest.results.waste.toFixed(2)} kg CO2e

Total: ${latest.total.toFixed(2)} kg CO2e

Note: This prototype uses illustrative emission
factors. Results are estimates, not verified
environmental measurements.
`;

    const blob = new Blob([report], {
        type: "text/plain"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "EcoTrack-Report.txt";
    link.click();

    URL.revokeObjectURL(url);
}

// Temporary profile buttons.
// Firebase Authentication will be connected later.
function showLoginMessage() {
    alert("Firebase login will be connected in the next stage.");
}

// Set up dashboard when page loads
document.addEventListener("DOMContentLoaded", function () {

    updateHistory();
    updateReport();

    // Restore saved goal
    const savedGoal = localStorage.getItem("ecoTrackGoal");

    if (savedGoal) {
        document.getElementById("goalProgress").textContent =
            savedGoal + "% target";
    }

    // Connect goal button
    const goalButton = document.getElementById("saveGoal");

    if (goalButton) {
        goalButton.addEventListener("click", saveGoal);
    }

    // Connect report button
    const reportButton = document.getElementById("downloadReport");

    if (reportButton) {
        reportButton.addEventListener("click", downloadReport);
    }

    // Connect profile buttons
    ["profileButton", "loginButton"].forEach(id => {
        const button = document.getElementById(id);

        if (button) {
            button.addEventListener("click", showLoginMessage);
        }
    });

});
