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
   2. THE CONTOUR LINES
   Plain version: imagine a gentle landscape seen from above, drawn
   as contour lines. The cursor lifts a soft hill, and the lines flow
   around it. When the cursor rests, everything settles and stops.

   Technical version: a height field (slow sine waves plus a Gaussian
   centred on the eased cursor), contoured with marching squares.
   =============================================================== */
const CELL = 7;          // sampling grid in pixels; smaller = finer curves, more work
const GAP = 0.3;         // height between two lines; larger = fewer lines
const HILL = 1.9;        // how high the cursor lifts the landscape
const SPREAD = 150;      // how wide that hill is, in pixels
const LAG = 0.38;        // seconds the hill takes to follow you; larger = softer
const DRIFT = 0.35;      // how much the landscape shifts while you move

const canvas = document.getElementById("map");
const ctx = canvas.getContext("2d");
const veil = document.createElement("canvas");   // small, blurry picture of where the text is
const still = matchMedia("(prefers-reduced-motion: reduce)");

let W, H, cols, rows, field, colour = {};
let goal = null;                 // where the cursor is
let mid = null, at = null;       // eased twice, so the hill starts and stops gently
let time = 0, energy = 0, last = 0, running = false;

function measure() {
  const css = getComputedStyle(document.documentElement);
  colour = { line: css.getPropertyValue("--gold-pale").trim(), accent: css.getPropertyValue("--gold").trim() };
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  cols = Math.ceil(W / CELL) + 1; rows = Math.ceil(H / CELL) + 1;
  field = new Float32Array(cols * rows);
  if (!goal) { goal = { x: W * .84, y: H * .34 }; mid = { ...goal }; at = { ...goal }; }
  findText(); draw();
}

/* Mark the text areas at 1/20 size. Stretching that back up gives soft edges. */
function findText() {
  const k = 20;
  veil.width = Math.ceil(W / k); veil.height = Math.ceil(H / k);
  const v = veil.getContext("2d");
  for (const el of document.querySelectorAll("h1,h2,h3,p,dt,dd,li,summary,.links,.top a,.button")) {
    const b = el.getBoundingClientRect();
    if (b.width && b.bottom > 0 && b.top < H)
      v.fillRect((b.left - 8) / k, (b.top - 4) / k, (b.width + 16) / k, (b.height + 8) / k);
  }
  // Around the portrait the lines fade out gradually, so none run straight into its edge.
  const photo = document.querySelector(".photo");
  if (photo) {
    const b = photo.getBoundingClientRect();
    v.globalAlpha = .3;
    for (let pad = 75; pad >= 5; pad -= 10)
      v.fillRect((b.left - pad) / k, (b.top - pad) / k, (b.width + 2 * pad) / k, (b.height + 2 * pad) / k);
    v.globalAlpha = 1;
  }
}

function shapeLandscape() {
  const s2 = 2 * SPREAD * SPREAD, t = time;
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
    const x = c * CELL, y = r * CELL, dx = x - at.x, dy = y - at.y;
    field[i] = .62 * Math.sin(x * .0042 + t) + .55 * Math.sin(y * .0051 - t * .8 + 1)
             + .42 * Math.sin((x + y) * .0034 + t * .6 + 2) + .25 * Math.sin((x - 1.6 * y) * .0058 - t)
             + HILL * Math.exp(-(dx * dx + dy * dy) / s2);
  }
}

/* Marching squares: walk every cell and join the points where a level crosses its sides. */
function contours() {
  const path = new Path2D();
  for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
    const i = r * cols + c, x = c * CELL, y = r * CELL;
    const a = field[i], b = field[i + 1], d = field[i + cols + 1], e = field[i + cols];
    const top = Math.max(a, b, d, e);
    for (let L = Math.ceil(Math.min(a, b, d, e) / GAP) * GAP; L < top; L += GAP) {
      const p = [];
      if ((a < L) !== (b < L)) p.push(x + CELL * (L - a) / (b - a), y);
      if ((b < L) !== (d < L)) p.push(x + CELL, y + CELL * (L - b) / (d - b));
      if ((e < L) !== (d < L)) p.push(x + CELL * (L - e) / (d - e), y + CELL);
      if ((a < L) !== (e < L)) p.push(x, y + CELL * (L - a) / (e - a));
      for (let k = 0; k + 3 < p.length; k += 4) { path.moveTo(p[k], p[k + 1]); path.lineTo(p[k + 2], p[k + 3]); }
    }
  }
  return path;
}

function draw() {
  shapeLandscape();
  const path = contours();
  ctx.clearRect(0, 0, W, H);
  ctx.lineCap = "round";
  ctx.lineWidth = 1; ctx.strokeStyle = colour.line; ctx.stroke(path);

  // The same lines again in deeper gold, fading out with distance from the cursor.
  const g = ctx.createRadialGradient(at.x, at.y, 0, at.x, at.y, SPREAD * 2.1);
  g.addColorStop(0, colour.accent); g.addColorStop(.35, colour.accent + "b0"); g.addColorStop(1, colour.accent + "00");
  ctx.lineWidth = 1.3; ctx.strokeStyle = g; ctx.stroke(path);

  // Quieten everything behind the text.
  ctx.globalCompositeOperation = "destination-out"; ctx.globalAlpha = .85;
  ctx.drawImage(veil, 0, 0, W, H);
  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
}

/* Animate only while something is moving, then stop completely. */
function tick(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  const k = 1 - Math.exp(-dt * 2 / LAG);
  mid.x += (goal.x - mid.x) * k; mid.y += (goal.y - mid.y) * k;
  at.x += (mid.x - at.x) * k;    at.y += (mid.y - at.y) * k;
  const gap = Math.hypot(goal.x - at.x, goal.y - at.y);
  energy += (Math.min(1, gap / 120) - energy) * (1 - Math.exp(-dt * 1.6));
  time += energy * DRIFT * dt;
  draw();
  if (gap > .2 || energy > .01) requestAnimationFrame(tick); else running = false;
}
function follow(e) {
  goal = { x: e.clientX, y: e.clientY };
  if (still.matches) { mid = { ...goal }; at = { ...goal }; draw(); return; }
  if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
}

const refresh = () => { findText(); if (!running) draw(); };
addEventListener("pointermove", follow, { passive: true });
addEventListener("pointerdown", follow, { passive: true });
addEventListener("resize", measure);
addEventListener("scroll", refresh, { passive: true });
document.addEventListener("toggle", refresh, true);
document.fonts?.ready.then(refresh);
measure();
