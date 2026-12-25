import {state, on, set, probe, validName, DEFAULTS} from "./store.js";

const root = document.getElementById("inspector");
const $ = s => root.querySelector(s), $$ = s => root.querySelectorAll(s);
const user = $("#insp-user"), tz = $("#insp-tz"), radius = $("#insp-radius"), reset = $(".reset");

const say = (input, text, bad = false) => {
  const msg = $(`#${input.id}-msg`);
  msg.textContent = text; msg.classList.toggle("bad", bad);
  input.setAttribute("aria-invalid", bad);
};

// Player: dirty = typed but not yet submitted; seq drops probes that answer late.
let timer, seq = 0, dirty = false;
const drop = () => { clearTimeout(timer); seq++; dirty = false; };
async function commit() {
  if (!dirty) return;
  drop();
  const name = user.value.trim(), n = seq;
  if (name === state.username) return say(user, "");
  if (!validName(name)) return say(user, name ? "Use 3 to 25 letters, numbers, _ or -." : "Enter a chess.com username.", true);
  say(user, "Checking chess.com…");
  const found = await probe(name);
  if (n !== seq) return;
  if (found === "missing") return say(user, "No such chess.com player. Check spelling.", true);
  say(user, "");
  set({username: name});
}
user.addEventListener("input", () => { drop(); dirty = true; say(user, ""); timer = setTimeout(commit, 700); });
user.addEventListener("keydown", e => { if (e.key === "Enter") commit(); });
user.addEventListener("blur", () => {
  commit();
  // an untouched field catches up with a change made while it had focus
  if (user.getAttribute("aria-invalid") !== "true" && !$("#insp-user-msg").textContent) user.value = state.username;
});

for (const name of ["theme", "board"])
  for (const r of $$(`[name=insp-${name}]`)) r.addEventListener("change", () => set({[name]: r.value}));
for (const c of $$("[data-key]")) c.addEventListener("change", () => set({[c.dataset.key]: c.checked}));
const chips = [...$$("[data-mode]")];
for (const c of chips) c.addEventListener("change", () => set({hide: chips.filter(x => !x.checked).map(x => x.dataset.mode)}));

const corner = v => { $("output").textContent = `${v} px`; $(".line rect").setAttribute("rx", v); };
radius.addEventListener("input", () => corner(radius.value));
// set() only on release: each value reloads the card and rewrites the address bar
radius.addEventListener("change", () => set({radius: Number(radius.value)}));

for (const z of new Set(["UTC", ...Intl.supportedValuesOf("timeZone")])) $("#insp-zones").append(new Option(z));
const zoneOk = z => {
  if (!/^[A-Za-z0-9_/+-]{1,64}$/.test(z)) return false; // same rule as the server
  try { new Intl.DateTimeFormat("en", {timeZone: z}); return true; } catch { return false; }
};
const showZone = () => { tz.value = state.tz; say(tz, ""); };
tz.addEventListener("input", () => say(tz, ""));
tz.addEventListener("change", () => {
  const z = tz.value.trim();
  if (!zoneOk(z)) return say(tz, "Unknown zone. Try one like Europe/Berlin.", true);
  say(tz, ""); set({tz: z});
});
$(".mine").addEventListener("click", () => { set({tz: DEFAULTS.tz}); showZone(); });

const RESET = Object.keys(DEFAULTS).filter(k => k !== "username" && k !== "card");
const same = k => String([DEFAULTS[k]].flat().sort()) === String([state[k]].flat().sort());
reset.addEventListener("click", () => {
  set(Object.fromEntries(RESET.filter(k => !same(k)).map(k => [k, structuredClone(DEFAULTS[k])])));
  showZone();
});

// Which options the chosen card really draws (see src/cards.js).
function note(key, card, sizes) {
  $(`[data-note=${key}]`).textContent = state.card !== card ? "Not used by this card" : sizes.includes(state.size) ? "" : `Not shown at size ${state.size.toUpperCase()}`;
}

on((s, changed) => {
  if (changed.includes("username") && document.activeElement !== user) { drop(); user.value = s.username; say(user, ""); }
  for (const name of ["theme", "board"]) for (const r of $$(`[name=insp-${name}]`)) r.checked = r.value === s[name];
  for (const c of $$("[data-key]")) c.checked = s[c.dataset.key];
  for (const c of chips) c.checked = !s.hide.includes(c.dataset.mode);
  const dark = s.theme === "dark";
  $("[data-key=swap]").disabled = dark;
  $("#insp-swap-why").textContent = dark ? "Off: the theme is already dark" : "Adds a dark copy to the code";
  note("board", "replay", ["m", "l"]);
  note("hide", "profile", ["s", "m", "l"]);
  note("avatar", "profile", ["m"]);
  radius.value = s.radius; corner(s.radius);
  if (changed.includes("tz")) showZone();
  reset.setAttribute("aria-disabled", RESET.every(same));
});
