import {test} from "node:test";
import assert from "node:assert/strict";
import {access, mkdtemp, readdir} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {handle} from "../src/worker.js";
import {makeClient} from "../src/chesscom.js";
import {generateCards} from "../src/generate.js";
import {RAW, NOW, stubFetch} from "./fixture.js";

const get = (path, fetchImpl, method = "GET") => handle(new Request(`https://cards.test${path}`, {method}), {}, undefined, fetchImpl, NOW);

test("card endpoint returns a cacheable, locked-down SVG", async () => {
  const {fn} = stubFetch();
  const res = await get("/api/card?username=Tester&card=mates&size=m", fn);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("content-type"), /^image\/svg\+xml/);
  assert.match(res.headers.get("content-security-policy"), /default-src 'none'/);
  assert.match(res.headers.get("cache-control"), /s-maxage=21600/);
  assert.match(await res.text(), /Checkmate tally/);
});

test("a player's model is fetched once and reused for other cards", async () => {
  const {fn, calls} = stubFetch();
  await get("/api/card?username=Tester&card=profile&tz=Europe/Paris", fn);
  const n = calls.length;
  assert.ok(n > 0);
  assert.match(await (await get("/api/card?username=Tester&card=clock&tz=Europe/Paris", fn)).text(), /Best hours/);
  assert.equal(calls.length, n);
});

test("errors come back as short-lived SVG cards", async () => {
  const bad = await get("/api/card?username=a/b", stubFetch().fn);
  assert.match(await bad.text(), /Invalid chess.com username/);
  const missing = await get("/api/card?username=Nobody", stubFetch().fn);
  assert.match(await missing.text(), /No chess.com player called Nobody/);
  assert.equal(missing.headers.get("x-card-status"), "missing");
  assert.match(missing.headers.get("cache-control"), /max-age=600/);
});

test("page, assets, 404 and 405", async () => {
  const page = await get("/", stubFetch().fn);
  assert.match(page.headers.get("content-type"), /text\/html/);
  assert.match(page.headers.get("content-security-policy"), /script-src 'self'/);
  const html = await page.text();
  assert.doesNotMatch(html, /<style|\sstyle=|\son[a-z]+=|<script(?![^>]*src=)/, "inline code would be blocked by the page CSP");
  const files = [...html.matchAll(/(?:href|src)="\/((?:ui|img)\/[^"]+)"/g)].map(m => m[1]);
  assert.ok(files.length > 10);
  await Promise.all(files.map(f => access(new URL(`../pages/${f}`, import.meta.url))));
  assert.equal((await get("/nope", stubFetch().fn)).status, 404);
  assert.equal((await get("/api/card", stubFetch().fn, "POST")).status, 405);
});

test("static files get the security headers, and only allow-listed paths reach them", async () => {
  const seen = [], env = {ASSETS: {fetch: async r => { seen.push(new URL(r.url).pathname); return new Response("x"); }}};
  const at = path => handle(new Request(`https://cards.test${path}`), env, undefined, stubFetch().fn, NOW);
  assert.equal((await at("/ui/base.css")).headers.get("x-content-type-options"), "nosniff");
  assert.equal((await at("/_worker.js")).status, 404);
  assert.equal((await at("/ui/%2e%2e%2fsecret.js")).status, 404);
  assert.deepEqual(seen, ["/ui/base.css"]);
});

test("client ignores archive URLs outside the player's API path and foreign avatar hosts", async () => {
  const {fn, calls} = stubFetch({...RAW, profile: {...RAW.profile, avatar: "https://evil.example/a.png"}}, ["https://evil.example/games"]);
  const raw = await makeClient({fetchImpl: fn}).fetchPlayer("Tester", {months: ["2026/12"]});
  assert.equal(raw.avatar, null);
  assert.equal(raw.games.length, RAW.games.length);
  assert.ok(calls.every(u => u.startsWith("https://api.chess.com/pub/player/tester")), calls.join("\n"));
});

test("client loads only the archive months it is asked for", async () => {
  const {fn, calls} = stubFetch(RAW, ["https://api.chess.com/pub/player/tester/games/2020/01"]);
  const raw = await makeClient({fetchImpl: fn}).fetchPlayer("Tester", {months: ["2026/11", "2026/12"], withAvatar: false});
  assert.equal(raw.games.length, RAW.games.length);
  assert.ok(!calls.some(u => u.endsWith("/2020/01")), calls.join("\n"));
});

test("generateCards writes one file per spec", async () => {
  const dir = await mkdtemp(join(tmpdir(), "cards-"));
  const files = await generateCards({username: "Tester", specs: ["a.svg?card=profile&size=l", "b.svg?card=clock&size=s"], outDir: dir, fetchImpl: stubFetch().fn, now: NOW});
  assert.deepEqual(files, ["a.svg", "b.svg"]);
  assert.deepEqual((await readdir(dir)).sort(), ["a.svg", "b.svg"]);
});
