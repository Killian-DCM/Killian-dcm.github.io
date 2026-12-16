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

  const root = document.documentElement;
  const sparks = [];          // étincelles
  const MAX_SPARKS = 80;
  // une seule teinte (rose) avec des nuances plus claires, rouge et blanc en mode Noël
  const color = () => {
    const xm = root.classList.contains("xmas");
    const r = Math.random();
    if (xm) return r < .6 ? [255, 64, 87] : [255, 235, 235];
    return r < .7 ? [255, 62, 154] : [255, 170, 205];
  };
  function spawn(x, y, vx, vy, life, size) {
    if (sparks.length >= MAX_SPARKS) sparks.shift();
    sparks.push({ x, y, vx, vy, t: performance.now(), life, size, c: color() });
  }

  let lx = null, ly = null, acc = 0;
  document.addEventListener("mousemove", (e) => {
    const x = e.clientX, y = e.clientY;
    if (lx !== null) {
      const dx = x - lx, dy = y - ly;
      acc += Math.hypot(dx, dy);
      // une étincelle tous les ~16 px parcourus, une seule à la fois
      if (acc > 16) {
        acc = 0;
        const a = Math.random() * Math.PI * 2, sp = 8 + Math.random() * 20;
        spawn(x, y, Math.cos(a) * sp - dx * .3, Math.sin(a) * sp - dy * .3, 400 + Math.random() * 300, 1.5 + Math.random() * 1.5);
      }
    }
    lx = x; ly = y;
  });
  // petite gerbe au clic
  document.addEventListener("mousedown", (e) => {
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + Math.random() * .3, sp = 90 + Math.random() * 90;
      spawn(e.clientX, e.clientY, Math.cos(a) * sp, Math.sin(a) * sp, 450 + Math.random() * 200, 1.6 + Math.random() * 1.2);
    }
  });

  let last = performance.now();
  (function draw() {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, .05); last = now;
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.shadowBlur = 6;
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      const age = (now - s.t) / s.life;
      if (age >= 1) { sparks.splice(i, 1); continue; }
      s.vx *= 1 - 3 * dt; s.vy = s.vy * (1 - 3 * dt) + 40 * dt;   // ralentit et retombe un peu
      s.x += s.vx * dt; s.y += s.vy * dt;
      const k = 1 - age;
      ctx.fillStyle = `rgba(${s.c}, ${k * .9})`;
      ctx.shadowColor = `rgba(${s.c}, ${k * .8})`;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.size * (.5 + .5 * k), 0, 6.283); ctx.fill();
    }
    ctx.shadowBlur = 0;
    requestAnimationFrame(draw);
  })();
}

