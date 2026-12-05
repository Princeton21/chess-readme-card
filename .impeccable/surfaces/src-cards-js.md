---
version: 2
slug: "src-cards-js"
primary_target: "src/cards.js"
related_targets: ["src/sprites.js", "scripts/render-pieces.py", "src/themes.js"]
---

Scope: the six README cards rendered by src/cards.js (S 330x96, M 495x195, L 840x215), shown through GitHub's image proxy. Visitor mode: experience.
Audience: developers/recruiters and chess players equally. Each card owns one message: strength (profile, trophies), dedication (activity), style (replay, mates, clock).
Constraints: system fonts only, inline style, data: images only, no scripts; original art only (chess.com IP excluded); knight outline after Cburnett (BSD).

## Direction contract
THESIS: A clean chess-app panel with one 3D element that carries the card's message; it refuses busy stat badges and skeuomorphic props.
OWN-WORLD: Charcoal or white panel, one move-green accent with lit 3D faces, matte Blender-rendered Staunton pieces at true FIDE proportions, isometric stone and green blocks, original board shades (green, walnut, slate).
STORY: A non-player reads the big figure and the 3D object in two seconds; a player then reads the peak date, accuracy, the final position, the hour-by-hour bars.
FIRST VIEWPORT: Medium card: text left, the 3D element right (piece on a plinth, tilted board, isometric board, raised bar or podium).
FINISH: direction C chosen by the user 2026-12-05 over the Tournament Wall; pieces approved as "matte, clean, accurate".
