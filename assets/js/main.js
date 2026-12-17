const $ = id => document.getElementById(id);
const todayISO = (() => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); })();
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Home page: ring hero */
if ($("ring")) {
/* ---- Edit here ------------------------------------------------------
   Each research area: n = area number, sym = symbol shown on the ring.
   To show a picture instead of the symbol, put the file in /images and
   set img, e.g.  img: "images/agriculture.jpg"
   sym = symbol shown in the circle (img, if set, replaces it). */
const AREAS = [
  {n:1, sym:"π", name:"Mathematics", text:"Research activities in mathematical methods and quantitative approaches.", img:""},
  {n:2, sym:"σ", name:"Statistics", text:"Statistical methods, modelling and data analysis.", img:""},
  {n:3, sym:"{ }", name:"Data Science", text:"Data-driven methods, computational analysis and applied research.", img:""},
  {n:4, sym:"β", name:"Econometrics", text:"Quantitative methods for economic and financial research.", img:""},
  {n:5, sym:"Δ", name:"Agriculture", text:"Precision agriculture, crop modelling and data-driven farming systems.", img:""},
  {n:6, sym:"∇", name:"Artificial Intelligence", text:"Machine learning, deep learning, intelligent systems and AI-driven decision making.", img:""},
  {n:7, sym:"λ", name:"Education", text:"Learning analytics, educational technologies and quantitative approaches for teaching and assessment.", img:""},
  {n:8, sym:"ψ", name:"Economics", text:"Economic modelling, policy analysis and evidence-based decision making using quantitative methods.", img:""},
  {n:9, sym:"%", name:"Finance", text:"Financial modelling, pricing, risk analysis, portfolio optimization and quantitative investment strategies.", img:""},
  {n:10, sym:"≈", name:"Computational Econometrics", text:"Advanced computational techniques for econometric modelling, simulation and quantitative analysis.", img:""}
];
const N = AREAS.length, STEP = 360 / N, S = 1;   /* S = area shown on top at start */
const NEXT_EVENT = {title:"Research Presentation Meeting", date:"2026-11-12"};
const STEP_MS = 5000;   /* time between two rotations */
/* -------------------------------------------------------------------- */

const ring = $("ring"), core = $("core"), ticks = $("ticks");
const NS = "http://www.w3.org/2000/svg";

/* next event */
const upcoming = NEXT_EVENT.date >= todayISO;   /* a past date is replaced by "To be announced" */
$("nextTitle").textContent = upcoming ? NEXT_EVENT.title : "To be announced";
$("nextDate").textContent = upcoming ? new Date(NEXT_EVENT.date + "T12:00:00").toLocaleDateString("en-GB",
  {weekday:"long", day:"numeric", month:"long", year:"numeric"}).replace(",", "") : "";
$("nextDate").classList.toggle("is-upcoming", upcoming);

/* tick marks (rotate with the ring) */
for (let i = 0; i < 120; i++) {
  const a = i * 3, accent = (a % 36 === 18), long = (i % 5 === 0);
  const l = document.createElementNS(NS, "line");
  l.setAttribute("x1", 0); l.setAttribute("x2", 0);
  l.setAttribute("y1", -290);
  l.setAttribute("y2", accent ? -268 : long ? -274 : -280);
  l.setAttribute("class", "tick" + (accent ? " accent" : long ? " long" : ""));
  l.setAttribute("transform", "rotate(" + a + ")");
  ticks.appendChild(l);
}

/* nodes: area n sits (n-5)*45 degrees clockwise from the top */
const nodes = AREAS.map(a => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "node"; b.setAttribute("aria-label", a.name);
  if (a.img) { const im = document.createElement("img"); im.src = a.img; im.alt = ""; b.appendChild(im); }
  else b.textContent = a.sym;
  b.addEventListener("click", () => goTo(a.n));
  ring.appendChild(b);
  return b;
});

let R = 0, raf = 0, timer = 0, shown = 0, paused = reduce;

function render() {
  AREAS.forEach((a, i) => {
    const t = ((S - a.n) * STEP + R) * Math.PI / 180;
    nodes[i].style.left = (50 + 40 * Math.sin(t)) + "%";
    nodes[i].style.top  = (50 - 40 * Math.cos(t)) + "%";
  });
  ticks.setAttribute("transform", "rotate(" + R + ")");
  const top = ((S + Math.round(R / STEP) - 1) % N + N) % N + 1;
  if (top !== shown) {
    shown = top;
    const a = AREAS[top - 1];
    nodes.forEach((n, i) => {
      n.classList.toggle("active", i === top - 1);
      n.setAttribute("aria-pressed", i === top - 1 ? "true" : "false");
    });
    $("coreNo").textContent = "AREA " + a.n + " OF " + AREAS.length;
    $("coreName").textContent = a.name;
    $("coreText").textContent = a.text;
    core.classList.remove("flash"); void core.offsetWidth; core.classList.add("flash");
  }
}