// ----- Cookies (fonctionnels uniquement) -----
function getCookie(name) {
  const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : null;
}
function setCookie(name, value, days) {
  const secure = location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${days * 86400}; path=/; SameSite=Lax${secure}`;
}
function deleteCookie(name) {
  document.cookie = `${name}=; max-age=0; path=/; SameSite=Lax`;
}

// ----- Mode clair / sombre -----
(function () {
  const root = document.documentElement;
  const nav = document.querySelector(".nav");
  if (!nav) return;
  const btn = document.createElement("button");
  btn.className = "theme-toggle";
  btn.setAttribute("aria-label", "Basculer entre mode clair et mode sombre");
  btn.title = "Mode clair / sombre";
  btn.innerHTML =
    '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>' +
    '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  nav.appendChild(btn);
  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    root.setAttribute("data-theme", next);
    // le choix n'est enregistré que si le visiteur n'a pas refusé les cookies
    if (getCookie("cookies_choix") !== "refus") setCookie("theme", next, 365);
  });
})();

// ----- Bandeau cookies -----
(function () {
  if (getCookie("cookies_choix")) return;
  const img = new URL("../assets/img/cookie.png?v=2", document.currentScript ? document.currentScript.src : location.href).href;
  const box = document.createElement("div");
  box.className = "cookie-banner";
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-label", "Cookies");
  box.innerHTML = `
    <img src="${img}" alt="">
    <div>
      <h4>Un cookie ?</h4>
      <p>Aucun cookie de suivi ni de publicité ici. Ce site utilise seulement des cookies <strong>theme</strong> et <strong>lang</strong> pour retenir ton mode clair ou sombre et ta langue (1 an), et un cookie pour retenir ta réponse à ce message (6 mois). Si tu refuses, ces choix ne seront pas mémorisés.</p>
      <button class="btn" data-choice="ok">Accepter</button>
      <button class="btn ghost" data-choice="refus">Refuser</button>
    </div>`;
  document.body.appendChild(box);
  setTimeout(() => box.classList.add("show"), 900);
  box.querySelectorAll("[data-choice]").forEach((b) =>
    b.addEventListener("click", () => {
      const choice = b.dataset.choice;
      setCookie("cookies_choix", choice, 182);
      if (choice === "refus") { deleteCookie("theme"); deleteCookie("lang"); }
      else {
        setCookie("theme", document.documentElement.getAttribute("data-theme"), 365);
        setCookie("lang", document.documentElement.getAttribute("lang") || "fr", 365);
      }
      box.classList.remove("show");
      setTimeout(() => box.remove(), 600);
    })
  );
})();

// ----- Fenêtres façon Terminal macOS -----
(function () {
  const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/\[|\]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "zsh";
  // fiches projets : chaque partie (titre h2 + contenu) devient une fenêtre
  document.querySelectorAll(".page").forEach((page) => {
    [...page.querySelectorAll(":scope > h2")].forEach((h2) => {
      const win = document.createElement("div");
      win.className = "term-doc";
      h2.before(win);
      let n = h2;
      const group = [];
      while (n && !(n !== h2 && n.tagName === "H2")) { group.push(n); n = n.nextElementSibling; }
      group.forEach((g) => win.appendChild(g));
    });
  });
  document.querySelectorAll(".card, .callout, .contact-box, .meta, .term-doc").forEach((el) => {
    if (el.classList.contains("term")) return;
    const section = el.closest("section[id]");
    const h = el.querySelector("h2, h3");
    const page = location.pathname.split("/").pop().replace(".html", "") || "index";
    const dir = section ? section.id : page;
    const name = h ? slug(h.textContent) : (el.classList.contains("meta") ? "infos" : el.classList.contains("callout") ? "problematique" : "notes");
    const body = document.createElement("div");
    body.className = "term-body";
    while (el.firstChild) body.appendChild(el.firstChild);
    const bar = document.createElement("div");
    bar.className = "term-bar";
    bar.innerHTML = '<span class="term-dots"><i></i><i></i><i></i></span>';
    const title = document.createElement("span");
    title.className = "term-title";
    title.textContent = `killian@sisr: ~/${dir}/${name}`;
    bar.appendChild(title);
    el.append(bar, body);
    el.classList.add("term");
  });
})();

/* =====================================================================
   EASTER EGG — MODE NOËL
   Activation : taper « noel » au clavier, le code Konami
   (↑ ↑ ↓ ↓ ← → ← → B A), ou cliquer 5 fois rapidement sur le « @ » du logo.
   Musique : « Jingle Bells » (J. Pierpont, 1857 — domaine public),
   jouée par le synthétiseur du navigateur (aucun fichier audio).
   ===================================================================== */
(function () {
  const root = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let canvas, ctx, trees = [], raf = null, audio = null, toast = null, muted = false;

  // ---------- Déclencheurs ----------
  const KONAMI = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
  let keys = [];
  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("input, textarea")) return;
    keys.push(e.key.length === 1 ? e.key.toLowerCase() : e.key);
    keys = keys.slice(-10);
    const typed = keys.filter((k) => k.length === 1).join("");
    if (typed.endsWith("noel") || typed.endsWith("xmas") || keys.join(",") === KONAMI.join(",")) { keys = []; toggle(); }
    if (e.key === "Escape" && root.classList.contains("xmas")) stop();
  });
  const at = document.querySelector(".logo span");
  let clicks = [];
  if (at) at.addEventListener("click", (e) => {
    const now = Date.now();
    clicks = clicks.filter((t) => now - t < 2000).concat(now);
    if (clicks.length >= 5) { e.preventDefault(); e.stopPropagation(); clicks = []; toggle(); }
  });

  function toggle() { root.classList.contains("xmas") ? stop() : start(); }

  // ---------- Démarrage / arrêt ----------
  function start() {
    root.classList.add("xmas");
    showToast();
    if (!reduce) startTrees();
    startMusic();
  }
  function stop() {
    root.classList.remove("xmas");
    stopTrees();
    stopMusic();
    if (toast) { toast.classList.remove("show"); const t = toast; toast = null; setTimeout(() => t.remove(), 400); }
  }

  // ---------- Bandeau ----------
  function showToast() {
    toast = document.createElement("div");
    toast.className = "xmas-toast";
    toast.setAttribute("role", "status");
    toast.innerHTML = '<span>🎄 Joyeux Noël ! Mode festif activé</span>' +
      '<button data-x="mute">🔇 Couper la musique</button><button data-x="off">Quitter</button>';
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("show"));
    toast.querySelector('[data-x="off"]').onclick = stop;
    const m = toast.querySelector('[data-x="mute"]');
    m.onclick = () => {
      muted = !muted;
      if (audio) audio.master.gain.setTargetAtTime(muted ? 0 : 0.18, audio.ctx.currentTime, 0.05);
      m.textContent = muted ? "🔊 Remettre la musique" : "🔇 Couper la musique";
    };
  }

  // ---------- Sapins qui tombent ----------
  function startTrees() {
    canvas = document.createElement("canvas");
    canvas.className = "xmas-canvas";
    document.body.appendChild(canvas);
    ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => { canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize(); canvas._resize = resize; addEventListener("resize", resize);
    const count = innerWidth < 600 ? 18 : 36;
    trees = Array.from({ length: count }, () => newTree(true));
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      trees.forEach((t, i) => {
        t.y += t.vy * dt; t.phase += t.sway * dt; t.rot += t.vr * dt;
        const x = t.x + Math.sin(t.phase) * 22;
        if (t.y - t.s > innerHeight) trees[i] = newTree(false);
        if (t.kind === 1) drawFlake(x, t.y, t.s * .35, t.a);
        else if (t.kind === 2) drawCane(x, t.y, t.s * 1.3, t.rot, t.a);
        else if (t.kind === 3) drawSanta(x, t.y, t.s * 1.8, t.rot * .5, Math.max(t.a, .85));
        else drawTree(x, t.y, t.s, t.rot, t.a);
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  function newTree(anywhere) {
    const s = 12 + Math.random() * 18;
    return {
      x: Math.random() * innerWidth, y: anywhere ? Math.random() * innerHeight - innerHeight : -40,
      s, vy: 30 + Math.random() * 50 + s, sway: .6 + Math.random() * 1.2, phase: Math.random() * 6.28,
      rot: (Math.random() - .5) * .6, vr: (Math.random() - .5) * .8, a: .55 + Math.random() * .4,
      // 40 % sapins, 25 % flocons, 20 % sucres d'orge, 15 % pères Noël
      kind: (() => { const r = Math.random(); return r < .4 ? 0 : r < .65 ? 1 : r < .85 ? 2 : 3; })(),
    };
  }
  function drawTree(x, y, s, rot, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
    ctx.shadowColor = "rgba(61, 220, 132, .9)"; ctx.shadowBlur = 8;
    ctx.fillStyle = "#2ecc71";
    for (let i = 0; i < 3; i++) {             // trois étages de branches
      const w = s * (0.55 + i * 0.22), top = -s * 0.9 + i * s * 0.42;
      ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(w, top + s * 0.62); ctx.lineTo(-w, top + s * 0.62); ctx.closePath(); ctx.fill();
    }
    ctx.shadowBlur = 0; ctx.fillStyle = "#8b5a2b";
    ctx.fillRect(-s * .1, s * .5, s * .2, s * .22);  // tronc
    ctx.shadowColor = "rgba(255, 209, 102, 1)"; ctx.shadowBlur = 10; ctx.fillStyle = "#ffd166";
    star(0, -s * .95, s * .18);                       // étoile
    ctx.shadowBlur = 0;
    [["#ff4057", -.25, .05], ["#5ab0ff", .3, .25], ["#ffd166", -.1, .45]].forEach(([c, bx, by]) => {
      ctx.fillStyle = c; ctx.beginPath(); ctx.arc(s * bx, s * by, s * .07, 0, 6.28); ctx.fill(); // boules
    });
    ctx.restore();
  }
  function star(cx, cy, r) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r;
      ctx.lineTo(cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr);
    }
    ctx.closePath(); ctx.fill();
  }
  // Sucre d'orge : crosse rayée rouge et blanc
  function drawCane(x, y, s, rot, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
    const w = s * .22;
    const path = () => {
      ctx.beginPath();
      ctx.moveTo(s * .25, s * .9);                       // bas du bâton
      ctx.lineTo(s * .25, -s * .35);                     // montée
      ctx.arc(0, -s * .35, s * .25, 0, Math.PI, true);   // crosse
    };
    ctx.lineCap = "round"; ctx.lineWidth = w;
    ctx.shadowColor = "rgba(255, 64, 87, .8)"; ctx.shadowBlur = 8;
    ctx.strokeStyle = "#ffffff"; path(); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.setLineDash([w * .9, w * .9]);                   // rayures rouges
    ctx.strokeStyle = "#e3263f"; path(); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  // Tête de père Noël : bonnet, visage, barbe
  function drawSanta(x, y, s, rot, a) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = a;
    ctx.shadowColor = "rgba(255, 255, 255, .6)"; ctx.shadowBlur = 6;
    // barbe
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(-s * .5, s * .05);
    ctx.quadraticCurveTo(-s * .5, s * .75, 0, s * .8);
    ctx.quadraticCurveTo(s * .5, s * .75, s * .5, s * .05);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    // visage
    ctx.fillStyle = "#f6c7a8";
    ctx.beginPath(); ctx.ellipse(0, 0, s * .36, s * .28, 0, 0, 6.283); ctx.fill();
    // moustache
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(-s * .13, s * .18, s * .15, s * .08, -.3, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s * .13, s * .18, s * .15, s * .08, .3, 0, 6.283); ctx.fill();
    // nez et yeux
    ctx.fillStyle = "#e86a6a";
    ctx.beginPath(); ctx.arc(0, s * .08, s * .07, 0, 6.283); ctx.fill();
    ctx.fillStyle = "#2b1a12";
    ctx.beginPath(); ctx.arc(-s * .12, -s * .04, s * .035, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.arc(s * .12, -s * .04, s * .035, 0, 6.283); ctx.fill();
    // bonnet rouge
    ctx.shadowColor = "rgba(255, 64, 87, .8)"; ctx.shadowBlur = 8;
    ctx.fillStyle = "#e3263f";
    ctx.beginPath();
    ctx.moveTo(-s * .4, -s * .18);
    ctx.quadraticCurveTo(-s * .1, -s * .95, s * .55, -s * .6);
    ctx.lineTo(s * .4, -s * .18);
    ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    // bord blanc et pompon
    ctx.fillStyle = "#ffffff";
    ctx.beginPath(); ctx.ellipse(0, -s * .2, s * .44, s * .1, 0, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.arc(s * .55, -s * .6, s * .1, 0, 6.283); ctx.fill();
    ctx.restore();
  }

  function drawFlake(x, y, r, a) {
    ctx.save(); ctx.globalAlpha = a * .8; ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(255,255,255,.9)"; ctx.shadowBlur = 6;
    ctx.beginPath(); ctx.arc(x, y, Math.max(1.5, r * .35), 0, 6.28); ctx.fill(); ctx.restore();
  }
  function stopTrees() {
    if (raf) cancelAnimationFrame(raf); raf = null;
    if (canvas) { removeEventListener("resize", canvas._resize); canvas.remove(); canvas = null; }
    trees = [];
  }

  // ---------- Musique : Jingle Bells (domaine public) ----------
  const N = { C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
              C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
              C3: 130.81, F3: 174.61, G3: 196.0, D3: 146.83 };
  // [note, durée en temps]
  const MELODY = [
    ["E5",1],["E5",1],["E5",2], ["E5",1],["E5",1],["E5",2], ["E5",1],["G5",1],["C5",1.5],["D5",.5], ["E5",4],
    ["F5",1],["F5",1],["F5",1.5],["F5",.5], ["F5",1],["E5",1],["E5",1],["E5",.5],["E5",.5],
    ["E5",1],["D5",1],["D5",1],["E5",1], ["D5",2],["G5",2],
    ["E5",1],["E5",1],["E5",2], ["E5",1],["E5",1],["E5",2], ["E5",1],["G5",1],["C5",1.5],["D5",.5], ["E5",4],
    ["F5",1],["F5",1],["F5",1.5],["F5",.5], ["F5",1],["E5",1],["E5",1],["E5",.5],["E5",.5],
    ["G5",1],["G5",1],["F5",1],["D5",1], ["C5",4],
  ];
  // une note de basse par mesure (4 temps)
  const BASS = ["C3","C3","C3","C3","F3","C3","G3","G3","C3","C3","C3","C3","F3","C3","G3","C3"];
  const BEAT = 60 / 168;

  function startMusic() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ac = new AC();
    const master = ac.createGain();
    master.gain.value = muted ? 0 : 0.18;
    master.connect(ac.destination);
    audio = { ctx: ac, master, timer: null, next: ac.currentTime + 0.1 };
    const schedule = () => {
      // programme une boucle complète du refrain à l'avance
      while (audio && audio.next < ac.currentTime + 1) {
        let t = audio.next;
        MELODY.forEach(([n, d]) => { bell(ac, master, N[n], t, d * BEAT); t += d * BEAT; });
        BASS.forEach((n, i) => { pluck(ac, master, N[n], audio.next + i * 4 * BEAT, 3.5 * BEAT); });
        for (let i = 0; i < 64; i += 1) jingle(ac, master, audio.next + i * BEAT);   // grelots sur chaque temps
        audio.next = t + 2 * BEAT; // courte pause avant de reprendre
      }
    };
    schedule();
    audio.timer = setInterval(schedule, 500);
  }
  function bell(ac, out, f, t, d) {
    // son de clochette : fondamentale + harmonique, attaque rapide, décroissance douce
    [[1, .5], [2.01, .18], [3.02, .07]].forEach(([mult, vol]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = "sine"; o.frequency.value = f * mult;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(d, .25) * 1.4);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + Math.max(d, .25) * 1.5);
    });
  }
  function pluck(ac, out, f, t, d) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = "triangle"; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.35, t + .02);
    g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05);
  }
  let noise = null;
  function jingle(ac, out, t) {
    if (!noise) {
      noise = ac.createBuffer(1, ac.sampleRate * .15, ac.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 3);
    }
    const s = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; hp.type = "highpass"; hp.frequency.value = 7000; g.gain.value = .12;
    s.connect(hp); hp.connect(g); g.connect(out); s.start(t);
  }
  function stopMusic() {
    if (!audio) return;
    clearInterval(audio.timer);
    const a = audio; audio = null; noise = null;
    a.master.gain.setTargetAtTime(0, a.ctx.currentTime, 0.08);
    setTimeout(() => a.ctx.close(), 400);
  }
})();

// ----- Curseur viseur -----
(function () {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const el = document.createElement("div");
  el.className = "reticle";
  el.innerHTML = `
    <svg viewBox="0 0 34 34" fill="none" stroke-linecap="round">
      <defs>
        <linearGradient id="retGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="34" y2="34">
          <stop offset="0" style="stop-color: var(--violet)"/><stop offset="1" style="stop-color: var(--neon)"/>
        </linearGradient>
      </defs>
      <circle class="ring" cx="17" cy="17" r="11" stroke="url(#retGrad)" stroke-width="1.8"/>
      <circle cx="17" cy="17" r="1.8" fill="#fff"/>
    </svg>`;
  document.body.appendChild(el);
  document.documentElement.classList.add("reticle-on");
  document.addEventListener("mousemove", (e) => {
    el.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    el.classList.add("on");
  });
  document.addEventListener("mouseleave", () => el.classList.remove("on"));
  document.addEventListener("mouseover", (e) => {
    el.classList.toggle("target", !!e.target.closest("a, button, [data-filter], .theme-toggle"));
  });
  document.addEventListener("mousedown", () => el.classList.add("fire"));
  document.addEventListener("mouseup", () => setTimeout(() => el.classList.remove("fire"), 60));
})();


// ===================== Traduction français / anglais =====================
(function () {
  const EN = window.I18N_EN || {};
  const ATTRS = ["aria-label", "title", "alt"];
  const origText = new WeakMap();            // texte français d'origine de chaque nœud
  let lang = "fr";

  function trText(node) {
    if (!origText.has(node)) origText.set(node, node.nodeValue);
    const fr = origText.get(node);
    if (lang === "fr") { if (node.nodeValue !== fr) node.nodeValue = fr; return; }
    const key = fr.trim();
    const en = EN[key];
    if (en !== undefined) {
      const out = fr.replace(key, en);
      if (node.nodeValue !== out) node.nodeValue = out;
    }
  }
  function trAttrs(el) {
    ATTRS.forEach((a) => {
      if (!el.hasAttribute(a)) return;
      const store = "data-fr-" + a;
      if (!el.hasAttribute(store)) el.setAttribute(store, el.getAttribute(a));
      const fr = el.getAttribute(store);
      el.setAttribute(a, lang === "en" && EN[fr] !== undefined ? EN[fr] : fr);
    });
  }
  function translate(rootNode) {
    const w = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n = rootNode.nodeType === 1 ? rootNode : w.nextNode();
    while (n) {
      if (n.nodeType === 3) { if (!n.parentElement.closest("script, style, code, pre")) trText(n); }
      else trAttrs(n);
      n = w.nextNode();
    }
  }
  const frTitle = document.title;
  const meta = document.querySelector('meta[name="description"]');
  const frDesc = meta ? meta.content : "";

  function apply(newLang, save) {
    lang = newLang;
    document.documentElement.setAttribute("lang", lang);
    translate(document.body);
    document.title = lang === "en" && EN[frTitle] ? EN[frTitle] : frTitle;
    if (meta) meta.content = lang === "en" && EN[frDesc] ? EN[frDesc] : frDesc;
    if (btn) {
      btn.setAttribute("aria-label", lang === "en" ? "Passer le site en français" : "Switch the site to English");
      btn.title = lang === "en" ? "Français" : "English";
      btn.dataset.lang = lang;
    }
    if (save && getCookie("cookies_choix") !== "refus") setCookie("lang", lang, 365);
  }

  // éléments ajoutés plus tard (bandeau cookies, mode Noël…) : traduits automatiquement
  new MutationObserver((muts) => {
    if (lang !== "en") return;
    muts.forEach((m) => m.addedNodes.forEach((n) => {
      if (n.nodeType === 3) { if (!n.parentElement || !n.parentElement.closest("script, style, code, pre")) trText(n); }
      else if (n.nodeType === 1) translate(n);
    }));
  }).observe(document.body, { childList: true, subtree: true });

  // ----- Bouton drapeaux -----
  const FR = '<svg class="flag" viewBox="0 0 30 20" aria-hidden="true"><rect width="10" height="20" fill="#0055A4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#EF4135"/></svg>';
  let stripes = "";
  for (let i = 0; i < 13; i++) stripes += `<rect y="${(i * 20 / 13).toFixed(3)}" width="30" height="${(20 / 13).toFixed(3)}" fill="${i % 2 ? "#fff" : "#B22234"}"/>`;
  let stars = "";
  for (let r = 0; r < 5; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++)
    stars += `<circle cx="${(1.1 + c * 2.1 + (r % 2 ? 1.05 : 0)).toFixed(2)}" cy="${(1.2 + r * 2.1).toFixed(2)}" r=".45" fill="#fff"/>`;
  const US = `<svg class="flag" viewBox="0 0 30 20" aria-hidden="true">${stripes}<rect width="13" height="10.77" fill="#3C3B6E"/>${stars}</svg>`;

  const nav = document.querySelector(".nav");
  let btn = null;
  if (nav) {
    btn = document.createElement("button");
    btn.className = "lang-toggle";
    btn.innerHTML = `<span class="opt fr">${FR}<b>FR</b></span><span class="opt en">${US}<b>EN</b></span>`;
    const theme = nav.querySelector(".theme-toggle");
    theme ? nav.insertBefore(btn, theme) : nav.appendChild(btn);
    btn.addEventListener("click", () => apply(lang === "fr" ? "en" : "fr", true));
  }

  const saved = getCookie("lang");
  apply(saved === "en" ? "en" : "fr", false);
})();


