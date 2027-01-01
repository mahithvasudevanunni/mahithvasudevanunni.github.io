/* ===============================================================
   1. YOUR LINKS
   Paste each address between the quotes. Anything left empty
   simply does not appear on the site.
   =============================================================== */
const LINKS = {
  email:    "mahithunni@gmail.com",
  linkedin: "https://www.linkedin.com/in/mahithvasudevanunni",
  github:   "",   // https://github.com/...
  scholar:  ""    // https://scholar.google.com/...
};

const names = { email: "Email", linkedin: "LinkedIn", github: "GitHub", scholar: "Google Scholar" };
document.querySelectorAll("[data-links]").forEach(box => {
  for (const key in LINKS) {
    if (!LINKS[key]) continue;
    const a = document.createElement("a");
    a.href = key === "email" ? "mailto:" + LINKS[key] : LINKS[key];
    a.textContent = names[key];
    box.append(a);
  }
});

/* If a link points at one project (research.html#ipl), open that project. */
function openTarget() {
  const el = location.hash && document.getElementById(location.hash.slice(1));
  if (el && el.tagName === "DETAILS") { el.open = true; el.scrollIntoView(); }
}
addEventListener("hashchange", openTarget);
openTarget();

/* ===============================================================
   2. THE SOFT GLOW
   A wide, blurred patch of warm colour that drifts after the cursor.
   Its colours and size are in style.css, under "#map".
   LAG is how many seconds it takes to follow; larger = softer.
   =============================================================== */
const LAG = 0.55;

const glow = document.getElementById("map");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let goal = { x: innerWidth * .78, y: innerHeight * .3 };   // resting place before the cursor arrives
let mid = { ...goal }, at = { ...goal };                   // eased twice, so it starts and stops gently
let last = 0, running = false;

const place = () => { glow.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%)`; };

/* Moves only while it is catching up with the cursor, then stops completely. */
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const k = 1 - Math.exp(-dt * 2 / LAG);
  mid.x += (goal.x - mid.x) * k; mid.y += (goal.y - mid.y) * k;
  at.x += (mid.x - at.x) * k;    at.y += (mid.y - at.y) * k;
  place();
  if (Math.hypot(goal.x - at.x, goal.y - at.y) > .3) requestAnimationFrame(tick); else running = false;
}
function follow(e) {
  if (still.matches) return;      // stays put for people who have asked for less motion
  goal = { x: e.clientX, y: e.clientY };
  if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
}
addEventListener("pointermove", follow, { passive: true });
addEventListener("pointerdown", follow, { passive: true });
place();
