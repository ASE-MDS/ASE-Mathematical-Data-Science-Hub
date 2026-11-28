// ===============================
// Mobile Navigation
// ===============================

const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", () => {

    navLinks.classList.toggle("show");

});


// ===============================
// Latest News carousel (auto-rotating)
// ===============================
document.querySelectorAll(".news-carousel").forEach((carousel) => {

    const track  = carousel.querySelector(".news-track");
    const slides = Array.from(carousel.querySelectorAll(".news-slide"));
    const dotBox = carousel.querySelector(".news-dots");
    const prev   = carousel.querySelector(".news-prev");
    const next   = carousel.querySelector(".news-next");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let index = 0;
    let timer = null;

    const dots = slides.map((_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", "Go to news " + (i + 1));
        dot.addEventListener("click", () => { go(i); restart(); });
        dotBox.appendChild(dot);
        return dot;
    });

    function go(i) {
        index = (i + slides.length) % slides.length;
        track.style.transform = "translateX(-" + (index * 100) + "%)";
        dots.forEach((d, k) => d.classList.toggle("active", k === index));
        slides.forEach((s, k) => s.setAttribute("aria-hidden", k === index ? "false" : "true"));
    }

    function stop()    { clearInterval(timer); timer = null; }
    function start()   { if (reduce || slides.length < 2) return; stop(); timer = setInterval(() => go(index + 1), 5000); }
    function restart() { stop(); start(); }

    prev.addEventListener("click", () => { go(index - 1); restart(); });
    next.addEventListener("click", () => { go(index + 1); restart(); });

    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", start);
    carousel.addEventListener("focusin", stop);
    carousel.addEventListener("focusout", start);

    go(0);
    start();
});
