const REPO = "https://github.com/Princeton21/chess-readme-card";
const ACTION = "https://github.com/Princeton21/chess-readme-card-action";

// Heights in cm, as in scripts/render-pieces.py. The card names whose picker sprite to borrow;
// in this order the borrowed sprites alternate black and white.
const LINE = [["profile", "K", "King", "9.5"], ["mates", "Q", "Queen", "8.5"], ["clock", "B", "Bishop", "7.0"], ["trophies", "R", "Rook", "5.9"], ["replay", "N", "Knight", "6.0"], ["activity", "P", "Pawn", "5.0"]];

const QA = [
  ["Where does the data come from?", "From chess.com’s public API. Promote reads what anyone can already look up under your username."],
  ["How often do cards refresh?", "About every 6 hours. GitHub serves README images through its own proxy, so a change can take a little longer to show there."],
  ["What is counted?", "Activity, clock, mates and accuracy use your last 64 days of games, one day for each square of a board. Ratings and peaks come from your chess.com stats."],
  ["Is it safe?", "There is no login, so Promote never sees your password. It uses public data only."],
  ["Can I host it myself?", `Yes, with the <a href="${ACTION}">GitHub Action</a>. It generates your cards and commits them to your profile repository, with no server to run.`],
  ["Why does my card say so little?", "There are few games in the last 64 days, or none that chess.com has analysed, and accuracy needs analysed games. The best hours card needs at least 20 games."],
  ["Is it official?", "No. Promote is unofficial and not affiliated with chess.com."]
];

export const CRAFT_HTML = `<section class="craft" id="craft" aria-labelledby="craft-h">
<div class="craft-body">
<div class="craft-piece">
<div class="craft-turn">
<img src="/img/king.webp" width="900" height="1000" loading="lazy" decoding="async" alt="A matte ivory king from the Promote set">
<canvas width="900" height="1000" aria-hidden="true" hidden></canvas>
</div>
<label class="craft-range"><span>Turn the king</span><input type="range" min="0" max="359" step="1" value="0" aria-valuetext="0 degrees"></label>
</div>
<div class="craft-made">
<h2 id="craft-h">Turned, rendered, set down</h2>
<p>Each piece starts as a profile spun on a lathe, at tournament (FIDE) proportions. In the cards they are matte and rendered in Blender; the knight, which no lathe can turn, is Cburnett’s outline extruded and bevelled. The king you can turn here is drawn live in your browser from the same profile.</p>
<ul class="craft-line" aria-label="Piece heights">${LINE.map(([card, p, name, cm]) => `<li class="craft-${p}"><span class="craft-plot" data-card="${card}" aria-hidden="true"></span><b>${name}</b><span>${cm} cm</span></li>`).join("")}</ul>
<p class="craft-note">Drawn to one scale. The rook stands a little over FIDE’s 5.5 cm so its turret reads at card size.</p>
</div>
<div class="craft-qa">
<h2>Fair questions</h2>
${QA.map(([q, a], i) => `<details name="craft-qa"${i ? "" : " open"}><summary>${q}<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/><path class="craft-v" d="M12 5v14"/></svg></summary><p>${a}</p></details>`).join("\n")}
</div>
</div>
</section>`;

// Outside <main>, so it is the page's footer landmark.
export const FOOT_HTML = `<footer class="craft-foot">
<p class="craft-mark">Promote</p>
<p class="craft-last">The pawn reaches the last rank. Choose what it becomes.</p>
<a class="btn go" href="#studio">Build your card</a>
<ul><li><a href="${REPO}">Source code</a></li><li><a href="${ACTION}">GitHub Action</a></li></ul>
<p class="craft-fine">Unofficial and not affiliated with chess.com. Knight outline after Cburnett (BSD licence). MIT licence.</p>
</footer>`;
