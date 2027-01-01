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

certificateFilters.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.certificateFilter;
    let visibleCount = 0;

    certificateFilters.forEach((filterButton) => {
      filterButton.setAttribute("aria-pressed", String(filterButton === button));
    });

    certificateCards.forEach((card) => {
      const isVisible = filter === "all" || card.dataset.provider === filter;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (certificateCount) {
      certificateCount.textContent = `${visibleCount} ${visibleCount === 1 ? "certificate" : "certificates"}`;
    }
  });
});
