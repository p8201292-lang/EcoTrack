
// =====================================
// ECOTRACK - INTERACTIVE JAVASCRIPT
// =====================================

document.addEventListener("DOMContentLoaded", () => {

  // Smooth scrolling
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", function (event) {
      const target = document.querySelector(
        this.getAttribute("href")
      );

      if (target) {
        event.preventDefault();
        target.scrollIntoView({
          behavior: "smooth"
        });
      }
    });
  });

  // Reveal elements while scrolling
  const revealElements = document.querySelectorAll(
    ".hero-content, .hero-image, .stat-card, .calculator-section, .about"
  );

  revealElements.forEach(element => {
    element.classList.add("reveal");
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("active");
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12
  });

  revealElements.forEach(element => {
    observer.observe(element);
  });

  // Active navigation
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".navbar nav a");

  window.addEventListener("scroll", () => {
    let current = "";

    sections.forEach(section => {
      const sectionTop = section.offsetTop - 150;

      if (window.scrollY >= sectionTop) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach(link => {
      link.classList.toggle(
        "active-link",
        link.getAttribute("href") === "#" + current
      );
    });
  });

  // Dynamic footer year
  const footerText = document.querySelector("footer p");

  if (footerText) {
    footerText.textContent =
      `Made for a greener tomorrow © ${new Date().getFullYear()}`;
  }

  console.log("EcoTrack initialized successfully 🌿");

});
