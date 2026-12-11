
// ==========================================
// ECOTRACK - MAIN JAVASCRIPT
// ==========================================

// 1. MOBILE NAVIGATION

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

if (menuBtn && navLinks) {
  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
    });
  });
}


// 2. DARK / LIGHT MODE

const themeBtn = document.getElementById("themeBtn");

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeBtn.textContent = isDark ? "☀" : "☾";
    themeBtn.setAttribute(
      "aria-label",
      isDark ? "Switch to light mode" : "Switch to dark mode"
    );
  });
}


// 3. CALCULATOR CATEGORY TABS

const categories = [
  "transport",
  "electricity",
  "waste",
  "water",
  "food"
];

let activeCategory = "transport";

const categoryTabs = document.querySelectorAll(".tab");

categoryTabs.forEach(tab => {
  tab.addEventListener("click", () => {

    activeCategory = tab.dataset.category;

    categoryTabs.forEach(item => {
      item.classList.remove("active");
    });

    tab.classList.add("active");

    categories.forEach(category => {
      const field = document.getElementById(category + "Fields");

      if (field) {
        field.hidden = category !== activeCategory;
      }
    });

    updateTip();
  });
});


// 4. EMISSION FACTORS
// Simplified educational estimates.
// Actual factors vary by location and activity.

const FACTORS = {
  car: 0.21,
  bus: 0.10,
  train: 0.08,
  motorcycle: 0.12,
  walking: 0,
  electricity: 0.70,
  waste: 0.50,
  water: 0.0003
};


// 5. GET INPUT VALUES SAFELY

function getNumber(id) {
  const element = document.getElementById(id);

  if (!element) return 0;

  const value = Number(element.value);

  if (!Number.isFinite(value) || value < 0) {
    return 0;
  }

  return value;
}


// 6. CALCULATE CARBON FOOTPRINT

function calculateEmissions() {

  const distance = getNumber("distance");

  const vehicle = document.getElementById("vehicle")?.value || "0.21";

  const electricity = getNumber("electricity");
  const waste = getNumber("waste");
  const water = getNumber("water");

  const diet = Number(
    document.getElementById("diet")?.value || 2.5
  );

  const emissions = {

    transport:
      distance * Number(vehicle),

    electricity:
      electricity * FACTORS.electricity,

    waste:
      waste * FACTORS.waste,

    water:
      water * FACTORS.water,

    food:
      Math.max(0, Number.isFinite(diet) ? diet : 0)

  };

  return emissions;
}


// 7. CALCULATE TOTAL EMISSIONS

function getTotal(emissions) {

  return Object.values(emissions).reduce(
    (total, value) => total + value,
    0
  );

}


// 8. DISPLAY RESULT

let dailyEmission = 0;
let emissionData = {};
let currentPeriod = "daily";

const form = document.getElementById("carbonForm");

if (form) {

  form.addEventListener("submit", event => {

    event.preventDefault();

    emissionData = calculateEmissions();

    dailyEmission = getTotal(emissionData);

    updateResult();
    updateBreakdown();
    updateTip();

  });

}


// 9. DAILY / MONTHLY / YEARLY

document.querySelectorAll(".period-btn").forEach(button => {

  button.addEventListener("click", () => {

    document.querySelectorAll(".period-btn").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    currentPeriod = button.dataset.period;

    updateResult();

  });

});


function updateResult() {

  const resultNumber = document.getElementById("resultNumber");
  const resultStatus = document.getElementById("resultStatus");
  const resultMessage = document.getElementById("resultMessage");

  if (!resultNumber) return;

  let multiplier = 1;

  if (currentPeriod === "monthly") {
    multiplier = 30;
  }

  if (currentPeriod === "yearly") {
    multiplier = 365;
  }

  const total = dailyEmission * multiplier;

  resultNumber.textContent = total.toFixed(2);

  const unit = document.querySelector(".result-unit");

  if (unit) {

    const units = {
      daily: "kg CO₂e / day",
      monthly: "kg CO₂e / month",
      yearly: "kg CO₂e / year"
    };

    unit.textContent = units[currentPeriod];

  }

  if (resultStatus) {

    if (dailyEmission === 0) {
      resultStatus.textContent = "🌱 No emissions recorded";
    } else {
      resultStatus.textContent = "🌿 Calculation completed";
    }

  }

  if (resultMessage) {

    resultMessage.textContent =
      "Your estimated carbon footprint is " +
      total.toFixed(2) +
      " kg CO₂e for the selected period.";

  }

}


// 10. DYNAMIC EMISSION BREAKDOWN

function updateBreakdown() {

  const donut = document.querySelector(".donut");

  const legendItems = document.querySelectorAll(".legend-item");

  const values = [
    emissionData.transport || 0,
    emissionData.electricity || 0,
    emissionData.food || 0,
    (emissionData.waste || 0) + (emissionData.water || 0)
  ];

  const total = values.reduce((sum, value) => sum + value, 0);

  const colors = [
    "#47783c",
    "#91b76d",
    "#b7d295",
    "#dce9c9"
  ];

  const names = [
    "Transport",
    "Electricity",
    "Food",
    "Other"
  ];

  let percentages = values.map(value =>
    total > 0 ? (value / total) * 100 : 0
  );

  if (donut) {

    if (total === 0) {

      donut.style.background = "#dce9c9";

    } else {

      let start = 0;

      const gradients = percentages.map((percentage, index) => {

        const end = start + percentage;

        const section =
          `${colors[index]} ${start}% ${end}%`;

        start = end;

        return section;

      });

      donut.style.background =
        `conic-gradient(${gradients.join(",")})`;

    }

  }

  legendItems.forEach((item, index) => {

    const value = values[index] || 0;
    const percentage = percentages[index] || 0;

    const label = item.querySelector(".legend-name");
    const amount = item.querySelector("span:last-child");

    if (label) {

      label.innerHTML = "";

      const dot = document.createElement("span");

      dot.className = "dot";
      dot.style.background = colors[index];

      label.append(dot, document.createTextNode(names[index]));

    }

    if (amount) {
      amount.textContent = percentage.toFixed(1) + "%";
      amount.title = value.toFixed(2) + " kg CO₂e/day";
    }

  });

}


// 11. PERSONALIZED ECO TIPS

const tips = {

  transport:
    "🚲 Try cycling, walking or public transport to reduce transport emissions.",

  electricity:
    "💡 Switch off unused lights and use energy-efficient appliances.",

  waste:
    "♻️ Separate recyclable waste and avoid unnecessary packaging.",

  water:
    "💧 Save water by fixing leaks and using only what you need.",

  food:
    "🥗 Try more plant-based meals and avoid food wastage."

};


function updateTip() {

  const tipText = document.getElementById("tipText");

  if (tipText) {
    tipText.textContent = tips[activeCategory];
  }

}


// 12. INITIALIZE WEBSITE

document.addEventListener("DOMContentLoaded", () => {

  updateTip();

  // Keep calculator result at zero until first calculation.
  const result = document.getElementById("resultNumber");

  if (result) {
    result.textContent = "0.00";
  }

});
