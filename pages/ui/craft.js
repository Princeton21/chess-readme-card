import {reduced} from "./store.js";

const root = document.querySelector(".craft"), turn = root.querySelector(".craft-turn"), still = turn.querySelector("img"),
  canvas = turn.querySelector("canvas"), label = root.querySelector(".craft-range"), range = label.querySelector("input");
let king = null, angle = 0, raf = 0, drag = null, touched = false;

// borrow the picker's sprites rather than send them twice; without one the CSS draws a height rule
for (const plot of root.querySelectorAll(".craft-plot")) {
  const sprite = document.querySelector(`.picker input[value="${plot.dataset.card}"] + img`);
  if (sprite) plot.append(Object.assign(new Image(160, 240), {src: sprite.src, alt: ""}));
}

const wrap = d => ((d % 360) + 360) % 360;
function draw() {
  const deg = Math.round(wrap(angle)) % 360;
  range.value = deg;
  range.setAttribute("aria-valuetext", `${deg} degrees`);
  canvas.hidden = false;
  turn.classList.add("live");
  king.draw(wrap(angle));
}

const halt = () => { cancelAnimationFrame(raf); touched = true; };
still.addEventListener("error", () => { still.hidden = true; });
if (still.complete && !still.naturalWidth && still.currentSrc) still.hidden = true; // failed before this module ran

// without WebGL2 or the module, the still image stays and there is nothing to turn
async function load() {
  try {
    canvas.hidden = false; // the renderer may measure the canvas
    king = (await import("./scene.js")).piece(canvas, "K");
  } catch { king = null; }
  canvas.hidden = true;
  if (!king) return;
  if (!reduced()) angle = -90; // so the invitation ends face on, where the cross reads
  turn.classList.add("ready");
  label.classList.add("on");
  new ResizeObserver(() => {
    canvas.hidden = false;
    king.resize();
    if (!reduced() || touched) draw(); else canvas.hidden = true;
  }).observe(turn);
  seen.observe(turn);
}

turn.addEventListener("pointerdown", e => {
  if (e.button || !king) return;
  halt();
  turn.setPointerCapture(e.pointerId);
  turn.classList.add("drag");
  drag = {x: e.clientX, t: e.timeStamp, v: 0};
});
turn.addEventListener("pointermove", e => {
  if (!drag) return;
  const d = (e.clientX - drag.x) * 360 / turn.clientWidth, dt = Math.max(1, e.timeStamp - drag.t);
  angle += d;
  drag = {x: e.clientX, t: e.timeStamp, v: .7 * d / dt + .3 * drag.v};
  draw();
});
function release(e) {
  if (!drag) return;
  let v = e.type === "pointerup" && e.timeStamp - drag.t < 80 && !reduced() ? drag.v : 0, last = performance.now();
  drag = null;
  turn.classList.remove("drag");
  const spin = now => {
    const dt = Math.max(0, now - last);
    last = now;
    angle += v * dt;
    v *= Math.exp(-dt / 325);
    draw();
    if (Math.abs(v) > .02) raf = requestAnimationFrame(spin);
  };
  if (v) raf = requestAnimationFrame(spin);
}
turn.addEventListener("pointerup", release);
turn.addEventListener("pointercancel", release);
const turnTo = deg => { halt(); angle = deg; draw(); };
range.addEventListener("input", () => turnTo(Number(range.value)));
// native ranges stop at the ends; the king goes round
range.addEventListener("keydown", e => {
  const step = {ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5}[e.key];
  if (!step) return;
  e.preventDefault();
  turnTo(wrap(Number(range.value) + step));
});

const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); load(); } }, {rootMargin: "800px"});
near.observe(turn);

// one slow quarter turn on first sight, as the invitation to drag
const seen = new IntersectionObserver(([e]) => {
  if (!e.isIntersecting) return;
  seen.disconnect();
  if (reduced() || touched) return;
  const t0 = performance.now();
  const step = now => {
    const t = Math.min(1, Math.max(0, now - t0) / 1800);
    angle = -90 * (1 - t) ** 4;
    draw();
    if (t < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}, {threshold: .6});
