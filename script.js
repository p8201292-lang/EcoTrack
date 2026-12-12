
document.addEventListener("DOMContentLoaded", () => {

  // =================================
  // 1. SMOOTH SCROLLING
  // =================================

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", function(event) {
      const target = document.querySelector(
        this.getAttribute("href")
      );

      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });


  // =================================
  // 2. SCROLL REVEAL ANIMATIONS
  // =================================

  const revealElements = document.querySelectorAll(
    ".hero-content, .hero-image, .stat-card, .calculator-section, .about"
  );

  revealElements.forEach(element => {
    element.classList.add("reveal");
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("active");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealElements.forEach(element => observer.observe(element));
  } else {
    revealElements.forEach(element => element.classList.add("active"));
  }


  // =================================
  // 3. ACTIVE NAVIGATION
  // =================================

  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".navbar nav a");

  window.addEventListener("scroll", () => {
    let current = "";

    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 150) {
        current = section.id;
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle(
        "active-link",
        link.getAttribute("href") === "#" + current
      );
    });
  });


  // =================================
  // 4. CARBON CALCULATOR
  // =================================

  const form = document.getElementById("carbonForm");
  const result = document.getElementById("result");

  if (form && result) {

    form.addEventListener("submit", function(event) {

      event.preventDefault();

      // Get input values
      const electricity = Number(
        document.getElementById("electricity").value
      );

      const transport = Number(
        document.getElementById("transport").value
      );

      const distance = Number(
        document.getElementById("distance").value
      );

      const water = Number(
        document.getElementById("water").value
      );

      const waste = Number(
        document.getElementById("waste").value
      );

      const food = Number(
        document.getElementById("food").value
      );

      const inputs = [
        electricity, transport, distance,
        water, waste, food
      ];

      if (
        inputs.some(value => !Number.isFinite(value) || value < 0)
      ) {
        result.innerHTML = `
          <h3>Invalid Input</h3>
          <p>Please enter valid non-negative numbers.</p>
        `;
        return;
      }

      // =================================
      // EMISSION FACTORS (ESTIMATES)
      // =================================

      const electricityEmission = electricity * 0.716;

      const transportEmission = distance * transport;

      const waterEmission = water * 30 * 0.0003;

      const wasteEmission = waste * 4.345 * 0.5;

      const foodEmission = food;

      // =================================
      // TOTAL MONTHLY EMISSIONS
      // =================================

      const categories = [
        {
          name: "Electricity",
          icon: "⚡",
          value: electricityEmission
        },
        {
          name: "Transportation",
          icon: "🚗",
          value: transportEmission
        },
        {
          name: "Water",
          icon: "💧",
          value: waterEmission
        },
        {
          name: "Waste",
          icon: "♻️",
          value: wasteEmission
        },
        {
          name: "Food",
          icon: "🍃",
          value: foodEmission
        }
      ];

      const total = categories.reduce(
        (sum, item) => sum + item.value,
        0
      );

      const largest = [...categories].sort(
        (a, b) => b.value - a.value
      )[0];

      // =================================
      // PERSONALIZED SUGGESTIONS
      // =================================

      const suggestions = {
        Electricity: "Switch off unused appliances and choose energy-efficient lighting.",
        Transportation: "Consider walking, cycling or public transport when practical.",
        Water: "Avoid unnecessary water use and repair leaking taps.",
        Waste: "Separate recyclable waste and reduce single-use products.",
        Food: "Try including more plant-based meals in your routine."
      };

      // =================================
      // CATEGORY BREAKDOWN
      // =================================

      const breakdown = categories.map(item => {

        const percentage = total > 0
          ? (item.value / total) * 100
          : 0;

        return `
          <div class="breakdown-item">

            <div class="breakdown-heading">
              <span>${item.icon} ${item.name}</span>
              <strong>${item.value.toFixed(2)} kg</strong>
            </div>

            <div class="progress-track">
              <div class="progress-fill"
                style="width: ${percentage.toFixed(2)}%">
              </div>
            </div>

            <small>${percentage.toFixed(1)}% of total emissions</small>

          </div>
        `;

      }).join("");

      // =================================
      // DISPLAY RESULTS
      // =================================

      result.innerHTML = `
        <div class="result-icon">🌍</div>

        <h3>Your Monthly Carbon Footprint</h3>

        <div class="result-number">
          ${total.toFixed(2)}
        </div>

        <p>kg CO₂e / month</p>

        <div class="breakdown-section">
          <h3>Emission Breakdown</h3>
          ${breakdown}
        </div>

        <div class="suggestion-card">
          <h3>🌱 Your Biggest Opportunity</h3>
          <p>
            Your largest estimated emission category is
            <strong>${largest.name}</strong>.
          </p>
          <p>${suggestions[largest.name]}</p>
        </div>

        <p class="result-disclaimer">
          These results use simplified illustrative factors.
          Actual emissions depend on location, energy sources,
          products and individual circumstances.
        </p>
      `;

      result.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });

    });

  }


  // =================================
  // 5. DYNAMIC FOOTER YEAR
  // =================================

  const footerText = document.querySelector("footer p");

  if (footerText) {
    footerText.textContent =
      `Made for a greener tomorrow © ${new Date().getFullYear()}`;
  }

  console.log("EcoTrack initialized successfully 🌿");

});
