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
   A wide, blurred patch of white light that drifts after the cursor.
   Its colours and size are in style.css, under "#map".
   LAG is how many seconds it takes to follow; larger = softer.

   Inside the glow is a grid of fine dots, like a printed halftone.
   They are largest near the cursor and shrink to nothing at the edge
   of the glow. No dot is drawn behind text, so reading stays easy.
   For a plain glow with no pattern, set DOT to 0.
   =============================================================== */
const LAG = 0.55;
const DOT = 1.2;         // largest dot radius, in pixels
const SPACING = 18;      // distance between dots
const DOT_COLOUR = "rgba(60, 58, 54, .38)";

const glow = document.getElementById("map");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let goal = { x: innerWidth * .78, y: innerHeight * .3 };   // resting place before the cursor arrives
let mid = { ...goal }, at = { ...goal };                   // eased twice, so it starts and stops gently
let last = 0, running = false;

/* The dots sit on their own canvas, just above the glow. */
const sheet = document.createElement("canvas");
sheet.setAttribute("aria-hidden", "true");
sheet.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none";
glow.after(sheet);
const ink = sheet.getContext("2d");
let W, H, radius, keepClear = [];

/* Note where every line of text (and the photo) is, so the dots can avoid it. */
function findText() {
  keepClear = [];
  const add = (b, pad) => {
    if (b.width && b.bottom > -pad && b.top < H + pad) keepClear.push([b.left - pad, b.top - pad, b.right + pad, b.bottom + pad]);
  };
  const range = document.createRange();
  for (const el of document.querySelectorAll("h1,h2,h3,p,dt,dd,li,summary span,.links a,.top a,.button")) {
    range.selectNodeContents(el);
    for (const b of range.getClientRects()) add(b, 7);
  }
  for (const el of document.querySelectorAll(".photo,.button")) add(el.getBoundingClientRect(), 10);
}

function drawDots() {
  ink.clearRect(0, 0, W, H);
  if (!DOT) return;
  ink.fillStyle = DOT_COLOUR;
  const top = Math.max(0, at.y - radius), bottom = Math.min(H, at.y + radius);
  const left = Math.max(0, at.x - radius), right = Math.min(W, at.x + radius);
  const shift = ((-scrollY % SPACING) + SPACING) % SPACING;      // dots scroll with the page
  const near = keepClear.filter(b => b[0] < right && b[2] > left && b[1] < bottom && b[3] > top);
  ink.beginPath();
  for (let y = Math.floor(top / SPACING) * SPACING + shift; y <= bottom; y += SPACING)
    for (let x = Math.floor(left / SPACING) * SPACING + SPACING / 2; x <= right; x += SPACING) {
      const d = Math.hypot(x - at.x, y - at.y) / radius;
      if (d >= 1) continue;
      const size = DOT * (1 - d * d * (3 - 2 * d));              // smooth fall-off
      if (size < .15 || near.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3])) continue;
      ink.moveTo(x + size, y); ink.arc(x, y, size, 0, 7);
    }
  ink.fill();
}

function measure() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight; radius = glow.offsetWidth * .4;
  sheet.width = W * dpr; sheet.height = H * dpr;
  ink.setTransform(dpr, 0, 0, dpr, 0, 0);
  findText(); drawDots();
}

const place = () => { drawDots(); glow.style.transform = `translate(${at.x}px, ${at.y}px) translate(-50%, -50%)`; };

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
const refresh = () => { findText(); drawDots(); };
addEventListener("resize", measure);
addEventListener("scroll", refresh, { passive: true });
document.addEventListener("toggle", refresh, true);
document.fonts?.ready.then(refresh);
addEventListener("load", refresh);
measure(); place();
