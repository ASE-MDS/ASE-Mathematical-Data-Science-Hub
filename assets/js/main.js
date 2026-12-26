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
function carousel(trackId, prevId, nextId, countId) {
  const tr = $(trackId); if (!tr) return;
  const n = tr.children.length; let i = 0, tm;
  const pv = () => parseInt(getComputedStyle(tr).getPropertyValue("--pv")) || 1;
  const max = () => Math.max(0, n - pv());
  const go = k => { i = k > max() ? 0 : k < 0 ? max() : k; tr.style.transform = "translateX(-" + i * 100 / pv() + "%)"; const c = countId && $(countId); if (c) c.textContent = String(i + 1).padStart(2, "0") + " / " + String(n).padStart(2, "0"); };
  const run = () => { clearInterval(tm); if (!reduce && max() > 0) tm = setInterval(() => go(i + 1), 5000); };
  $(prevId).onclick = () => { go(i - 1); run(); };
  $(nextId).onclick = () => { go(i + 1); run(); };
  addEventListener("resize", () => { go(Math.min(i, max())); run(); });
  run();
}
carousel("track", "prev", "next");
carousel("mtrack", "mprev", "mnext", "mcount");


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
    const targets = [...document.querySelectorAll(".band .kicker, .band h2, .band .card, .band details, .band .intro, .band .chips, .band .pframe, .stat")];
    const r = obs(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; r.unobserve(el); el.classList.add("in");
      el.addEventListener("transitionend", () => { el.classList.remove("rv", "in"); el.style.transitionDelay = ""; }, {once: true});
    }), {threshold: .12, rootMargin: "0px 0px -6% 0px"});
    if (r) targets.forEach(el => { el.classList.add("rv"); el.style.transitionDelay = ([...el.parentNode.children].indexOf(el) % 6) * 70 + "ms"; r.observe(el); });
  }

  /* work sessions: 2 per week from 20 Dec 2025, 3 per week from 1 July 2026 (estimate, recomputed at every visit) */
  const sEl = $("sessions");
  if (sEl) {
    const day = 864e5, now = Date.now(), a = Date.UTC(2025, 11, 20), b = Date.UTC(2026, 6, 1);
    const n = Math.floor(Math.max(0, Math.min(now, b) - a) / day * 2 / 7) + Math.floor(Math.max(0, now - b) / day * 3 / 7);
    sEl.dataset.count = n; sEl.textContent = n;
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


  const frame = document.querySelector(".pframe");
  if (frame && !reduce) {
    const track = frame.querySelector(".ptrack");
    [...track.children].forEach(a => { const c = a.cloneNode(true); c.setAttribute("aria-hidden", "true"); c.tabIndex = -1; track.appendChild(c); });
    frame.classList.add("run");
  }
  const mf = $("member-form");
  if (mf) {
    const msg = $("member-msg"), show = t => { msg.hidden = false; msg.textContent = t; msg.scrollIntoView({behavior: reduce ? "auto" : "smooth", block: "center"}); };
    mf.elements["_next"].value = location.origin + location.pathname + "?sent=1";   /* FormSubmit brings the visitor back here */
    if (/[?&]sent=1/.test(location.search)) show("Thank you. Your application has been sent; we will contact you at your institutional e-mail address.");
    mf.addEventListener("submit", e => {
      const total = [...mf.querySelectorAll("input[type=file]")].flatMap(i => [...i.files]).reduce((a, f) => a + f.size, 0);
      if (total > 8 * 1024 * 1024) { e.preventDefault(); show("The files are too large (" + (total / 1048576).toFixed(1) + " MB). The total must stay under 8 MB: compress your documents and try again."); return; }
      mf.elements["_subject"].value = "Membership application: " + mf.elements["name"].value;
      mf.elements["Skills"].value = [...mf.querySelectorAll("[data-skill]:checked")].map(c => c.dataset.skill).concat(mf.elements["Other skills"].value ? [mf.elements["Other skills"].value] : []).join(", ");
    });
  }
  const f = $("contact-form");
  if (f) f.addEventListener("submit", e => {
    e.preventDefault(); if (f.website.value) return;
    const d = new FormData(f), body = "Name: " + d.get("name") + "\nEmail: " + d.get("email") + "\n\n" + d.get("message");
    location.href = "mailto:contactasemds@gmail.com?subject=" + encodeURIComponent(d.get("subject") || "Message from the website") + "&body=" + encodeURIComponent(body);
  });
})();

