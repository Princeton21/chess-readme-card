// Builder page served at "/". Plain HTML + separate CSS/JS so the page CSP needs no 'unsafe-inline'.
// A chess-app lobby: charcoal (or white) ground, panels, one green action colour, the cards' own sans.
import {THEMES, BOARDS} from "./themes.js";
import {CARDS} from "./cards.js";
import {MODES} from "./derive.js";
import {SPRITES} from "./sprites.js";

const opt = (v, l, sel) => `<option value="${v}"${sel ? " selected" : ""}>${l}</option>`;

export const PAGE_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Promote · chess.com cards</title><meta name="description" content="Stat cards with 3D pieces for chess.com players, for your GitHub profile README.">
<link rel="stylesheet" href="/app.css"></head>
<body>
<header class="top"><img class="mark" src="${SPRITES.wK}" alt="" width="52" height="78"><div><h1>Promote</h1>
<p>Your chess.com games as cards for your GitHub README: ratings and accuracy, 64 days of play, your best win, how you checkmate, when you win, and your grades. Set one up, copy one block.</p></div></header>
<main class="lobby">
<form class="panel entry" id="cfg" autocomplete="off" aria-labelledby="eh">
<h2 id="eh">Set up a card</h2>
<label for="u">chess.com username<input id="u" value="Princeton21" maxlength="25" spellcheck="false" aria-describedby="uerr"></label>
<p class="err" id="uerr" hidden>Use 3 to 25 letters, digits, _ or -.</p>
<label for="card">Card<select id="card">${Object.entries(CARDS).map(([k, c], i) => opt(k, c.name, !i)).join("")}</select></label>
<div class="pair"><label for="size">Size<select id="size">${opt("s", "Small")}${opt("m", "Medium", true)}${opt("l", "Large")}</select></label>
<label for="theme">Theme<select id="theme">${Object.entries(THEMES).map(([k, t]) => opt(k, t.name, k === "light")).join("")}</select></label></div>
<label for="board">Board<select id="board">${Object.entries(BOARDS).map(([k, b], i) => opt(k, b.name, !i)).join("")}</select></label>
<label class="ck"><input type="checkbox" id="dark" checked> Switch to the dark card in GitHub dark mode</label>
<label for="tz">Time zone<input id="tz" value="Asia/Kolkata" maxlength="64" spellcheck="false"></label>
<fieldset><legend>Show</legend>${MODES.map(([k, l]) => `<label class="ck"><input type="checkbox" data-mode="${k}"${k === "daily" ? "" : " checked"}> ${l}</label>`).join("")}
<label class="ck"><input type="checkbox" id="avatar" checked> Photo</label><label class="ck"><input type="checkbox" id="anim" checked> Animation</label></fieldset>
<label for="radius">Corner radius<input type="range" id="radius" min="0" max="20" value="10"></label>
<button type="button" class="btn" id="share">Copy link to this setup</button>
</form>
<section class="panel preview" aria-labelledby="ph">
<h2 id="ph">Preview</h2>
<div class="stages"><figure class="stage gl" id="sl"><img id="pl" alt="Card preview on GitHub's light theme"><figcaption>On GitHub light</figcaption></figure>
<figure class="stage gd" id="sd"><img id="pd" alt="Card preview on GitHub's dark theme"><figcaption>On GitHub dark</figcaption></figure></div>
</section>
<section class="panel out" aria-labelledby="oh"><h2 id="oh">Copy into your README</h2>
<div class="snip"><div class="snip-h"><h3>README block</h3><button type="button" class="btn go" data-copy="omd">Copy</button></div><pre><code id="omd"></code></pre></div>
<div class="snip"><div class="snip-h"><h3>Or self-host with the GitHub Action</h3><button type="button" class="btn" data-copy="oya">Copy</button></div><pre><code id="oya"></code></pre></div>
<p class="status" id="status" role="status" aria-live="polite"></p>
</section>
<section class="panel gallery" aria-labelledby="gh"><div class="gh"><h2 id="gh">All six cards</h2><span>Select one to use it</span></div><div class="grid" id="gal"></div></section>
</main>
<footer><p>Unofficial; not affiliated with chess.com. Data from the chess.com Published-Data API, refreshed about every 6 hours. Pieces rendered in Blender; knight outline after the Cburnett set (BSD licence).</p></footer>
<script src="/app.js"></script></body></html>`;

export const PAGE_CSS = `:root{--bg:#F2F0EB;--panel:#FFFFFF;--well:#F7F6F2;--edge:#E3E0D8;--ink:#1F1D1A;--sub:#615C55;--g:#4F7A30;--onG:#FFFFFF;--hi:#D6E8C3;--r:#B23A28;color-scheme:light}
@media (prefers-color-scheme:dark){:root{--bg:#1B1A18;--panel:#262421;--well:#201F1C;--edge:#3A3733;--ink:#F2F0EB;--sub:#A39E94;--g:#86B05A;--onG:#15140F;--hi:#3C4A2C;--r:#E0634F;color-scheme:dark}}
*{box-sizing:border-box;min-width:0}
html{background:var(--bg)}
body{margin:0;padding:clamp(20px,3vw,40px) max(16px,4vw);background:var(--bg);color:var(--ink);font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Ubuntu,"Helvetica Neue",Arial,sans-serif;font-variant-numeric:tabular-nums;caret-color:var(--g);accent-color:var(--g)}
::selection{background:var(--hi);color:var(--ink)}
:focus-visible{outline:2px solid var(--g);outline-offset:3px}
.top{max-width:1240px;margin:0 auto clamp(20px,3vw,32px);display:flex;gap:18px;align-items:center}
.mark{width:52px;height:78px;flex:none;filter:drop-shadow(0 4px 6px rgb(0 0 0/.3))}
h1{font-size:clamp(2.25rem,5vw,3.25rem);font-weight:800;letter-spacing:-.03em;line-height:1.05;margin:0}
.top p{margin:6px 0 0;max-width:58ch;color:var(--sub);font-size:17px}
h2{font-size:18px;font-weight:700;margin:0 0 14px;letter-spacing:-.01em}
h3{font-size:15px;font-weight:700;margin:0}
.lobby{display:grid;gap:clamp(16px,2vw,24px);max-width:1240px;margin:0 auto clamp(20px,3vw,32px);grid-template-areas:"prev" "entry" "out" "gal"}
@media (min-width:980px){.lobby{grid-template-columns:330px minmax(0,1fr);grid-template-areas:"entry prev" "entry out" "gal gal";align-items:start}}
.panel{background:var(--panel);border:1px solid var(--edge);border-radius:12px;padding:20px clamp(16px,2vw,24px) 22px;box-shadow:0 1px 2px rgb(0 0 0/.06),0 6px 18px rgb(0 0 0/.06)}
.entry{grid-area:entry;display:grid;gap:14px}.entry h2{margin:0}.preview{grid-area:prev}.out{grid-area:out}.gallery{grid-area:gal}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}
label{display:grid;gap:6px;font-size:14px;font-weight:600;color:var(--sub)}
input,select{font-size:16px;font-family:inherit;font-weight:400;color:var(--ink);background:var(--well);border:1px solid var(--edge);border-radius:8px;padding:9px 11px;min-height:44px;transition:border-color .16s cubic-bezier(.16,1,.3,1)}
input:hover,select:hover{border-color:var(--sub)}
input[aria-invalid=true]{border-color:var(--r)}
input[type=checkbox]{min-height:0;width:18px;height:18px;margin:0}
input[type=range]{padding:0;border:0;background:none;min-height:28px}
.ck{display:flex;align-items:center;gap:9px;font-size:15px;font-weight:400;color:var(--ink)}
fieldset{border:0;border-top:1px solid var(--edge);padding:12px 0 0;margin:0;display:flex;flex-wrap:wrap;gap:8px 18px}
legend{float:left;width:100%;font-size:14px;font-weight:600;color:var(--sub);margin-bottom:4px}
.err{color:var(--r);font-weight:600;margin:-6px 0 0;font-size:14px}
.btn{font:inherit;font-size:15px;font-weight:700;color:var(--ink);background:var(--well);border:1px solid var(--edge);border-radius:8px;padding:8px 16px;min-height:42px;cursor:pointer;transition:background-color .16s cubic-bezier(.16,1,.3,1),filter .16s cubic-bezier(.16,1,.3,1)}
.btn:hover{background:var(--hi)}
.btn.go{background:var(--g);border-color:var(--g);color:var(--onG)}
.btn.go:hover{filter:brightness(1.08)}
.btn:active{transform:translateY(1px)}
.stages{display:grid;gap:12px}
.stage{margin:0;padding:16px;display:grid;gap:10px;justify-items:center;border-radius:8px}
.stage.gl{background:#fff;color:#59636e}.stage.gd{background:#0d1117;color:#9198a1}
[hidden]{display:none!important}
.stage img{max-width:100%;height:auto;transition:opacity .25s cubic-bezier(.16,1,.3,1)}
.stage figcaption{font-size:13px;font-weight:600}
.loading img{opacity:.45}
.snip+.snip{border-top:1px solid var(--edge);padding-top:14px;margin-top:16px}
.snip-h{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px}
pre{overflow-x:auto;background:var(--well);border-radius:8px;padding:12px 14px;font:13px/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;margin:0;scrollbar-color:var(--sub) transparent}
.status{min-height:1.5em;margin:10px 0 0;color:var(--sub);font-size:14px}
.gh{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap;margin-bottom:14px}.gh h2{margin:0}.gh span{color:var(--sub);font-size:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,330px),1fr));gap:18px}
.grid button{font:inherit;color:var(--ink);background:none;border:0;padding:0;cursor:pointer;text-align:left;display:grid;gap:8px;transition:transform .18s cubic-bezier(.16,1,.3,1)}
.grid button:hover{transform:translateY(-2px)}
.grid img{width:100%;height:auto;display:block;border-radius:10px}
.grid span{font-size:14px;font-weight:600}
.grid [aria-pressed=true] span{color:var(--g)}
.grid [aria-pressed=true] img{outline:2px solid var(--g);outline-offset:3px}
footer{max-width:1240px;margin:0 auto;}footer p{max-width:64ch;margin:0;color:var(--sub);font-size:14px}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}`;

export const PAGE_JS = String.raw`{
const $ = id => document.getElementById(id);
const ok = u => /^[A-Za-z0-9_-]{3,25}$/.test(u);
const CARDS = [...$("card").options].map(o => [o.value, o.textContent]);
const modes = [...document.querySelectorAll("[data-mode]")];
let timer, first = true;

// restore a shared setup from the address bar; values the form does not offer are ignored
const init = new URLSearchParams(location.search);
const pick = (id, v) => { if (v && [...$(id).options].some(o => o.value === v)) $(id).value = v; };
if (ok(init.get("username") || "")) $("u").value = init.get("username");
pick("card", init.get("card")); pick("size", init.get("size")); pick("theme", init.get("theme")); pick("board", init.get("board"));
if (init.has("tz")) $("tz").value = (init.get("tz") || "").slice(0, 64);
if (init.has("hide")) { const h = init.get("hide").split(","); modes.forEach(x => { x.checked = !h.includes(x.dataset.mode); }); }
if (init.get("avatar") === "false") $("avatar").checked = false;
if (init.get("animations") === "false") $("anim").checked = false;
if (init.get("dark") === "off") $("dark").checked = false;
const r0 = Number(init.get("radius"));
if (init.has("radius") && Number.isInteger(r0) && r0 >= 0 && r0 <= 20) $("radius").value = String(r0);

function query(theme, card, size) {
  const q = new URLSearchParams({username: $("u").value.trim(), card: card || $("card").value, size: size || $("size").value, theme: theme});
  if ($("board").value !== "green") q.set("board", $("board").value);
  const hide = modes.filter(x => !x.checked).map(x => x.dataset.mode);
  if (hide.length) q.set("hide", hide.join(","));
  if (!$("avatar").checked) q.set("avatar", "false");
  if (!$("anim").checked) q.set("animations", "false");
  if ($("radius").value !== "10") q.set("radius", $("radius").value);
  const tz = $("tz").value.trim();
  if (tz && tz !== "UTC") q.set("tz", tz);
  return q;
}
const cardUrl = q => location.origin + "/api/card?" + q;
const spec = q => { const c = new URLSearchParams(q); c.delete("username"); c.delete("tz"); return c; };

function load(img, url) {
  if (img.dataset.url === url) return;
  img.dataset.url = url;
  const box = img.closest("figure, button");
  box.classList.add("loading"); box.setAttribute("aria-busy", "true");
  img.src = url;
}
const settle = e => { if (e.target.tagName !== "IMG") return; const box = e.target.closest("figure, button"); if (!box) return; box.classList.remove("loading"); box.removeAttribute("aria-busy");
  if (e.type === "error") $("status").textContent = "A card did not load. Check the username, or try again in a minute."; };
document.addEventListener("load", settle, true);
document.addEventListener("error", settle, true);

// gallery: every card at medium size, built once with DOM calls (no HTML strings)
for (const [k, name] of CARDS) {
  const b = document.createElement("button"), img = new Image(), cap = document.createElement("span");
  b.type = "button"; b.dataset.card = k; img.alt = ""; img.width = 495; img.height = 195; cap.textContent = name;
  b.append(img, cap);
  b.addEventListener("click", () => { $("card").value = k; update(); $("ph").scrollIntoView({behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"}); });
  $("gal").append(b);
}

function update() {
  const u = $("u").value.trim(), valid = ok(u);
  $("uerr").hidden = valid;
  $("u").setAttribute("aria-invalid", String(!valid));
  if (!valid) return;
  const light = $("theme").value, both = $("dark").checked && light !== "dark", tz = $("tz").value.trim();
  const ql = query(light), qd = query("dark"), lu = cardUrl(ql), du = cardUrl(qd);
  const shared = new URLSearchParams(ql);
  if (!$("dark").checked) shared.set("dark", "off");
  history.replaceState(null, "", "?" + shared);
  $("sd").hidden = !both;
  for (const b of $("gal").children) b.setAttribute("aria-pressed", String(b.dataset.card === $("card").value));
  clearTimeout(timer);
  timer = setTimeout(() => {
    load($("pl"), lu);
    if (both) load($("pd"), du);
    for (const b of $("gal").children) load(b.querySelector("img"), cardUrl(query(light, b.dataset.card, "m")));
  }, first ? 0 : 350);
  first = false;
  const href = "https://www.chess.com/member/" + u, alt = "chess.com stats for " + u;
  $("omd").textContent = both
    ? '<a href="' + href + '">\n  <picture>\n    <source media="(prefers-color-scheme: dark)" srcset="' + du + '">\n    <img alt="' + alt + '" src="' + lu + '">\n  </picture>\n</a>'
    : '<a href="' + href + '">\n  <img alt="' + alt + '" src="' + lu + '">\n</a>';
  const file = "chess-" + $("card").value;
  $("oya").textContent = "- uses: Princeton21/chess-readme-card-action@v1\n  with:\n    username: " + u + (tz ? "\n    tz: " + tz : "")
    + "\n    cards: |\n      " + file + ".svg?" + spec(ql) + (both ? "\n      " + file + "-dark.svg?" + spec(qd) : "");
}

async function copy(btn, text, node) {
  let msg = "Copied";
  try { await navigator.clipboard.writeText(text); }
  catch { if (node) { const r = document.createRange(); r.selectNodeContents(node); getSelection().removeAllRanges(); getSelection().addRange(r); } msg = "Selected; copy it with your keyboard"; }
  const label = btn.dataset.label || (btn.dataset.label = btn.textContent);
  btn.textContent = msg; $("status").textContent = msg;
  clearTimeout(btn.timer);
  btn.timer = setTimeout(() => { btn.textContent = label; }, 1800);
}
document.querySelectorAll("[data-copy]").forEach(b => b.addEventListener("click", () => copy(b, $(b.dataset.copy).textContent, $(b.dataset.copy))));
$("share").addEventListener("click", () => copy($("share"), location.href));
$("cfg").addEventListener("input", update);
$("cfg").addEventListener("submit", e => e.preventDefault());
update();
}`;
