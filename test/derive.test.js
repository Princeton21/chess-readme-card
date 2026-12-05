import {test} from "node:test";
import assert from "node:assert/strict";
import {derive, lastMove, fenBoard, sanMoves, windowMonths} from "../src/derive.js";
import {RAW, NOW, game} from "./fixture.js";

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

test("windowMonths covers the 64-day window across month and year edges", () => {
  assert.deepEqual(windowMonths(NOW), ["2026/10", "2026/11", "2026/12"]);
  assert.deepEqual(windowMonths(Date.UTC(2026, 2, 1)), ["2025/12", "2026/01", "2026/02", "2026/03"]);
});

test("derive ignores games older than the 64-day window", () => {
  const old = derive({...RAW, games: [game(64), game(100), game(400)]}, {username: "Tester", now: NOW});
  assert.equal(old.activity.total, 0);
  assert.equal(old.mates.total, 0);
  assert.equal(old.signature, null);
  const edge = derive({...RAW, games: [game(63), game(64)]}, {username: "Tester", now: NOW});
  assert.equal(edge.activity.total, 1);
  assert.equal(edge.activity.days[0], 1);
});

test("mate signature names the mating piece", () => {
  assert.equal(derive({...RAW, games: [game(0)]}, {username: "Tester", now: NOW}).signature.method, "Queen mate");
});

test("accuracy averages only the player's side of analysed games", () => {
  const m = derive(RAW, {username: "Tester", tz: "UTC", now: NOW});
  assert.deepEqual(m.accuracy, {n: 2, avg: 85.8, best: 91.5});
  assert.equal(m.signature.accuracy, 91.5); // the 1900 win, played as Black
  assert.equal(m.modes[0].bestDate, "5 Nov 2026");
  const none = derive({...RAW, games: [game(0)]}, {username: "Tester", tz: "UTC", now: NOW});
  assert.deepEqual(none.accuracy, {n: 0, avg: null, best: null});
  assert.equal(none.signature.accuracy, null);
});
