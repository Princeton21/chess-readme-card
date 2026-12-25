---
name: Promote
description: chess.com stats as clean chess-app panels with one Blender-rendered 3D element per card, for GitHub READMEs.
colors:
  panel-dark: "#262421"
  edge-dark: "#3A3733"
  ink-dark: "#F2F0EB"
  sub-dark: "#A39E94"
  panel-light: "#FFFFFF"
  edge-light: "#E3E0D8"
  ink-light: "#1F1D1A"
  sub-light: "#66615A"
  move-green: "#86B05A"
  move-green-top: "#9CC56C"
  move-green-left: "#6F9447"
  move-green-right: "#587A37"
  move-green-ink: "#5F8F3A"
  loss-red: "#E0634F"
  stone: "#46423D"
  page-ground-dark: "#1B1A18"
  page-ground-light: "#F2F0EB"
  board-green-light: "#E6E4CC"
  board-green-dark: "#6E8F4D"
  board-walnut-light: "#EBD9B8"
  board-walnut-dark: "#A6774F"
  board-slate-light: "#DCE3EA"
  board-slate-dark: "#6F8496"
typography:
  card-figure:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "22px"
    fontWeight: 800
    fontFeature: "tnum"
  card-label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "10.5px"
    fontWeight: 700
    letterSpacing: "0.09em"
  card-body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    fontFeature: "tnum"
  page-headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Ubuntu, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "clamp(2.9rem,7.2vw,6rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  page-body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Ubuntu, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
  page-label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Ubuntu, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "14px"
    fontWeight: 600
rounded:
  card: "10px"
  panel: "12px"
  control: "8px"
spacing:
  card-margin: "20px"
  page-gap: "clamp(16px, 2vw, 24px)"
components:
  button:
    backgroundColor: "{colors.panel-dark}"
    textColor: "{colors.ink-dark}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "42px"
  button-go:
    backgroundColor: "{colors.move-green}"
    textColor: "{colors.page-ground-dark}"
    rounded: "{rounded.control}"
    padding: "8px 16px"
    height: "42px"
  input:
    backgroundColor: "{colors.page-ground-dark}"
    textColor: "{colors.ink-dark}"
    rounded: "{rounded.control}"
    padding: "9px 11px"
    height: "44px"
---

# Design System: Promote

## Overview
A card looks like a panel from a good chess app: a charcoal (or white) ground, quiet sans type, one green accent, and exactly one 3D object that carries the card's message. The 3D object is either a matte Staunton piece rendered in Blender or a block built from isometric faces in the SVG. Everything else stays flat so the object reads.

## Colors
- **Panel** (dark `#262421` / light `#FFFFFF`) with a one-pixel edge. Dark is the default theme; light exists for the GitHub `<picture>` swap.
- **Move green** is the only accent: the best rating, the streak, the best hour, high grades, and the 3D plinths. Its 3D faces use the top/left/right shades so light always comes from the upper left.
- **Loss red** marks the toughest hour only.
- **Stone** is the neutral 3D tone (empty days, unremarkable bars, low grades).
- **Boards** (green, walnut, slate) are original shades. chess.com's board palettes are its IP and are never copied.

## Typography
System sans only: GitHub's image proxy blocks web fonts. Labels are 10.5px bold capitals tracked .09em; key figures are 22–44px at weight 800 with tabular numerals; supporting text is 11–12.5px in the `sub` tone. The builder page uses the same family so the page and cards match.

## 3D elements
- **Pieces:** `scripts/render-pieces.py` (Blender, headless) lathes a Staunton set at FIDE proportions in cm (K 9.5, Q 8.5, B 7.0, N 6.0, P 5.0; square 5.2; the rook is 5.9 tall on a 3.5 base, a little over FIDE's 5.5, so its turret reads at card size), with a matte Principled BSDF (roughness about 0.6, no coat), three area lights and an orthographic camera at 28°. It writes 160×240 WebP sprites into `src/sprites.js` (about 50 KB). Detail is sized for the cards: an eight-point queen's coronet with ball tips, a beaded king's crown with collar, orb and bevelled cross, six rook merlons with two masonry grooves, and a knight with a carved mane, eye and nostril. The knight's outline is the Cburnett drawing (BSD) extruded and bevelled; the other pieces are original.
- **Placement:** sprites are `<image>` defs placed with `<use>`, anchored at the base centre, each with a radial contact shadow (`#psh`). Only the sprites a card uses are embedded.
- **Built in SVG:** the perspective board (signature win), the isometric 64-day board (activity), plinths, the raised best-hour column and the trophy podium.

## Cards
- Profile: avatar header, ratings row, accuracy bar (average over chess.com-analysed games, best marked), and a king on a plinth showing the peak rating with its time control and date.
- Activity: 64 squares raised by games per day; each square has a `<title>` tooltip and a hover lift when the SVG is opened directly.
- Signature win: the final position on a tilted board, with the last move highlighted and slid in.
- Mates: one bar per mating piece; that piece stands on the plinth.
- Best hours: twelve two-hour bars; the best one is raised in 3D, the worst is red; thin samples are faded.
- Prize list: five graded rows and a three-step podium.
- Sizes: S is the headline beside a mini 3D element; L is S enlarged beside the M body (profile L pairs with the activity board).

## Motion
Rows rise in (0.6 s, expo ease-out) and the winning move slides once. `animations=false` removes keyframes; `prefers-reduced-motion` stops them. The static end state is the complete card.

## Builder page
The page behaves like a promotion: a pawn walks up the board and becomes a queen while your card loads, then you pick a card the way a chess program asks for a promotion piece.
- **Parts:** top, hero, picker, stage, inspector, output, sets, craft. Each has its markup in `src/page/<name>.js` and its CSS and browser code in `pages/ui/<name>.{css,js}`. Shared tokens are in `pages/ui/base.css`, shared state in `pages/ui/store.js`.
- **Live 3D:** `pages/ui/scene.js` draws the hero and the turnable king with WebGL2 and no library. The shapes come from the same lathe profiles as the sprites (`pages/ui/profiles.js`; copy any change to `PROFILES` in `scripts/render-pieces.py` across). `pages/img/queen.webp` and `king.webp` are stills from that renderer, for visitors without JavaScript or WebGL2 or with reduced motion. After changing the scene, export both again.
- **Colour:** the picker and the sets band follow the chosen board. Move green stays the only accent; the yellow square is the board's own move highlight.
- **Motion:** one authored moment, the promotion. Everything else is a short response to input. Reduced motion shows the finished queen.
- **CSP:** no inline styles, scripts or handlers in the HTML, and user input only ever reaches the page as text.

## Do's and Don'ts
- Do keep one 3D object per card and let it carry the message.
- Do say plainly when data is thin ("No games analysed by chess.com in the last 64 days").
- Don't use chess.com's boards, pieces, icons or move-classification glyphs.
- Don't add gradients, glows or a second accent colour.