// ===================== Veille IA en direct =====================
(function () {
  const list = document.getElementById("vl-list");
  if (!list) return;
  const status = document.getElementById("vl-status");
  const more = document.getElementById("vl-more");
  let data = null, showAll = false;
  const en = () => document.documentElement.lang === "en";

  function ago(iso) {
    if (!iso) return "";
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    if (m < 60) return en() ? `${Math.max(m, 1)} min ago` : `il y a ${Math.max(m, 1)} min`;
    const h = Math.round(m / 60);
    if (h < 24) return en() ? `${h} h ago` : `il y a ${h} h`;
    const d = Math.round(h / 24);
    return en() ? `${d} day${d > 1 ? "s" : ""} ago` : `il y a ${d} jour${d > 1 ? "s" : ""}`;
  }
  const fmt = (iso) => iso ? new Date(iso).toLocaleDateString(en() ? "en-GB" : "fr-FR", { day: "2-digit", month: "short" }) : "";

  function render() {
    if (!data || !data.items || !data.items.length) {
      status.classList.add("off");
      status.textContent = en() ? "The feed fills up on the robot's next run (every 3 hours)." : "Le fil se remplit au prochain passage du robot (toutes les 3 heures).";
      more.hidden = true; list.innerHTML = ""; return;
    }
    status.classList.remove("off");
    status.textContent = (en() ? "Live · last update " : "En direct · dernière mise à jour ") + ago(data.updated);
    const items = showAll ? data.items : data.items.slice(0, 6);
    list.innerHTML = "";
    items.forEach((it) => {
      const li = document.createElement("li");
      const meta = document.createElement("span");
      meta.className = "vl-meta";
      const src = document.createElement("b"); src.textContent = it.source;
      meta.append(fmt(it.date) + " · ", src);
      if (it.date && Date.now() - new Date(it.date) < 864e5) {
        const n = document.createElement("span"); n.className = "new"; n.textContent = en() ? "NEW" : "NOUVEAU"; meta.append(n);
      }
      const a = document.createElement("a");
      a.href = it.link; a.target = "_blank"; a.rel = "noopener"; a.textContent = it.title;
      li.append(meta, a);
      if (it.excerpt) { const p = document.createElement("p"); p.textContent = it.excerpt; li.append(p); }
      list.append(li);
    });
    more.hidden = data.items.length <= 6;
    more.textContent = showAll ? (en() ? "Show less" : "Voir moins") : (en() ? "Show more articles" : "Voir plus d'articles");
  }

  async function load() {
    try {
      const r = await fetch("data/veille.json?t=" + Date.now(), { cache: "no-store" });
      data = await r.json();
    } catch (e) { data = data || null; }
    render();
  }
  more.addEventListener("click", () => { showAll = !showAll; render(); });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  load();
  setInterval(load, 15 * 60 * 1000);   // recharge le fil toutes les 15 min si la page reste ouverte
  setInterval(render, 60 * 1000);      // met à jour « il y a X min »
})();
