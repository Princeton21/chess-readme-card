// Builder page served at "/". Each section's markup lives in src/page/<name>.js, its CSS and
// browser code in pages/ui/<name>.{css,js}, so the page CSP needs no 'unsafe-inline'.
import {TOP_HTML} from "./page/top.js";
import {HERO_HTML} from "./page/hero.js";
import {PICKER_HTML} from "./page/picker.js";
import {STAGE_HTML} from "./page/stage.js";
import {INSPECTOR_HTML} from "./page/inspector.js";
import {OUTPUT_HTML} from "./page/output.js";
import {SETS_HTML} from "./page/sets.js";
import {CRAFT_HTML, FOOT_HTML} from "./page/craft.js";

// The pawn from the top bar, on a dark square.
const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5" fill="#4F7A30"/><path fill="#F2F0EB" d="M12 4a3.3 3.3 0 0 0-2.3 5.7H8.5v1.8h1.7c0 2.300-.9 3.900-2.200 5.100h8c-1.300-1.200-2.200-2.800-2.200-5.100h1.700V9.700h-1.200A3.300 3.300 0 0 0 12 4zM6.500 17.800h11V20h-11z"/></svg>`;

const PARTS = ["top", "hero", "picker", "stage", "inspector", "output", "sets", "craft"];

export const PAGE_HTML = `<!doctype html>
<html lang="en" data-board="green"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Promote · chess.com cards for your GitHub README</title><meta name="description" content="Turn your chess.com games into 3D stat cards for your GitHub profile README. Type a username, pick a card, copy one block.">
<link rel="icon" href="data:image/svg+xml,${encodeURIComponent(ICON)}">
<meta name="theme-color" media="(prefers-color-scheme: light)" content="#F2F0EB"><meta name="theme-color" media="(prefers-color-scheme: dark)" content="#1B1A18">
${["base", ...PARTS].map(p => `<link rel="stylesheet" href="/ui/${p}.css">`).join("\n")}
${["store", ...PARTS].map(p => `<script type="module" src="/ui/${p}.js"></script>`).join("\n")}</head>
<body>
<a class="skip" href="#studio">Skip to the card builder</a>
${TOP_HTML}
<main>
${HERO_HTML}
<section class="studio" id="studio" aria-labelledby="studio-h" tabindex="-1">
<h2 class="studio-h" id="studio-h">Choose your promotion</h2>
${PICKER_HTML}
${STAGE_HTML}
${INSPECTOR_HTML}
${OUTPUT_HTML}
</section>
${SETS_HTML}
${CRAFT_HTML}
</main>
${FOOT_HTML}
</body></html>`;