/* Gallery coverflow: draggable 3D carousel with autoplay (pauses on hover, while dragging and while the viewer is open). The Grid button restores the grid. */
(() => {
  const grid = $("gallery-grid"); if (!grid || !grid.hasAttribute("data-flow")) return;
  const ctl = document.createElement("div"); ctl.className = "gal-ctl";
  ctl.innerHTML = '<button type="button" data-act="prev" aria-label="Previous photo">‹</button><button type="button" data-act="play"></button><button type="button" data-act="next" aria-label="Next photo">›</button><span class="gal-sep"></span><button type="button" data-mode="flow" aria-pressed="true">Coverflow</button><button type="button" data-mode="grid" aria-pressed="false">Grid</button>';
  grid.parentNode.insertBefore(ctl, grid);
  const playBtn = ctl.querySelector("[data-act=play]");
  let mode = "flow", pos = 0, target = 0, raf = 0, timer = 0, playing = !reduce, hover = false, drag = null, moved = false;
  grid.dataset.mode = mode;
  const figs = () => [...grid.querySelectorAll("figure")];
  const wrap = (d, n) => ((d + n / 2) % n + n) % n - n / 2;
  const label = () => { playBtn.textContent = playing ? "Pause" : "Play"; playBtn.setAttribute("aria-label", playing ? "Pause autoplay" : "Start autoplay"); };

  function layout() {
    const f = figs(), n = f.length; if (!n) return;
    if (mode !== "flow") { f.forEach(el => { el.style.transform = el.style.opacity = el.style.zIndex = el.style.filter = el.style.pointerEvents = ""; }); return; }
    const W = f[0].offsetWidth || 300;
    f.forEach((el, i) => {
      const d = wrap(i - pos, n), a = Math.abs(d), s = Math.sign(d);
      const x = s * (Math.min(a, 1) * W * .62 + Math.max(0, a - 1) * W * .2);
      const z = -Math.min(a, 1) * 170 - Math.max(0, a - 1) * 50;
      el.style.transform = "translate(-50%,-50%) translateX(" + x + "px) translateZ(" + z + "px) rotateY(" + (-s * Math.min(a, 1) * 52) + "deg)";
      el.style.opacity = a > 3.2 ? 0 : Math.max(0, 1 - Math.max(0, a - 1.8) * .7);
      el.style.zIndex = 100 - Math.round(a * 10);
      el.style.filter = "brightness(" + (1 - Math.min(a, 1) * .22) + ")";
      el.style.pointerEvents = a > 3.2 ? "none" : "";
    });
  }
  function tick() {
    raf = 0; const diff = target - pos;
    if (reduce || Math.abs(diff) < .002) {
      const n = figs().length; pos = target;
      if (n) { pos = target = ((target % n) + n) % n; }
    } else pos += diff * .12;
    layout(); if (pos !== target) raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (reduce) { tick(); return; } if (!raf) raf = requestAnimationFrame(tick); };
  const go = k => { target = k; kick(); };
  const stop = () => { clearInterval(timer); timer = 0; };
  const start = () => {
    stop(); if (!playing || mode !== "flow" || reduce) return;
    timer = setInterval(() => { if (!hover && !drag && !document.hidden && !document.querySelector(".lb:not([hidden])")) go(Math.round(target) + 1); }, 3200);
  };

  grid.addEventListener("pointerdown", e => { if (mode !== "flow" || e.button) return; drag = {x: e.clientX, t: target}; moved = false; });
  addEventListener("pointermove", e => {
    if (!drag) return; const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 6) { moved = true; grid.classList.add("drag"); }
    if (moved) { target = drag.t - dx / (grid.clientWidth * .16); kick(); }
  });
  const release = () => { if (!drag) return; drag = null; grid.classList.remove("drag"); if (moved) { target = Math.round(target); kick(); setTimeout(() => { moved = false; }, 0); } };
  addEventListener("pointerup", release); addEventListener("pointercancel", release);
  grid.addEventListener("click", e => {
    if (mode !== "flow") return;
    if (moved) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    const fig = e.target.closest("figure"); if (!fig) return;
    const f = figs(), d = wrap(f.indexOf(fig) - Math.round(pos), f.length);
    if (Math.abs(d) >= 1) { e.preventDefault(); e.stopImmediatePropagation(); go(Math.round(pos) + Math.round(d)); start(); }
  }, true);
  grid.addEventListener("mouseenter", () => { hover = true; }); grid.addEventListener("mouseleave", () => { hover = false; });

  ctl.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.act === "prev") { go(Math.round(target) - 1); start(); }
    else if (b.dataset.act === "next") { go(Math.round(target) + 1); start(); }
    else if (b.dataset.act === "play") { playing = !playing; label(); start(); }
    else if (b.dataset.mode) {
      mode = b.dataset.mode; grid.dataset.mode = mode;
      ctl.querySelectorAll("[data-mode]").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
      ctl.classList.toggle("is-grid", mode === "grid"); layout(); start();
    }
  });
  new MutationObserver(layout).observe(grid, {childList: true});
  addEventListener("resize", layout);
  label(); layout(); start();
})();
