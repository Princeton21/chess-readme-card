import {SPRITES} from "../sprites.js";
import {CARDS} from "../cards.js";

const PICKS = [
  ["profile", "K", "Your ratings, peak and game accuracy."],
  ["activity", "P", "How much you played on each of the last 64 days."],
  ["replay", "N", "The finish of your highest-rated recent win."],
  ["mates", "Q", "Which piece delivers your checkmates."],
  ["clock", "B", "The hours of the day when you win most."],
  ["trophies", "R", "Five grades, from peak rating to win streak."]
];

// Squares alternate from light, in the column and in the 3x2 board: black pieces on light, white on dark.
export const PICKER_HTML = `<div class="picker" id="picker">
<fieldset><legend class="vh">Card</legend><div class="picker-board">
${PICKS.map(([card, p], i) => `<label class="picker-sq"><input class="vh" type="radio" name="card" value="${card}" autocomplete="off" aria-describedby="picker-${card}"><img src="${SPRITES[(i % 2 ? "w" : "b") + p]}" alt="" width="160" height="240"><span>${CARDS[card].name}</span></label>`).join("\n")}
</div></fieldset>
<div class="picker-about">${PICKS.map(([card, , text]) => `<p id="picker-${card}">${text}</p>`).join("")}</div>
</div>`;
