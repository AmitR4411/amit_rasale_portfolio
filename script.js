const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    navLinks.classList.toggle("is-open", !isOpen);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("is-open");
    });
  });
}

const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());

const certificateFilters = document.querySelectorAll("[data-certificate-filter]");
const certificateCards = document.querySelectorAll(".certificate-card[data-provider]");
const certificateCount = document.querySelector("[data-certificate-count]");
const certificateGrid = document.querySelector(".certificate-grid");

if (certificateGrid) {
  certificateGrid.hidden = true;
  certificateCards.forEach((card) => {
    card.hidden = true;
  });
}

certificateFilters.forEach((button) => {
  button.addEventListener("click", () => {
    if (!certificateGrid) return;

    const filter = button.dataset.certificateFilter;
    const expanded = button.getAttribute("aria-expanded") !== "true";
    let visibleCount = 0;

    certificateFilters.forEach((filterButton) => {
      filterButton.setAttribute("aria-expanded", String(expanded && filterButton === button));
    });

    certificateCards.forEach((card) => {
      const isVisible = expanded && (filter === "all" || card.dataset.provider === filter);
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    certificateGrid.hidden = !expanded;
    if (certificateCount) {
      if (!expanded) {
        certificateCount.textContent = "Select a provider to view certificates";
      } else if (filter === "all") {
        certificateCount.textContent = `${visibleCount} certificates`;
      } else {
        const provider = filter === "anthropic" ? "Anthropic" : "Udemy";
        certificateCount.textContent = `${visibleCount} ${provider} certificates`;
      }
    }

    if (expanded) {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
      certificateGrid.scrollIntoView({ behavior, block: "start" });
    }
  });
});
