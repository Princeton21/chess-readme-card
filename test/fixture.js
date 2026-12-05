// Synthetic chess.com data (no real player's games).
export const NOW = Date.UTC(2026, 11, 5, 12);
const DAY = 86_400;
const MATE_PGN = '[Event "Live Chess"]\n\n1. e4 {[%clk 0:03:00]} 1... e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0';
const MATE_FEN = "r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4";

export function game(daysAgo, {res = "win", how = "checkmated", my = 1500, opp = 1600, white = true, pgn = MATE_PGN, acc} = {}) {
  const me = {username: "Tester", rating: my, result: res};
  const them = {username: "opp", rating: opp, result: res === "win" ? how : "win"};
  return {rules: "chess", time_class: "blitz", time_control: "180+2", end_time: NOW / 1000 - daysAgo * DAY, pgn, fen: MATE_FEN, tcn: "mC0KdN5QfA!TN1",
    white: white ? me : them, black: white ? them : me, ...(acc === undefined ? {} : {accuracies: white ? {white: acc, black: 50} : {white: 50, black: acc}})};
}

export const RAW = {
  profile: {username: "tester", url: "https://www.chess.com/member/Tester", name: "Test <b>Player</b>", country: "https://api.chess.com/pub/country/IN",
    followers: 3, last_online: NOW / 1000, league: "Legend"},
  stats: {chess_blitz: {last: {rating: 1500}, best: {rating: 1600, date: NOW / 1000 - 30 * DAY}, record: {win: 10, loss: 5, draw: 1}}, tactics: {highest: {rating: 2000}}, puzzle_rush: {best: {score: 31}}},
  games: [game(0), game(1, {acc: 80}), game(2, {how: "resigned", opp: 1900, pgn: "1. e4 e5 2. Nf3 1-0", acc: 91.5, white: false}), game(0, {res: "resigned"})],
  avatar: null
};

// fetch stub serving RAW through the chess.com URL layout
export function stubFetch(raw = RAW, extraArchives = []) {
  const calls = [];
  const base = "https://api.chess.com/pub/player/tester";
  const routes = {[base]: raw.profile, [`${base}/stats`]: raw.stats,
    [`${base}/games/archives`]: {archives: [...extraArchives, `${base}/games/2026/12`]}, [`${base}/games/2026/12`]: {games: raw.games}};
  const fn = async url => {
    calls.push(String(url));
    const body = routes[String(url)];
    return body ? new Response(JSON.stringify(body), {headers: {"content-type": "application/json"}}) : new Response("missing", {status: 404});
  };
  return {fn, calls};
}
