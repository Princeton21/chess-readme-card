import {THEMES, BOARDS} from "../themes.js";
import {MODES} from "../derive.js";

const swatch = t => `<svg viewBox="0 0 56 36" width="56" height="36" aria-hidden="true"><rect x=".5" y=".5" width="55" height="35" rx="5" fill="${t.bg}" stroke="${t.edge}"/>`
  + `<rect x="8" y="8" width="26" height="4" rx="2" fill="${t.ink}"/><rect x="8" y="16" width="16" height="3" rx="1.5" fill="${t.sub}"/><rect x="8" y="25" width="40" height="4" rx="2" fill="${t.g}"/></svg>`;
const DARK_SQUARES = Array.from({length: 8}, (_, i) => `M${(i % 2) * 2 + 1 - (i >> 1) % 2} ${i >> 1}h1v1h-1z`).join("");
const mini = b => `<svg viewBox="0 0 4 4" width="32" height="32" aria-hidden="true" shape-rendering="crispEdges"><rect width="4" height="4" fill="${b.L}"/><path fill="${b.D}" d="${DARK_SQUARES}"/></svg>`;
const radios = (name, options, art) => Object.entries(options).map(([k, v]) =>
  `<label class="pick"><input type="radio" name="insp-${name}" value="${k}">${art(v)}<span>${v.name}</span></label>`).join("");
const toggle = (key, label) => `<label class="row"><span>${label}</span><span class="note" data-note="${key}"></span><input type="checkbox" role="switch" data-key="${key}"></label>`;
const legend = (label, key) => `<legend><span>${label}</span>${key ? `<span class="note" data-note="${key}"></span>` : ""}</legend>`;

export const INSPECTOR_HTML = `<div class="inspector" id="inspector" role="group" aria-label="Card options">
<div class="field"><label class="title" for="insp-user">Player</label>
<input type="text" id="insp-user" maxlength="25" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go" aria-describedby="insp-user-msg">
<p class="msg" id="insp-user-msg" aria-live="polite"></p></div>
<fieldset>${legend("Theme")}<div class="picks two">${radios("theme", {light: THEMES.light, dark: THEMES.dark}, swatch)}</div></fieldset>
<label class="row swap"><span>Switch to dark in GitHub dark mode<span class="note" id="insp-swap-why"></span></span><input type="checkbox" role="switch" data-key="swap" aria-describedby="insp-swap-why"></label>
<fieldset>${legend("Board", "board")}<div class="picks">${radios("board", BOARDS, mini)}</div></fieldset>
<fieldset>${legend("Time controls", "hide")}<div class="chips">${MODES.map(([k, label]) =>
  `<label class="chip"><input type="checkbox" data-mode="${k}"><span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${label}</span></label>`).join("")}</div></fieldset>
<div class="switches">${toggle("avatar", "Photo")}${toggle("animations", "Animation")}</div>
<div class="field"><label class="title" for="insp-radius"><span>Corner radius</span><output for="insp-radius" aria-hidden="true"></output></label>
<div class="line"><svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><rect x="4" y="4" width="60" height="60" fill="none" stroke="currentColor" stroke-width="2"/></svg><input type="range" id="insp-radius" min="0" max="20" step="1"></div></div>
<div class="field"><label class="title" for="insp-tz">Time zone</label>
<div class="line"><input type="text" id="insp-tz" list="insp-zones" maxlength="64" autocomplete="off" autocapitalize="none" spellcheck="false" aria-describedby="insp-tz-msg"><button type="button" class="btn mine">Use mine</button></div>
<datalist id="insp-zones"></datalist>
<p class="msg" id="insp-tz-msg" aria-live="polite"></p></div>
<button type="button" class="btn reset">Reset options</button>
</div>`;
