#!/usr/bin/env node
// Usage: node bin/generate.js --username Princeton21 --out cards [--tz Asia/Kolkata] "profile.svg?card=profile&size=l" ...
import {parseArgs} from "node:util";
import {generateCards} from "../src/generate.js";

const {values, positionals} = parseArgs({allowPositionals: true, options: {username: {type: "string"}, out: {type: "string", default: "chess-cards"}, tz: {type: "string", default: "UTC"}}});
try {
  const files = await generateCards({username: values.username ?? "", specs: positionals, outDir: values.out, tz: values.tz, userAgent: process.env.CHESS_CARD_UA});
  console.log(`wrote ${files.length} card(s) to ${values.out}: ${files.join(", ")}`);
} catch (err) {
  console.error(`chess-readme-card: ${err.message}`);
  process.exit(1);
}
