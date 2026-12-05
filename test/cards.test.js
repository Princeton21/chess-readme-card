import {test} from "node:test";
import assert from "node:assert/strict";
import {renderCard, errorCard, CARDS} from "../src/cards.js";
import {THEMES} from "../src/themes.js";
import {derive} from "../src/derive.js";
import {RAW, NOW} from "./fixture.js";

const full = derive(RAW, {username: "Tester", now: NOW});
const empty = derive({profile: {username: "empty"}, stats: {}, games: []}, {username: "empty", now: NOW});
const base = {hide: [], avatar: true, anim: true, radius: 10};

test("every card, size and theme renders clean SVG", () => {
  for (const M of [full, empty]) for (const card of Object.keys(CARDS)) for (const size of ["s", "m", "l"]) for (const theme of Object.keys(THEMES)) {
    const svg = renderCard(M, {...base, card, size, theme});
    assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>"), `${card}/${size}/${theme}`);
    assert.doesNotMatch(svg, /NaN|undefined|Infinity|\bnull\b/, `${card}/${size}/${theme}`);
  }
});

test("player text is escaped", () => {
  const svg = renderCard(full, {...base, card: "profile", size: "m", theme: "vinyl"});
  assert.match(svg, /Test &lt;b&gt;Player/);
  assert.doesNotMatch(svg, /<b>/);
  assert.match(errorCard('<script>"x"</script>'), /&lt;script&gt;&quot;x&quot;/);
});

test("animations=false freezes the replay", () => {
  assert.match(renderCard(full, {...base, card: "replay", size: "m", theme: "vinyl", anim: false}), /\.mv\{animation:none;transform:none\}/);
});
