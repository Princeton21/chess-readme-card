// Hosted service (Cloudflare Workers). Routes: / (builder), /app.css, /app.js,
// /api/card (SVG), /healthz. Each card URL is cached at the edge, and each
// player's derived model is cached separately so every card and theme reuses one fetch.
import {makeClient, NotFound} from "./chesscom.js";
import {derive, windowMonths} from "./derive.js";
import {renderCard, errorCard} from "./cards.js";
import {parseOptions} from "./options.js";
import {PAGE_HTML, PAGE_CSS, PAGE_JS} from "./page.js";

const CARD_TTL = 6 * 3600, ERROR_TTL = 600;
const SECURITY = {"X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer", "Strict-Transport-Security": "max-age=31536000"};
const SVG_CSP = "default-src 'none'; style-src 'unsafe-inline'; img-src data:";
const PAGE_CSP = "default-src 'none'; img-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";

const svg = (body, ttl) => new Response(body, {headers: {...SECURITY, "Content-Type": "image/svg+xml; charset=utf-8", "Content-Security-Policy": SVG_CSP,
  "Cache-Control": `public, max-age=${ttl}, s-maxage=${ttl}, stale-while-revalidate=86400`}});
const asset = (body, type) => new Response(body, {headers: {...SECURITY, "Content-Type": type, "Content-Security-Policy": PAGE_CSP, "Cache-Control": "public, max-age=3600"}});

async function model(o, env, ctx, fetchImpl, now) {
  const cache = globalThis.caches?.default;
  const key = new Request(`https://model.internal/${o.username.toLowerCase()}?tz=${encodeURIComponent(o.tz)}`);
  const hit = cache && await cache.match(key);
  if (hit) return hit.json();
  const raw = await makeClient({userAgent: env.USER_AGENT || "chess-readme-card/0.1", fetchImpl}).fetchPlayer(o.username, {months: windowMonths(now)});
  const m = derive(raw, {username: o.username, tz: o.tz, now});
  if (cache) ctx?.waitUntil?.(cache.put(key, new Response(JSON.stringify(m), {headers: {"Cache-Control": `max-age=${CARD_TTL}`}})));
  return m;
}

async function card(request, env, ctx, fetchImpl, now) {
  const cache = globalThis.caches?.default;
  const hit = cache && await cache.match(request);
  if (hit) return hit;
  const o = parseOptions(new URL(request.url).searchParams);
  if (o.error) return svg(errorCard(o.error), ERROR_TTL);
  if (env.LIMITER) { // optional Workers rate-limit binding; only cache misses reach it
    const {success} = await env.LIMITER.limit({key: request.headers.get("CF-Connecting-IP") || "anon"});
    if (!success) return svg(errorCard("Too many new cards right now, try again in a minute", o), 60);
  }
  let res;
  try {
    res = svg(renderCard(await model(o, env, ctx, fetchImpl, now), o), CARD_TTL);
  } catch (err) {
    if (err instanceof NotFound) return svg(errorCard(`No chess.com player called ${o.username}`, o), ERROR_TTL);
    console.error("card failed:", err?.message);
    return svg(errorCard("chess.com is not answering, try again later", o), ERROR_TTL);
  }
  if (cache) ctx?.waitUntil?.(cache.put(request, res.clone()));
  return res;
}

export async function handle(request, env = {}, ctx, fetchImpl = globalThis.fetch, now = Date.now()) {
  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", {status: 405, headers: {...SECURITY, Allow: "GET, HEAD"}});
  const {pathname} = new URL(request.url);
  if (pathname === "/api/card") return card(request, env, ctx, fetchImpl, now);
  if (pathname === "/") return asset(PAGE_HTML, "text/html; charset=utf-8");
  if (pathname === "/app.css") return asset(PAGE_CSS, "text/css; charset=utf-8");
  if (pathname === "/app.js") return asset(PAGE_JS, "text/javascript; charset=utf-8");
  if (pathname === "/healthz") return new Response("ok", {headers: SECURITY});
  return new Response("Not found", {status: 404, headers: SECURITY});
}

export default {fetch: (request, env, ctx) => handle(request, env, ctx)};
