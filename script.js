const progressBar = document.querySelector(".scroll-progress");
const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-nav");
const yearLabel = document.querySelector("#year");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

yearLabel.textContent = new Date().getFullYear();

function updateScrollProgress() {
  const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollableHeight > 0 ? window.scrollY / scrollableHeight : 0;
  progressBar.style.width = `${Math.min(progress * 100, 100)}%`;
}

updateScrollProgress();
window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);

menuToggle.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  navigation.classList.toggle("is-open", !isExpanded);
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    navigation.classList.remove("is-open");
  }
});

const revealElements = document.querySelectorAll(".reveal");

if (prefersReducedMotion || !("IntersectionObserver" in window)) {
  revealElements.forEach((element) => element.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  revealElements.forEach((element) => revealObserver.observe(element));
}

const pointerGlow = document.querySelector(".pointer-glow");
let pointerFrame = null;

window.addEventListener("pointermove", (event) => {
  if (prefersReducedMotion || event.pointerType !== "mouse" || pointerFrame !== null) return;

  pointerFrame = window.requestAnimationFrame(() => {
    pointerGlow.style.left = `${event.clientX}px`;
    pointerGlow.style.top = `${event.clientY}px`;
    pointerFrame = null;
  });
}, { passive: true });

const tiltElements = document.querySelectorAll("[data-tilt]");
const supportsPointerTilt = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

if (!prefersReducedMotion && supportsPointerTilt) {
  tiltElements.forEach((element) => {
    let tiltFrame = null;
    const strength = Number(element.dataset.tiltStrength) || 6;

    element.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse" || tiltFrame !== null) return;

      tiltFrame = window.requestAnimationFrame(() => {
        const bounds = element.getBoundingClientRect();
        const horizontalPosition = (event.clientX - bounds.left) / bounds.width - 0.5;
        const verticalPosition = (event.clientY - bounds.top) / bounds.height - 0.5;

        element.style.setProperty("--tilt-x", `${(-verticalPosition * strength).toFixed(2)}deg`);
        element.style.setProperty("--tilt-y", `${(horizontalPosition * strength).toFixed(2)}deg`);
        tiltFrame = null;
      });
    }, { passive: true });

    element.addEventListener("pointerleave", () => {
      if (tiltFrame !== null) {
        window.cancelAnimationFrame(tiltFrame);
        tiltFrame = null;
      }

      element.style.setProperty("--tilt-x", "0deg");
      element.style.setProperty("--tilt-y", "0deg");
    });
  });
}
