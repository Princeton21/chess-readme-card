import {test} from "node:test";
import assert from "node:assert/strict";
import {derive, lastMove, fenBoard, sanMoves} from "../src/derive.js";
import {RAW, NOW} from "./fixture.js";

test("lastMove decodes chess.com TCN squares", () => {
  assert.deepEqual(lastMove("xxMu"), {from: 38, to: 20}); // g5 -> e3, checked against a real game's PGN (Qxe3)
  assert.equal(lastMove(""), null);
  assert.equal(lastMove(undefined), null);
});

test("fenBoard reads the start position", () => {
  const b = fenBoard("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1");
  assert.equal(b.length, 32);
  assert.deepEqual(b.find(p => p.sq === 0), {sq: 0, p: "R", w: true});
  assert.deepEqual(b.find(p => p.sq === 60), {sq: 60, p: "K", w: false});
  assert.deepEqual(fenBoard("garbage"), []);
});

test("sanMoves drops headers, clocks, move numbers and result", () => {
  assert.deepEqual(sanMoves('[Event "x"]\n\n1. e4 {[%clk 0:03:00]} 1... e5 {[%clk 0:02:59]} 2. Qh5 1-0'), ["e4", "e5", "Qh5"]);
});

test("derive builds the card model", () => {
  const m = derive(RAW, {username: "Tester", tz: "UTC", now: NOW});
  assert.equal(m.profile.username, "Tester");
  assert.equal(m.profile.country, "India");
  assert.equal(m.activity.today, 2);
  assert.equal(m.activity.total, 4);
  assert.equal(m.activity.streak, 3);
  assert.equal(m.mates.counts.Q, 2);
  assert.deepEqual(m.mates.winBy, {Checkmate: 2, Resignation: 1});
  assert.equal(m.signature.opp, 1900);
  assert.equal(m.signature.gap, 400);
  assert.equal(m.signature.method, "Won by resignation");
  assert.ok(m.signature.board.length > 0 && m.signature.move);
  assert.equal(m.clock.best, null, "under 20 games gives no best-hours claim");
  assert.deepEqual(m.trophies.map(t => t[0]), ["A", "C", "S", "SS", "C"]);
});

test("derive survives a player with no games or stats", () => {
  const m = derive({profile: {username: "empty"}, stats: {}, games: []}, {username: "empty", now: NOW});
  assert.equal(m.modes.length, 0);
  assert.equal(m.signature, null);
  assert.equal(m.activity.total, 0);
});
