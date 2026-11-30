const $ = id => document.getElementById(id);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Home page: ring hero */
if ($("ring")) {
/* ---- Edit here ------------------------------------------------------
   Each research area: n = area number, sym = symbol shown on the ring.
   To show a picture instead of the symbol, put the file in /images and
   set img, e.g.  img: "images/agriculture.jpg"
   icon = drawing shown in the circle (img, if set, replaces it). */
const AREAS = [
  {n:1, name:"Mathematics", text:"Research activities in mathematical methods and quantitative approaches.", icon:'<path d="M5 7h14M9 7v11M15 7v8c0 2 1 3 3 3"/>', img:""},
  {n:2, name:"Statistics", text:"Statistical methods, modelling and data analysis.", icon:'<path d="M4 20h16M7 20v-7M12 20V6M17 20v-10"/>', img:""},
  {n:3, name:"Data Science", text:"Data-driven methods, computational analysis and applied research.", icon:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/>', img:""},
  {n:4, name:"Econometrics", text:"Quantitative methods for economic and financial research.", icon:'<path d="M4 4v16h16"/><path d="M7 16l4-4 3 2 5-6"/><circle cx="7" cy="16" r=".8"/><circle cx="11" cy="12" r=".8"/><circle cx="19" cy="8" r=".8"/>', img:""},
  {n:5, name:"Agriculture", text:"Precision agriculture, crop modelling and data-driven farming systems.", icon:'<path d="M12 21v-9"/><path d="M12 12C12 8 9 5.5 5 5.5c0 4 3 6.5 7 6.5zM12 14.5c0-3 2.3-5 7-5 0 4-3 6-7 5z"/>', img:""},
  {n:6, name:"Artificial Intelligence", text:"Machine learning, deep learning, intelligent systems and AI-driven decision making.", icon:'<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="12" r="2"/><path d="M8 6.5l8 4.5M8 17.5l8-4.5M6 8v8"/>', img:""},
  {n:7, name:"Education", text:"Learning analytics, educational technologies and quantitative approaches for teaching and assessment.", icon:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6"/>', img:""},
  {n:8, name:"Economics", text:"Economic modelling, policy analysis and evidence-based decision making using quantitative methods.", icon:'<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>', img:""},
  {n:9, name:"Finance", text:"Financial modelling, pricing, risk analysis, portfolio optimization and quantitative investment strategies.", icon:'<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.1 0-2-.5-2.5-1.5M12 6.5v11"/>', img:""},
  {n:10, name:"Computational Econometrics", text:"Advanced computational techniques for econometric modelling, simulation and quantitative analysis.", icon:'<path d="M8 8l-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>', img:""}
];
const N = AREAS.length, STEP = 360 / N, S = 1;   /* S = area shown on top at start */
const NEXT_EVENT = {title:"Research Presentation Meeting", date:"2026-11-12"};
const STEP_MS = 5000;   /* time between two rotations */
/* -------------------------------------------------------------------- */

const ring = $("ring"), core = $("core"), ticks = $("ticks");
const NS = "http://www.w3.org/2000/svg";

/* next event */
$("nextTitle").textContent = NEXT_EVENT.title;
$("nextDate").textContent = new Date(NEXT_EVENT.date + "T12:00:00").toLocaleDateString("en-GB",
  {weekday:"long", day:"numeric", month:"long", year:"numeric"}).replace(",", "");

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
  else b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + a.icon + '</svg>';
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
