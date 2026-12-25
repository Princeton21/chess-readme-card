// One source of truth for the setup. Components call set() and re-render from on(); nothing else holds options.
const RE = /^[A-Za-z0-9_-]{3,25}$/;
const CARDS = ["profile", "activity", "replay", "mates", "clock", "trophies"];
const ALLOWED = {card: CARDS, size: ["s", "m", "l"], theme: ["light", "dark"], board: ["green", "walnut", "slate"]};
export const DEFAULTS = {username: "Princeton21", card: "profile", size: "m", theme: "light", board: "green",
  swap: true, tz: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", hide: ["daily"], avatar: true, animations: true, radius: 10};
export const validName = u => RE.test(u);

function fromUrl(q) {
  const s = {};
  if (validName(q.get("username") || "")) s.username = q.get("username");
  for (const [k, vs] of Object.entries(ALLOWED)) if (vs.includes(q.get(k))) s[k] = q.get(k);
  if (/^[A-Za-z0-9_/+-]{1,64}$/.test(q.get("tz") || "")) s.tz = q.get("tz");
  else if (s.username) s.tz = "UTC"; // a shared link without tz means UTC
  if (q.has("hide")) s.hide = q.get("hide").split(",").filter(m => /^[a-z0-9]{1,16}$/.test(m));
  else if (s.username) s.hide = [];
  if (q.get("avatar") === "false") s.avatar = false;
  if (q.get("animations") === "false") s.animations = false;
  if (q.get("dark") === "off") s.swap = false;
  const r = Number(q.get("radius"));
  if (q.has("radius") && Number.isInteger(r) && r >= 0 && r <= 20) s.radius = r;
  return s;
}
export const state = {...DEFAULTS, ...fromUrl(new URLSearchParams(location.search))};

const subs = new Set();
/** Run fn(state, changedKeys) now and after every change. */
export function on(fn) { subs.add(fn); fn(state, Object.keys(state)); }
/** Merge a patch; subscribers hear only about keys that really changed. */
export function set(patch) {
  const changed = Object.keys(patch).filter(k => JSON.stringify(state[k]) !== JSON.stringify(patch[k]));
  if (!changed.length) return;
  Object.assign(state, patch);
  for (const fn of subs) fn(state, changed);
}

/** Query for one card; pass {card, size, theme} to override the current setup. */
export function query(over = {}) {
  const s = {...state, ...over}, q = new URLSearchParams({username: s.username, card: s.card, size: s.size, theme: s.theme});
  if (s.board !== "green") q.set("board", s.board);
  if (s.hide.length) q.set("hide", s.hide.join(","));
  if (!s.avatar) q.set("avatar", "false");
  if (!s.animations) q.set("animations", "false");
  if (s.radius !== 10) q.set("radius", String(s.radius));
  if (s.tz && s.tz !== "UTC") q.set("tz", s.tz);
  return q;
}
export const cardUrl = over => `${location.origin}/api/card?${query(over)}`;
/** True when the README block should carry a dark twin behind <picture>. */
export const paired = () => state.swap && state.theme !== "dark";
export const SIZE = {s: [330, 96], m: [495, 195], l: [840, 215]};
export const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Point an <img> at url once it has loaded, so the old card stays up meanwhile. Marks [data-load] busy. */
export async function show(img, url) {
  if (img.dataset.want === url) return;
  img.dataset.want = url;
  const box = img.closest("[data-load]") || img;
  box.setAttribute("aria-busy", "true"); box.removeAttribute("data-failed");
  const next = new Image(); next.src = url;
  let ok = true;
  try { await next.decode(); } catch { ok = false; }
  if (img.dataset.want !== url) return; // a newer request won
  if (ok) img.src = url; else { box.setAttribute("data-failed", ""); delete img.dataset.want; }
  box.removeAttribute("aria-busy");
}

/** Is this a real player? "ok", "missing" (chess.com has no such name) or "down". */
export async function probe(username) {
  try {
    const r = await fetch(cardUrl({username, card: "profile", size: "m"}), {signal: AbortSignal.timeout(15000)});
    return r.headers.get("X-Card-Status") || "down";
  } catch { return "down"; }
}

/** Copy text; resolves false when the browser refuses, so the caller can select it instead. */
export async function copy(text) { try { await navigator.clipboard.writeText(text); return true; } catch { return false; } }

let booted = false;
on(() => {
  document.documentElement.dataset.board = state.board;
  if (booted) { // the address bar always holds a shareable setup once something changes
    const q = query(); if (!state.swap) q.set("dark", "off");
    history.replaceState(null, "", `?${q}${location.hash}`);
  }
  booted = true;
});
