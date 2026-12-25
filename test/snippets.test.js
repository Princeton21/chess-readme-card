import {test} from "node:test";
import assert from "node:assert/strict";
import {htmlSnippet, markdownSnippet, actionSnippet} from "../pages/ui/snippets.js";

const lu = "https://x.test/api/card?username=Tester&card=mates&size=m&theme=light&tz=Asia%2FKolkata";
const du = lu.replace("theme=light", "theme=dark");

// expected strings are what the old builder page (update() in src/page.js) produced
test("HTML keeps the old block, with and without the dark twin", () => {
  assert.equal(htmlSnippet("Tester", lu, du), `<a href="https://www.chess.com/member/Tester">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="${du}">
    <img alt="chess.com stats for Tester" src="${lu}">
  </picture>
</a>`);
  assert.equal(htmlSnippet("Tester", lu), `<a href="https://www.chess.com/member/Tester">
  <img alt="chess.com stats for Tester" src="${lu}">
</a>`);
});

test("Markdown is one linked image", () => {
  assert.equal(markdownSnippet("Tester", lu), `[![chess.com stats for Tester](${lu})](https://www.chess.com/member/Tester)`);
});

test("Action step drops username and tz from the specs", () => {
  const query = new URL(lu).search, darkQuery = new URL(du).search;
  assert.equal(actionSnippet({username: "Tester", tz: "Asia/Kolkata", card: "mates", query, darkQuery}), `- uses: Princeton21/chess-readme-card-action@v1
  with:
    username: Tester
    tz: Asia/Kolkata
    cards: |
      chess-mates.svg?card=mates&size=m&theme=light
      chess-mates-dark.svg?card=mates&size=m&theme=dark`);
  assert.equal(actionSnippet({username: "Tester", tz: "", card: "mates", query}), `- uses: Princeton21/chess-readme-card-action@v1
  with:
    username: Tester
    cards: |
      chess-mates.svg?card=mates&size=m&theme=light`);
});
