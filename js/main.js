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

// Navigation par onglets : une seule section affichée à la fois
const sections = document.querySelectorAll("main > section[id]");
const navLinks = document.querySelectorAll('.nav ul a[href^="#"]');
function showSection(id) {
  const target = document.getElementById(id) ? id : "accueil";
  sections.forEach((s) => s.classList.toggle("current", s.id === target));
  navLinks.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + target));
  window.scrollTo(0, 0);
}
if (sections.length) {
  document.documentElement.classList.add("tabs");
  // tous les liens internes (#section) changent d'onglet au lieu de faire défiler
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      if (!document.getElementById(id)) return;
      e.preventDefault();
      history.pushState(null, "", "#" + id);
      showSection(id);
    });
  });
  // boutons Précédent / Suivant du navigateur, et liens depuis les fiches (index.html#projets)
  addEventListener("popstate", () => showSection(location.hash.slice(1)));
  showSection(location.hash.slice(1));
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

// Traînée lumineuse derrière le curseur
if (fine && !calm) {
  const cv = document.createElement("canvas");
  cv.className = "cursor-trail";
  document.body.appendChild(cv);
  const ctx = cv.getContext("2d");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const resize = () => {
    cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  addEventListener("resize", resize);

  const points = [];          // positions récentes du curseur
  const LIFE = 450;           // durée de vie d'un point (ms)
  document.addEventListener("mousemove", (e) => {
    points.push({ x: e.clientX, y: e.clientY, t: performance.now() });
  });

  (function draw() {
    const now = performance.now();
    while (points.length && now - points[0].t > LIFE) points.shift();
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.lineCap = "round";
    ctx.shadowBlur = 12;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      const k = 1 - (now - b.t) / LIFE;          // 1 = récent, 0 = ancien
      const p = i / points.length;               // position dans la traînée
      // dégradé du violet (queue) au bleu (tête)
      const r = Math.round(167 + (61 - 167) * p);
      const g = Math.round(139 + (123 - 139) * p);
      const bl = Math.round(250 + (255 - 250) * p);
      ctx.strokeStyle = `rgba(${r}, ${g}, ${bl}, ${0.75 * k})`;
      ctx.shadowColor = `rgba(61, 123, 255, ${0.8 * k})`;
      ctx.lineWidth = 1 + 4 * k;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    requestAnimationFrame(draw);
  })();
}

// Bandeau cookies (le site n'utilise aucun cookie de suivi ; seul le choix est mémorisé)
(function () {
  const KEY = "cookie-choice";
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  if (saved) return;
  const img = new URL("../assets/img/cookie.png", document.currentScript ? document.currentScript.src : location.href).href;
  const box = document.createElement("div");
  box.className = "cookie-banner";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Cookies");
  box.innerHTML = `
    <img src="${img}" alt="">
    <div>
      <h4>Un cookie ?</h4>
      <p>Ce portfolio n'utilise aucun cookie de suivi ni de publicité. Seul ton choix ci-dessous est mémorisé dans ton navigateur.</p>
      <button class="btn" data-choice="ok">J'ai compris</button>
      <button class="btn ghost" data-choice="refus">Refuser</button>
    </div>`;
  document.body.appendChild(box);
  setTimeout(() => box.classList.add("show"), 900);
  box.querySelectorAll("[data-choice]").forEach((b) =>
    b.addEventListener("click", () => {
      try { localStorage.setItem(KEY, b.dataset.choice); } catch (e) {}
      box.classList.remove("show");
      setTimeout(() => box.remove(), 600);
    })
  );
})();
