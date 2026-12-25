import {on, set, probe, reduced, validName} from "./store.js";

const root = document.querySelector(".hero");
const [form, input, btn, msg, box, canvas] = ["form", "input", "button", ".hero-msg", ".hero-scene", "canvas"].map(s => root.querySelector(s));
const HOLD = 27, LAST = 47, FPS = 24; // two seconds, pawn to queen
let scene = null, visible = true, pos = 0, drawn = -1, token = 0, job = 0, watch;

function draw() {
  if (!scene || pos === drawn) return;
  scene.draw(drawn = pos);
}

/** Play to a frame; resolves early (false) when something else takes over. */
function move(to, fps = FPS, skip = true) {
  const id = ++token;
  return new Promise(done => {
    let last;
    const step = now => {
      if (id !== token) return done(false);
      // A submit must not stall on a scene nobody can see; the first play waits instead.
      if (!scene || reduced() || (skip && !visible)) pos = to;
      else if (visible && last !== undefined) {
        const d = Math.min(now - last, 100) * fps / 1000;
        pos = pos < to ? Math.min(to, pos + d) : Math.max(to, pos - d);
      }
      last = now;
      draw();
      if (pos === to) done(true); else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });
}

// Loaded late and optional: without it (or without WebGL2) the still queen stands in.
async function start() {
  try { scene = (await import("./scene.js")).promotion(canvas); } catch (err) { console.warn("3D scene unavailable:", err); }
  if (!scene) return box.classList.add("is-still");
  new ResizeObserver(() => { scene.resize(); drawn = -1; draw(); }).observe(canvas);
  draw();
  box.classList.add("is-live");
  if (!job) move(LAST, FPS, false);
}
if (!reduced()) {
  if (document.readyState === "complete") start();
  else addEventListener("load", start);
}

new IntersectionObserver(([e]) => { visible = e.intersectionRatio >= .2; }, {threshold: [0, .2]}).observe(box);

// Drag to scrub. Mouse and pen only, so touch scrolling is left alone.
let grab;
box.addEventListener("pointerdown", e => {
  if (e.pointerType === "touch" || e.button || !scene || btn.ariaBusy === "true") return;
  e.preventDefault();
  box.setPointerCapture(e.pointerId);
  token++;
  grab = {x: e.clientX, pos};
});
box.addEventListener("pointermove", e => {
  if (!box.hasPointerCapture(e.pointerId)) return;
  pos = Math.max(0, Math.min(LAST, grab.pos + (e.clientX - grab.x) / box.clientWidth * LAST * 1.6));
  draw();
});

function say(text, error = false, invalid = false) {
  msg.textContent = text;
  msg.classList.toggle("is-error", error);
  input.ariaInvalid = invalid ? "true" : null;
}
const busy = v => { btn.ariaBusy = v ? "true" : null; };

input.addEventListener("input", () => { if (input.ariaInvalid) say(""); });
on((s, changed) => {
  if (!changed.includes("username") || document.activeElement === input) return;
  input.value = s.username;
  if (input.ariaInvalid) say("");
});

form.addEventListener("submit", async e => {
  e.preventDefault();
  const name = input.value.trim(), id = ++job;
  watch?.abort();
  if (!validName(name)) {
    if (btn.ariaBusy) move(0, FPS * 2);
    busy(false);
    say(name ? "Use 3 to 25 letters, numbers, hyphens or underscores." : "Type your chess.com username.", true, true);
    return input.focus();
  }
  say(`Looking up ${name} on chess.com.`);
  busy(true);
  // Anything the visitor does from here on means: leave the page where it is.
  let strayed = false;
  const y = scrollY;
  watch = new AbortController();
  for (const type of ["wheel", "touchmove", "keydown", "pointerdown", "input"])
    addEventListener(type, () => { strayed = true; }, {capture: true, passive: true, signal: watch.signal});

  const answer = probe(name);
  pos = 0;
  await move(HOLD);
  const status = await answer;
  if (id !== job) return;
  await (status === "ok" ? move(LAST) : move(0, FPS * 2));
  if (id !== job) return;
  busy(false);
  if (status === "missing") return say(`No chess.com player called ${name}. Check the spelling.`, true, true);
  if (status !== "ok") return say("chess.com is not answering. Try again in a minute.", true);
  say(`Cards for ${name} are ready.`);
  set({username: name});
  document.dispatchEvent(new CustomEvent("promoted"));
  if (strayed || Math.abs(scrollY - y) > 40) return;
  const studio = document.getElementById("studio");
  studio.focus({preventScroll: true});
  studio.scrollIntoView({behavior: reduced() ? "auto" : "smooth"});
});
