import assert from "node:assert/strict";
import test from "node:test";
import {P, Q} from "../pages/ui/profiles.js";
import {morph, pose} from "../pages/ui/scene.js";

const pairs = u => { const m = morph(u); return Array.from({length: m.length / 2}, (_, i) => [m[2 * i], m[2 * i + 1]]); };
function off([x, y], line) { // distance from a point to a polyline
  return Math.min(...line.slice(1).map(([bx, by], i) => {
    const [ax, ay] = line[i], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    return Math.hypot(x - ax - t * dx, y - ay - t * dy);
  }));
}
const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const crosses = line => line.slice(1).some((b, i) => line.slice(i + 3).some((d, j) => {
  const a = line[i], c = line[i + j + 2];
  return side(a, b, c) * side(a, b, d) < -1e-9 && side(c, d, a) * side(c, d, b) < -1e-9;
}));

test("the morph starts as the pawn and ends as the queen", () => {
  for (const p of pairs(0)) assert.ok(off(p, P) < 1e-4);
  assert.ok(off(P.at(-1), pairs(0)) < 1e-4);
  pairs(1).forEach(([r, z], i) => assert.ok(Math.hypot(r - Q[i][0], z - Q[i][1]) < 1e-4));
});

test("every in-between profile is a clean lathe form", () => {
  for (let f = 27; f <= 42; f += .25) {
    const line = pairs(pose(f).u);
    assert.ok(line.every(([r, z]) => r >= 0 && z >= 0), `negative at frame ${f}`);
    assert.ok(!crosses(line), `self-intersection at frame ${f}`);
  }
});

test("the pawn arrives before it is reshaped", () => {
  assert.equal(pose(0).y, pose(3).y);
  assert.deepEqual([pose(27).y, pose(27).u, pose(47).u, pose(47).stretch], [0, 0, 1, 1]);
});
