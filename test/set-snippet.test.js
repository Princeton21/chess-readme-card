import {test} from "node:test";
import assert from "node:assert/strict";
import {setSnippet} from "../pages/ui/set-snippet.js";

const url = (card, size, theme) => `http://x/api/card?card=${card}&size=${size}&theme=${theme}`;
const rows = [[["profile", "l"]], [["replay", "m"], ["mates", "m"]]];

test("paired set: picture per card, M pair at 49%, raw & as in the single-card block", () => {
  const h = setSnippet(rows, {user: "Tester", url, theme: "light", paired: true});
  assert.equal(h.match(/<picture>/g).length, 3);
  assert.equal(h.match(/<a href="https:\/\/www\.chess\.com\/member\/Tester">/g).length, 3);
  assert.equal(h.match(/width="49%"/g).length, 2);
  assert.equal(h.match(/<p>/g).length, 2);
  assert.ok(h.includes('srcset="http://x/api/card?card=profile&size=l&theme=dark"'));
  assert.ok(h.includes('src="http://x/api/card?card=mates&size=m&theme=light"'));
  assert.doesNotMatch(h, /&amp;/);
});

test("unpaired set: plain images in the chosen theme", () => {
  const h = setSnippet([[["clock", "s"]]], {user: "Tester", url, theme: "dark", paired: false});
  assert.equal(h, '<p>\n  <a href="https://www.chess.com/member/Tester">\n    <img alt="chess.com clock card for Tester" src="http://x/api/card?card=clock&size=s&theme=dark">\n  </a>\n</p>');
});
