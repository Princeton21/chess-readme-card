// Local dev server: runs the Worker's handler on Node. No edge cache locally.
import {readFile} from "node:fs/promises";
import {createServer} from "node:http";
import {handle} from "../src/worker.js";

// Stand-in for the Pages ASSETS binding; handle() only passes it allow-listed /ui and /img paths.
const TYPES = {css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8", webp: "image/webp"};
const ASSETS = {async fetch(req) {
  const {pathname} = new URL(req.url);
  try { return new Response(await readFile(new URL(`../pages${pathname}`, import.meta.url)), {headers: {"Content-Type": TYPES[pathname.split(".").pop()]}}); }
  catch { return new Response("Not found", {status: 404}); }
}};

const port = Number(process.env.PORT || 8787);
createServer(async (req, res) => {
  try {
    const out = await handle(new Request(`http://localhost:${port}${req.url}`, {method: req.method}), {USER_AGENT: process.env.CHESS_CARD_UA, ASSETS});
    res.writeHead(out.status, Object.fromEntries(out.headers));
    res.end(req.method === "HEAD" ? undefined : Buffer.from(await out.arrayBuffer()));
  } catch (err) {
    console.error(err);
    res.writeHead(500).end("error");
  }
}).listen(port, "127.0.0.1", () => console.log(`chess-readme-card on http://127.0.0.1:${port}`));
