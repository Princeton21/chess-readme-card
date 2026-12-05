# chess-readme-card

Stat cards for chess.com players, for GitHub profile READMEs. One renderer, two front ends:

- **Hosted site** (Cloudflare Workers): a builder page at `/` and an SVG endpoint at `/api/card`.
- **Self-host GitHub Action**: built from this repo into `Princeton21/chess-readme-card-action`.

Unofficial; not affiliated with chess.com. No dependencies; Node 20+.

## Layout

- `src/chesscom.js`: Published-Data API client. Serial requests only (parallel ones can get 429), archive URLs and avatar host allow-listed, avatar inlined as a data URI.
- `src/derive.js`: raw API data to a small model (ratings, 64-day activity, mates by piece, best hours, signature win, trophies).
- `src/cards.js`, `src/themes.js`: SVG renderer: 6 cards × 3 sizes × 6 board themes.
- `src/options.js`: allow-list option parsing shared by the URL and the Action.
- `src/worker.js`, `src/page.js`: hosted service and builder page.
- `src/generate.js`, `bin/generate.js`: CLI / Action path.
- `action/`: Action entry, `action.yml` and README, copied out by `npm run build:action`.

## Develop

```sh
npm test                       # node --test
npm run dev                    # http://127.0.0.1:8787 (no edge cache locally)
node bin/generate.js --username Princeton21 --tz Asia/Kolkata --out /tmp/cards \
  "profile.svg?card=profile&size=l" "clock.svg?card=clock&theme=ebony"
```

Set `CHESS_CARD_UA` to send a User-Agent with contact details; chess.com asks for one so it can reach you before blocking.

## Card URL

`/api/card?username=<name>&card=<card>&size=<s|m|l>&theme=<theme>`, plus optional `hide=rapid,blitz,bullet,daily`, `avatar=false`, `animations=false`, `radius=0..20`, `tz=<IANA zone>`.

Unknown values fall back to defaults; a bad username or missing player returns an error card (cached 10 minutes). Good cards are cached 6 hours with `stale-while-revalidate`, and each player's derived model is cached separately, so all cards and themes for one player cost one round of chess.com requests.

## Deploy (Cloudflare Workers)

1. `npx wrangler@4 login` (opens a browser).
2. Set `USER_AGENT` in `wrangler.toml` to include a contact address.
3. `npx wrangler@4 deploy`, then add a custom domain in the Cloudflare dashboard.

Free-plan Workers get 10 ms CPU per request. A cache miss for a very active player parses up to three monthly archives (about 1.8 MB for a heavy month), which can go over that; the paid plan ($5/month) removes the problem. Cache hits are cheap.

### Rate limiting

Edge caching absorbs repeat views. For uncached renders, uncomment the `[[ratelimits]]` block in `wrangler.toml` (a Workers rate-limit binding named `LIMITER`); the Worker uses it per client IP when present. A Cloudflare WAF rate-limiting rule on `/api/card` works too.

## Action

```sh
git clone https://github.com/Princeton21/chess-readme-card-action ../chess-readme-card-action
npm run build:action           # copies src/ + action/ into ../chess-readme-card-action
```

Commit there and tag `v1`. Usage is in `action/README.md`.

## Design notes

- Board themes are original colour pairs. chess.com's API page names its "board color palettes, piece designs, sound effects, move classification glyphs" as its IP, so its themes are not offered without permission (legal@chess.com).
- GitHub's image proxy allows inline `<style>` and `data:` images only, so cards use system fonts and an inlined avatar. CSS animations play; `animations=false` and `prefers-reduced-motion` freeze them.
- The best-hours card needs 20+ games in the window; accuracy is not used because most games carry none.
