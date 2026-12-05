# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two audiences look at the same card, equally often:
- Developers and recruiters browsing a GitHub profile. Many do not play chess; the card must read at a glance.
- Chess players (friends, opponents) who know ratings, time controls and openings and reward real chess detail.

The person who installs a card is a chess.com player with a GitHub profile README who wants to show their chess side.

## Product Purpose
Promote turns a chess.com player's public stats into SVG cards for a GitHub README: one line of Markdown from the hosted site, or a self-hosted GitHub Action. Success is a card someone is proud to put on their profile and that a visitor stops to look at.

## Positioning
Cards are built from the player's actual games, not just rating numbers: a 64-day activity board raised in 3D, the final position of their signature win, which piece delivers their checkmates, the hours they win most, and their average accuracy over games chess.com analysed. Each card has one 3D element: a matte Blender-rendered piece or an isometric block. A stats badge cannot copy that without parsing games.

## Operating Context
- Rendered on github.com through GitHub's image proxy (camo): SVG as an image, inline styles only, no web fonts, no external images, no scripts. Animation is CSS inside the SVG.
- Shown in light and dark GitHub themes; often next to other README cards (stats, streaks, snake).
- Sizes: S 330×96, M 495×195, L 840×215. Six cards: profile, activity, replay, mates, clock, trophies.
- Data: chess.com Published-Data API, cached about 6 hours; a 64-day game window.

## Capabilities and Constraints
- chess.com's API terms name board color palettes, piece designs, sound effects and move-classification glyphs as chess.com IP. Do not reproduce chess.com boards, pieces, presets or glyphs. Without permission from legal@chess.com, all board and piece art stays original.
- Unofficial; not affiliated with chess.com. Each card links to the player's chess.com profile.
- Only system fonts render inside cards.
- Must stay readable for players with few games, no wins, or missing time controls.

## Brand Commitments
- Name: Promote (pawn promotion: stats promoted to your README).
- Each card owns one message and says it loudly: strength (profile, trophies), dedication (activity), or style (mates, replay, clock). No card tries to do everything.

## Evidence on Hand
- Real data for Princeton21 (Legend league, rapid 1946, 18k+ games), used for previews.
- No testimonials, users or usage numbers yet; do not invent any.

## Product Principles
1. Real games over vanity numbers: every card shows something only this player's games could produce.
2. One message per card, legible to a non-player in two seconds, rewarding to a player on a second look.
3. Chess-native craft, original art: feels like a well-made physical set, never like chess.com's skin.
4. Honest when data is thin: empty and low-sample states say so plainly.

## Accessibility & Inclusion
Each SVG carries a title and description; text contrast meets WCAG AA in every theme; animation is short and has a static end state.
