// Menu burger (mobile)
const burger = document.querySelector(".burger");
const menu = document.querySelector(".nav ul");
if (burger && menu) {
  burger.addEventListener("click", () => menu.classList.toggle("open"));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => menu.classList.remove("open")));
}

// Filtres des projets
const buttons = document.querySelectorAll(".filters button");
const cards = document.querySelectorAll("[data-cat]");
buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    buttons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const f = btn.dataset.filter;
    cards.forEach((c) => { c.style.display = f === "all" || c.dataset.cat === f ? "" : "none"; });
  });
});

// Apparition des éléments au défilement
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("visible"));
}

// Lien actif dans le menu selon la section visible (page d'accueil)
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll('.nav ul a[href^="#"]');
if (sections.length && navLinks.length) {
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  sections.forEach((s) => spy.observe(s));
}

// Modale mentions légales
const modal = document.getElementById("mentions");
document.querySelectorAll("[data-open-modal]").forEach((b) => b.addEventListener("click", () => modal.classList.add("open")));
if (modal) {
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.classList.contains("modal-close")) modal.classList.remove("open");
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") modal.classList.remove("open"); });
}

// Année automatique
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Effets souris : halo qui suit le curseur + onde au clic
const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (fine && !calm) {
  const glow = document.createElement("div");
  const dot = document.createElement("div");
  glow.className = "cursor-glow";
  dot.className = "cursor-dot";
  document.body.append(glow, dot);

  let mx = 0, my = 0, gx = 0, gy = 0;
  document.addEventListener("mousemove", (e) => {
    mx = e.clientX; my = e.clientY;
    dot.style.transform = `translate(${mx}px, ${my}px)`;
    glow.classList.add("on"); dot.classList.add("on");
  });
  document.addEventListener("mouseleave", () => { glow.classList.remove("on"); dot.classList.remove("on"); });

  // le halo suit avec un léger retard pour un effet fluide
  (function follow() {
    gx += (mx - gx) * 0.12; gy += (my - gy) * 0.12;
    glow.style.transform = `translate(${gx}px, ${gy}px)`;
    requestAnimationFrame(follow);
  })();

  // le point grossit au survol des liens et boutons
  document.addEventListener("mouseover", (e) => {
    dot.classList.toggle("hover", !!e.target.closest("a, button"));
  });

  // onde néon au clic (cyan puis violet)
  document.addEventListener("mousedown", (e) => {
    ["", "v"].forEach((cls) => {
      const r = document.createElement("span");
      r.className = "click-ring " + cls;
      r.style.left = e.clientX + "px";
      r.style.top = e.clientY + "px";
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 800);
    });
  });
}
