import {on, set} from "./store.js";

const root = document.getElementById("picker");
root.addEventListener("change", e => set({card: e.target.value}));
on(({card}) => {
  root.querySelector(`input[value="${card}"]`).checked = true;
  for (const p of root.querySelectorAll(".picker-about p")) p.classList.toggle("picker-on", p.id === `picker-${card}`);
});
