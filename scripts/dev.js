// Local dev server: runs the Worker's handler on Node. No edge cache locally.
import {createServer} from "node:http";
import {handle} from "../src/worker.js";

const port = Number(process.env.PORT || 8787);
createServer(async (req, res) => {
  try {
    const out = await handle(new Request(`http://localhost:${port}${req.url}`, {method: req.method}), {USER_AGENT: process.env.CHESS_CARD_UA});
    res.writeHead(out.status, Object.fromEntries(out.headers));
    res.end(req.method === "HEAD" ? undefined : Buffer.from(await out.arrayBuffer()));
  } catch (err) {
    console.error(err);
    res.writeHead(500).end("error");
  }
}).listen(port, "127.0.0.1", () => console.log(`chess-readme-card on http://127.0.0.1:${port}`));
