import {state, on, query, cardUrl, paired, copy} from "./store.js";
import {htmlSnippet, markdownSnippet, actionSnippet} from "./snippets.js";

const $ = id => document.getElementById(id);
const root = $("output"), code = $("output-code"), status = $("output-status");
let format = "html", text = "", seen = null;

// quoted strings are not tokens: splitting at ? and & lets one changed URL option be marked on its own
const SYNTAX = /(<\/?[a-z]+|\/?>|[\w-]+=(?=")|(?<=^[ -]*)[\w-]+:(?=\s)|[?&"|]|!?\[|\]\(|\)\]\(|\)$)/m;

function paint(mark) {
  const now = new Map(), nodes = [];
  text.split(SYNTAX).forEach((part, i) => {
    if (!part) return;
    const span = document.createElement("span");
    span.textContent = part;
    if (i % 2) span.className = "output-syn";
    else if (part.trim()) {
      span.className = "output-val";
      now.set(part, (now.get(part) || 0) + 1);
      if (mark && now.get(part) > (seen.get(part) || 0)) span.classList.add("output-new");
    }
    if (part === "&" || part === "?") nodes.push(document.createElement("wbr"));
    nodes.push(span);
  });
  seen = now;
  code.replaceChildren(...nodes);
}

let fade;
function render(mark) {
  const u = state.username, light = state.theme, both = paired(), url = cardUrl(), dark = both ? cardUrl({theme: "dark"}) : "";
  const action = format === "action";
  text = action ? actionSnippet({username: u, tz: state.tz, card: state.card, query: query(), darkQuery: both ? query({theme: "dark"}) : ""})
    : format === "md" ? markdownSnippet(u, url) : htmlSnippet(u, url, dark);
  paint(mark);
  clearTimeout(fade);
  fade = setTimeout(() => code.querySelectorAll(".output-new").forEach(n => n.classList.remove("output-new")), 1400);
  $("output-note").textContent = action ? "A step for your own workflow, so the cards are generated in your repository."
    : format === "md" ? `Plain Markdown cannot switch themes, so every visitor gets the ${light} card. Use HTML for light and dark.`
    : both ? "Visitors on GitHub's dark theme get the dark card." : `Every visitor gets the ${light} card.`;
  $("output-copy-label").textContent = action ? "Copy workflow step" : "Copy README block";
  $("output-readme").hidden = action;
  $("output-action").hidden = !action;
  $("output-file").textContent = `chess-${state.card}`;
}

async function press(btn, value, done, refused) {
  const ok = await copy(value);
  clearTimeout(btn.timer);
  btn.classList.toggle("is-done", ok);
  status.classList.toggle("vh", ok); // on success the button already says so
  if (!ok) return refused(); // the advice stays up until the next press
  status.textContent = done;
  btn.timer = setTimeout(() => { btn.classList.remove("is-done"); status.textContent = ""; }, 1800);
}
$("output-copy").addEventListener("click", e => press(e.currentTarget, text, "Copied", () => {
  getSelection().selectAllChildren(code);
  status.textContent = "Selected. Press Cmd+C or Ctrl+C.";
}));
$("output-link").addEventListener("click", e => press(e.currentTarget, location.href, "Link copied", () => {
  status.textContent = "Couldn't copy the link. Copy it from your browser's address bar.";
}));

root.addEventListener("change", e => { if (e.target.name === "output-format") { format = e.target.value; render(false); } });
on(() => render(seen !== null));
