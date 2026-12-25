import {state, on, set, cardUrl, paired, show, SIZE} from "./store.js";

const root = document.getElementById("stage");
const sheet = root.querySelector(".stage-sheet"), range = root.querySelector(".stage-range");
const sides = [...root.querySelectorAll(".stage-side")], imgs = sides.map(s => s.querySelector("img"));
const radios = [...root.querySelectorAll("[name=stage-size]")], link = root.querySelector(".stage-foot a");

function load() {
  const themes = paired() ? ["light", "dark"] : [state.theme];
  themes.forEach((theme, i) => {
    imgs[i].dataset.alt = `${state.card[0].toUpperCase() + state.card.slice(1)} chess.com card for ${state.username}, ${theme} theme`;
    show(imgs[i], cardUrl({theme}));
  });
}

for (const img of imgs) {
  [img.width, img.height] = SIZE[state.size];
  // Size and alt change with the picture, so the old card is never stretched or mislabelled.
  img.addEventListener("load", () => {
    img.width = img.naturalWidth; img.height = img.naturalHeight;
    img.style.setProperty("--w", `${img.naturalWidth}px`);
    img.alt = img.dataset.alt;
    if (img.dataset.settle) { delete img.dataset.settle; img.classList.add("settle"); }
  });
  img.addEventListener("animationend", () => img.classList.remove("settle"));
  img.style.setProperty("--w", `${img.width}px`);
}

function cut() {
  sheet.style.setProperty("--v", range.value / 100);
  range.setAttribute("aria-valuetext", `${Math.round(range.value)}% light, ${100 - Math.round(range.value)}% dark`);
}
range.addEventListener("input", cut);
cut();
for (const r of radios) r.addEventListener("change", () => set({size: r.value}));
root.querySelector(".stage-fail button").addEventListener("click", load);

let timer, first = true;
on((s, changed) => {
  const two = paired();
  sheet.classList.toggle("paired", two);
  range.hidden = !two;
  sides[1].hidden = !two;
  sides[0].classList.toggle("is-dark", s.theme === "dark");
  for (const r of radios) r.checked = r.value === s.size;
  link.href = cardUrl();
  const now = first || changed.includes("card");
  if (!first && now) for (const img of imgs) { img.classList.remove("settle"); img.dataset.settle = "1"; }
  first = false;
  if (!two) delete imgs[1].dataset.settle; // or it would replay on the next tweak that shows it
  clearTimeout(timer);
  if (now) load(); else timer = setTimeout(load, 250);
});
