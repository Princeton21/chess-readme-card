import {test} from "node:test";
import assert from "node:assert/strict";
import {renderCard, errorCard, CARDS} from "../src/cards.js";
import {THEMES, BOARDS} from "../src/themes.js";
import {derive} from "../src/derive.js";
import {RAW, NOW, game} from "./fixture.js";

const full = derive(RAW, {username: "Tester", now: NOW});
const empty = derive({profile: {username: "empty"}, stats: {}, games: []}, {username: "empty", now: NOW});
const base = {hide: [], avatar: true, anim: true, radius: 10, theme: "dark", board: "green"};
// Sprite data URIs make failure messages unreadable; assert on the markup without them.
const lean = svg => svg.replace(/href="data:[^"]+"/g, 'href="data:…"');

test("every card, size, theme and board renders clean SVG with only the sprites it uses", () => {
  for (const M of [full, empty]) for (const card of Object.keys(CARDS)) for (const size of ["s", "m", "l"])
    for (const theme of Object.keys(THEMES)) for (const board of Object.keys(BOARDS)) {
      const svg = lean(renderCard(M, {...base, card, size, theme, board})), at = `${M.profile.username}/${card}/${size}/${theme}/${board}`;
      assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>"), at);
      assert.doesNotMatch(svg, /NaN|undefined|Infinity|\bnull\b/, at);
      assert.match(svg, /<title id="ct">[^<]+<\/title>/, at);
      const used = new Set([...svg.matchAll(/href="#(\w+)"/g)].map(m => m[1]));
      for (const id of used) assert.match(svg, new RegExp(`id="${id}"`), `${at} uses #${id}`);
      for (const [, id] of svg.matchAll(/<image id="(s\w+)"/g)) assert.ok(used.has(id), `${at} defines unused sprite ${id}`);
    }
});

test("player text is escaped", () => {
  assert.match(renderCard(full, {...base, card: "profile", size: "m"}), /Test &lt;b&gt;Player/);
  const evil = derive({...RAW, games: [game(1, {how: "resigned", pgn: "1. e4 1-0"})].map(g => ({...g, black: {...g.black, username: '<img src=x>"'}}))}, {username: "Tester", now: NOW});
  const svg = lean(renderCard(evil, {...base, card: "replay", size: "m"}));
  assert.match(svg, /&lt;img src=x&gt;&quot;/);
  assert.doesNotMatch(svg, /<b>|<img/);
  assert.match(errorCard('<script>"x"</script>'), /&lt;script&gt;&quot;x&quot;/);
});

test("profile shows accuracy, or says no games were analysed", () => {
  assert.match(lean(renderCard(full, {...base, card: "profile", size: "m"})), /85\.8<\/text>.*avg of 2 reviewed.*best 91\.5/);
  assert.match(lean(renderCard(empty, {...base, card: "profile", size: "m"})), /No games analysed by chess.com/);
});

test("the activity board has one hoverable tooltip per day", () => {
  const svg = lean(renderCard(full, {...base, card: "activity", size: "m"}));
  const tips = [...svg.matchAll(/<g class="day"><title>([^<]+)<\/title>/g)].map(m => m[1]);
  assert.equal(tips.length, 64);
  assert.match(tips[63], /· \d+ games?$/);
  assert.match(svg, /\.day:hover/);
});

test("the signature win loops its last plies and ends on the final position", () => {
  const svg = lean(renderCard(full, {...base, card: "replay", size: "m"}));
  assert.match(svg, /@keyframes rl\{/);
  assert.equal([...svg.matchAll(/<polygon class="h\d+"/g)].length, 12); // from and to for each of 6 plies
  assert.match(svg, /<g class="p\d+" opacity="0">/); // the f7 pawn, taken, is hidden when motion stops
  assert.doesNotMatch(lean(renderCard(full, {...base, card: "replay", size: "m", anim: false})), /class="(mk|h\d+|p\d+|rl)"/);
  const mated = derive({...RAW, games: [game(0)]}, {username: "Tester", now: NOW}); // won by Qxf7#
  assert.match(lean(renderCard(mated, {...base, card: "replay", size: "m"})), /<polygon class="mk"[^>]+opacity="\.6"/);
});

test("animations=false and reduced motion leave a static card", () => {
  assert.doesNotMatch(lean(renderCard(full, {...base, card: "replay", size: "m", anim: false})), /@keyframes|animation:(?!none)/);
  assert.match(lean(renderCard(full, {...base, card: "replay", size: "m"})), /prefers-reduced-motion:reduce\)\{\*\{animation:none!important\}/);
});
