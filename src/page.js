// Builder page served at "/". Plain HTML + separate CSS/JS so the page CSP needs no 'unsafe-inline'.
import {THEMES} from "./themes.js";
import {CARDS} from "./cards.js";
import {MODES} from "./derive.js";

const opt = (v, l, sel) => `<option value="${v}"${sel ? " selected" : ""}>${l}</option>`;

export const PAGE_HTML = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Promote · chess.com cards</title><meta name="description" content="Stat cards for chess.com players, for your GitHub profile README.">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,800&display=swap"><link rel="stylesheet" href="/app.css"></head>
<body>
<header class="band top"><div class="wrap"><h1>Promote</h1>
<p>Your chess.com stats, promoted to your GitHub README. Pick a card, copy one line.</p></div></header>
<main class="band"><div class="wrap builder">
<form class="ctrl" id="cfg" autocomplete="off">
<label for="u">chess.com username<input id="u" value="Princeton21" maxlength="25" spellcheck="false"></label>
<p class="err" id="uerr" hidden>3–25 letters, digits, _ or -</p>
<label for="card">Card<select id="card">${Object.entries(CARDS).map(([k, c], i) => opt(k, c.name, !i)).join("")}</select></label>
<label for="size">Size<select id="size">${opt("s", "Small, 330 × 96")}${opt("m", "Medium, 495 × 195")}${opt("l", "Large, 840 × 215", true)}</select></label>
<label for="theme">Board theme<select id="theme">${Object.entries(THEMES).map(([k, t], i) => opt(k, t.name, !i)).join("")}</select></label>
<label for="tz">Time zone<input id="tz" value="Asia/Kolkata" maxlength="64" spellcheck="false"></label>
<fieldset><legend>Show</legend>${MODES.map(([k, l]) => `<label class="ck"><input type="checkbox" data-mode="${k}"${k === "daily" ? "" : " checked"}> ${l}</label>`).join("")}
<label class="ck"><input type="checkbox" id="avatar" checked> Avatar</label><label class="ck"><input type="checkbox" id="anim" checked> Animations</label></fieldset>
<label for="radius">Corner radius<input type="range" id="radius" min="0" max="20" value="10"></label>
</form>
<section class="prev"><div class="stage"><img id="preview" alt="Card preview"></div>
<h2>README line</h2><pre><code id="omd"></code></pre>
<h2>Or self-host with a GitHub Action</h2><pre><code id="oya"></code></pre></section>
</div></main>
<footer class="band"><div class="wrap">Unofficial; not affiliated with chess.com. Data from the chess.com Published-Data API, refreshed about every 6 hours.</div></footer>
<script src="/app.js"></script></body></html>`;

export const PAGE_CSS = `:root{color-scheme:light dark;--bg:light-dark(#fff,#0c0f13);--ink:light-dark(#16191d,#e7ecf1);--sub:light-dark(#5b636c,#9aa5b0);--line:light-dark(#dde2e7,#28303a);--panel:light-dark(#f5f7f9,#131922)}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 system-ui,-apple-system,"Segoe UI",sans-serif}
.band{padding:clamp(20px,4vw,44px) max(5vw,16px)}
.wrap{max-width:1180px;margin:0 auto}
.top{background:#17211A;color:#EEF0E6}
h1{font:800 clamp(40px,7vw,64px)/1 Fraunces,Georgia,serif;letter-spacing:-.02em;margin:0 0 10px}
h2{font:600 18px Fraunces,Georgia,serif;margin:8px 0 6px}
.builder{display:grid;gap:28px;grid-template-areas:"prev" "ctrl"}
@media(min-width:960px){.builder{grid-template-columns:320px minmax(0,1fr);grid-template-areas:"ctrl prev";align-items:start}.prev{position:sticky;top:16px}}
.ctrl{grid-area:ctrl;display:grid;gap:14px}
.prev{grid-area:prev}
label{display:grid;gap:6px;font-weight:600;font-size:15px}
input,select{font:16px system-ui,sans-serif;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--ink);min-height:44px}
input[type=checkbox]{min-height:0;width:18px;height:18px}
.ck{display:flex;align-items:center;gap:8px;font-weight:400}
fieldset{border:0;padding:0;margin:0;display:flex;flex-wrap:wrap;gap:6px 16px}
legend{font-weight:600;width:100%;margin-bottom:4px}
.err{color:#d1242f;font-weight:600;margin:0}
.stage{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px;display:grid;place-items:center;min-height:140px}
.stage img{max-width:100%;height:auto}
pre{overflow-x:auto;background:var(--panel);border:1px solid var(--line);border-radius:8px;padding:12px;font-size:13px;margin:0}
footer{color:var(--sub);font-size:14px}`;

export const PAGE_JS = `{
const $ = id => document.getElementById(id);
const ok = u => /^[A-Za-z0-9_-]{3,25}$/.test(u);
let timer;
function update() {
  const u = $("u").value.trim(), valid = ok(u);
  $("uerr").hidden = valid;
  if (!valid) return;
  const q = new URLSearchParams({username: u, card: $("card").value, size: $("size").value, theme: $("theme").value});
  const hide = [...document.querySelectorAll("[data-mode]")].filter(x => !x.checked).map(x => x.dataset.mode);
  if (hide.length) q.set("hide", hide.join(","));
  if (!$("avatar").checked) q.set("avatar", "false");
  if (!$("anim").checked) q.set("animations", "false");
  if ($("radius").value !== "10") q.set("radius", $("radius").value);
  const tz = $("tz").value.trim();
  if (tz && tz !== "UTC") q.set("tz", tz);
  const url = location.origin + "/api/card?" + q;
  clearTimeout(timer);
  timer = setTimeout(() => { $("preview").src = url; }, 300);
  $("omd").textContent = '<a href="https://www.chess.com/member/' + encodeURIComponent(u) + '">\\n  <img alt="chess.com stats for ' + u + '" src="' + url + '">\\n</a>';
  q.delete("username"); q.delete("tz");
  $("oya").textContent = "- uses: Princeton21/chess-readme-card-action@v1\\n  with:\\n    username: " + u + (tz ? "\\n    tz: " + tz : "") + "\\n    cards: |\\n      chess-" + $("card").value + ".svg?" + q;
}
$("cfg").addEventListener("input", update);
$("cfg").addEventListener("submit", e => e.preventDefault());
update();
}`;