function animateBy(d) {
  cancelAnimationFrame(raf);
  const from = R, to = R + d, t0 = performance.now(), dur = reduce ? 0 : 900;
  if (!dur) { R = to; render(); return; }
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const tick = now => {
    const t = Math.min(1, (now - t0) / dur);
    R = from + (to - from) * ease(t); render();
    if (t < 1) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

function goTo(n) {
  const target = (n - S) * STEP;
  const d = ((target - R) % 360 + 540) % 360 - 180;
  if (Math.abs(d) > 0.5) animateBy(d);
  restart();
}

function stop()  { clearInterval(timer); timer = 0; }
function start() { if (!paused) { stop(); timer = setInterval(() => animateBy(STEP), STEP_MS); } }
function restart() { stop(); start(); }

const btn = $("pause");
function syncButton() {
  btn.textContent = paused ? "Resume rotation" : "Pause rotation";
  btn.setAttribute("aria-pressed", paused ? "true" : "false");
}
btn.addEventListener("click", () => { paused = !paused; syncButton(); paused ? stop() : start(); });

render(); syncButton(); start();
}

/* Tabs (Activities page) and news carousel (Home page) */
document.querySelectorAll(".tab").forEach(t => t.addEventListener("click", () => {
  document.querySelectorAll(".tab").forEach(x => x.setAttribute("aria-selected", x === t ? "true" : "false"));
  document.querySelectorAll(".pane").forEach(p => p.hidden = p.id !== t.dataset.pane);
}));
function carousel(trackId, prevId, nextId) {
  const tr = $(trackId); if (!tr) return;
  const n = tr.children.length; let i = 0, tm;
  const pv = () => parseInt(getComputedStyle(tr).getPropertyValue("--pv")) || 1;
  const max = () => Math.max(0, n - pv());
  const go = k => { i = k > max() ? 0 : k < 0 ? max() : k; tr.style.transform = "translateX(-" + i * 100 / pv() + "%)"; };
  const run = () => { clearInterval(tm); if (!reduce && max() > 0) tm = setInterval(() => go(i + 1), 5000); };
  $(prevId).onclick = () => { go(i - 1); run(); };
  $(nextId).onclick = () => { go(i + 1); run(); };
  addEventListener("resize", () => { go(Math.min(i, max())); run(); });
  run();
}
carousel("track", "prev", "next");
carousel("mtrack", "mprev", "mnext");


/* Event dates: red when past, green when upcoming, decided from today's date at each visit */
document.querySelectorAll(".ev time[datetime], .past time[datetime]").forEach(t => {
  const up = t.getAttribute("datetime") >= todayISO;
  t.classList.toggle("is-upcoming", up); t.classList.toggle("is-past", !up);
});

/* Gallery: drop the photos that do not exist, show a note when none is left */
(() => {
  const g = $("gallery-grid"); if (!g) return;
  const note = $("gallery-empty");
  const check = () => { note.hidden = g.children.length > 0; };
  g.querySelectorAll("img").forEach(im => {
    const drop = () => { const f = im.closest("figure"); if (f) f.remove(); check(); };
    if (im.complete && !im.naturalWidth) drop(); else im.addEventListener("error", drop);
  });
  check();
})();

/* Gallery lightbox: click a photo to enlarge it. Add data-caption="Title · date" on a <figure> to show a caption here. */
(() => {
  const grid = $("gallery-grid"); if (!grid) return;
  const lb = document.createElement("div");
  lb.className = "lb"; lb.hidden = true;
  lb.setAttribute("role", "dialog"); lb.setAttribute("aria-modal", "true"); lb.setAttribute("aria-label", "Photo viewer");
  lb.innerHTML = '<button type="button" class="lb-close" aria-label="Close">×</button>' +
    '<button type="button" class="lb-prev" aria-label="Previous photo">‹</button>' +
    '<figure class="lb-fig"><img class="lb-img" alt=""><figcaption class="lb-cap" hidden></figcaption></figure>' +
    '<button type="button" class="lb-next" aria-label="Next photo">›</button>' +
    '<p class="lb-count" aria-live="polite"></p>';
  document.body.appendChild(lb);
  const img = lb.querySelector(".lb-img"), cap = lb.querySelector(".lb-cap"), count = lb.querySelector(".lb-count");
  const btns = [...lb.querySelectorAll("button")];
  let items = [], idx = 0, opener = null, fadeTimer = 0, closeTimer = 0;

  const list = () => [...grid.querySelectorAll("figure")].filter(f => f.querySelector("img"));

  function show(i, instant) {
    idx = (i + items.length) % items.length;
    const fig = items[idx], thumb = fig.querySelector("img");
    const url = thumb.currentSrc || thumb.src;
    const apply = () => {
      img.onload = img.onerror = () => img.classList.remove("fade");
      img.src = url; img.alt = thumb.alt;
      const text = fig.dataset.caption || ""; cap.textContent = text; cap.hidden = !text;
    };
    count.textContent = (idx + 1) + " / " + items.length;
    clearTimeout(fadeTimer);
    if (instant || reduce) apply(); else { img.classList.add("fade"); fadeTimer = setTimeout(apply, 150); }
    [idx + 1, idx - 1].forEach(k => { const f = items[(k + items.length) % items.length]; if (f) new Image().src = f.querySelector("img").src; });
  }
  function open(fig) {
    items = list(); const i = items.indexOf(fig); if (i < 0) return;
    clearTimeout(closeTimer); opener = document.activeElement;
    lb.hidden = false; void lb.offsetWidth;
    show(i, true); lb.classList.add("open");
    document.documentElement.style.overflow = "hidden";
    lb.querySelector(".lb-close").focus();
  }
  function close() {
    lb.classList.remove("open"); document.documentElement.style.overflow = "";
    const done = () => { lb.hidden = true; };
    if (reduce) done(); else closeTimer = setTimeout(done, 250);
    if (opener) opener.focus();
  }

  grid.addEventListener("click", e => { const b = e.target.closest(".g-open"); if (b) open(b.closest("figure")); });
  lb.addEventListener("click", e => { if (e.target === lb || e.target.classList.contains("lb-fig")) close(); });
  lb.querySelector(".lb-close").onclick = close;
  lb.querySelector(".lb-prev").onclick = () => show(idx - 1);
  lb.querySelector(".lb-next").onclick = () => show(idx + 1);
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    else if (e.key === "ArrowLeft") show(idx - 1);
    else if (e.key === "ArrowRight") show(idx + 1);
    else if (e.key === "Tab") {
      const first = btns[0], last = btns[btns.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  let x0 = null;
  lb.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, {passive: true});
  lb.addEventListener("touchend", e => {
    if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
  });
})();

/* v3: progress bar, reveal on scroll, counters, active menu item, contact form */
(() => {
  const bar = $("progress"), doc = document.documentElement;
  if (!bar) return;
  const onScroll = () => { bar.style.width = (doc.scrollTop / Math.max(1, doc.scrollHeight - doc.clientHeight) * 100) + "%"; };
  addEventListener("scroll", onScroll, {passive: true}); onScroll();
  const obs = (cb, o) => "IntersectionObserver" in window ? new IntersectionObserver(cb, o) : null;

  if (!reduce) {
    const targets = [...document.querySelectorAll(".band .kicker, .band h2, .band .card, .band .gallery figure, .band details, .band .intro, .band .chips, .band .partner, .stat")];
    const r = obs(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; r.unobserve(el); el.classList.add("in");
      el.addEventListener("transitionend", () => { el.classList.remove("rv", "in"); el.style.transitionDelay = ""; }, {once: true});
    }), {threshold: .12, rootMargin: "0px 0px -6% 0px"});
    if (r) targets.forEach(el => { el.classList.add("rv"); el.style.transitionDelay = ([...el.parentNode.children].indexOf(el) % 6) * 70 + "ms"; r.observe(el); });
  }

  document.querySelectorAll("[data-count]").forEach(el => {
    const to = +el.dataset.count; if (reduce) return;
    const o = obs(es => es.forEach(e => {
      if (!e.isIntersecting) return; o.unobserve(el); const t0 = performance.now();
      const step = now => { const k = Math.min(1, (now - t0) / 1200); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }));
    if (o) { el.textContent = 0; o.observe(el); }
  });

  const links = [...document.querySelectorAll(".nav nav a[href^='#']")];
  const so = obs(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), {rootMargin: "-45% 0px -50% 0px"});
  if (so) links.forEach(a => { const s = document.querySelector(a.getAttribute("href")); if (s) so.observe(s); });

  const f = $("contact-form");
  if (f) f.addEventListener("submit", e => {
    e.preventDefault(); if (f.website.value) return;
    const d = new FormData(f), body = "Name: " + d.get("name") + "\nEmail: " + d.get("email") + "\n\n" + d.get("message");
    location.href = "mailto:contactasemds@gmail.com?subject=" + encodeURIComponent(d.get("subject") || "Message from the website") + "&body=" + encodeURIComponent(body);
  });
})();
