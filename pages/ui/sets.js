import {state, on, set, cardUrl, paired, SIZE, show, copy} from "./store.js";
import {setSnippet} from "./set-snippet.js";

const root = document.getElementById("sets"), status = root.querySelector(".sets-status");
const dark = matchMedia("(prefers-color-scheme: dark)"), seen = new Set();
const draw = b => show(b.firstElementChild, cardUrl({card: b.dataset.card, size: b.dataset.size, theme: dark.matches ? "dark" : "light"}));
const snippet = box => setSnippet(
  [...box.querySelectorAll(".sets-row")].map(r => [...r.children].map(b => [b.dataset.card, b.dataset.size])),
  {user: state.username, url: (card, size, theme) => cardUrl({card, size, theme}), theme: state.theme, paired: paired()});

const near = new IntersectionObserver(es => {
  for (const e of es) if (e.isIntersecting) { near.unobserve(e.target); seen.add(e.target); draw(e.target); }
}, {rootMargin: "600px 0px"});

for (const b of root.querySelectorAll(".sets-card")) {
  const img = b.firstElementChild;
  [img.width, img.height] = SIZE[b.dataset.size];
  near.observe(b);
  b.addEventListener("click", () => {
    set({card: b.dataset.card, size: b.dataset.size});
    if (location.hash === "#studio") document.getElementById("studio").scrollIntoView();
    else location.hash = "studio";
  });
}

for (const btn of root.querySelectorAll(".sets-copy")) {
  const box = btn.closest(".sets-set"), code = box.querySelector("textarea");
  let timer;
  btn.addEventListener("click", async () => {
    const text = snippet(box), ok = await copy(text);
    code.hidden = ok; code.value = ok ? "" : text;
    if (!ok) code.select();
    btn.textContent = ok ? "Copied" : "Copy blocked";
    status.textContent = ok ? "Set copied" : "The browser blocked copying. The code is selected below; copy it with your keyboard.";
    clearTimeout(timer);
    timer = setTimeout(() => { btn.textContent = "Copy this set"; status.textContent = ""; }, 1800);
  });
}

on(() => {
  for (const b of root.querySelectorAll(".sets-card")) b.firstElementChild.alt = `${b.dataset.card} card for ${state.username}`;
  seen.forEach(draw);
  for (const code of root.querySelectorAll("textarea:not([hidden])")) code.value = snippet(code.closest(".sets-set"));
});
dark.addEventListener("change", () => seen.forEach(draw));
