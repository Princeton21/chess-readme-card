import {test} from "node:test";
import assert from "node:assert/strict";
import {parseOptions} from "../src/options.js";
import {parseSpec} from "../src/generate.js";

const p = q => parseOptions(new URLSearchParams(q));

test("rejects bad usernames", () => {
  for (const u of ["", "ab", "a/b", "../x", "a".repeat(26), "x<y"]) assert.ok(p(`username=${encodeURIComponent(u)}`).error, u);
});

test("unknown values fall back to defaults", () => {
  const o = p("username=Tester&card=constructor&theme=__proto__&board=toString&size=xl&radius=99&tz=Not/AZone&hide=rapid,evil");
  assert.deepEqual([o.card, o.theme, o.board, o.size, o.radius, o.tz, o.hide], ["profile", "dark", "green", "m", 20, "UTC", ["rapid"]]);
  assert.equal(p("username=Tester&theme=carbon").theme, "dark"); // retired paper themes fall back
  assert.equal(p("username=Tester").radius, 10);
});

test("accepts valid options", () => {
  const o = p("username=Tester&card=clock&theme=light&board=walnut&size=l&radius=0&tz=Asia/Kolkata&avatar=false&animations=false");
  assert.deepEqual([o.card, o.theme, o.board, o.size, o.radius, o.tz, o.avatar, o.anim], ["clock", "light", "walnut", "l", 0, "Asia/Kolkata", false, false]);
});

test("Action file names cannot escape the output folder", () => {
  for (const f of ["../x.svg", "/etc/x.svg", "a/b.svg", "x.png", ".hidden.svg", "a..b.svg"]) assert.throws(() => parseSpec(`${f}?card=profile`, "Tester"), RangeError, f);
  assert.equal(parseSpec("chess-profile.svg?card=profile&size=l", "Tester").o.size, "l");
});
