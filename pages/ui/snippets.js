// The README and workflow blocks, DOM-free so Node can test them. "&" stays raw: GitHub renders these as they are.
const member = u => `https://www.chess.com/member/${u}`;
const alt = u => `chess.com stats for ${u}`;

export function htmlSnippet(username, url, darkUrl) {
  const img = `<img alt="${alt(username)}" src="${url}">`;
  const body = darkUrl ? `  <picture>\n    <source media="(prefers-color-scheme: dark)" srcset="${darkUrl}">\n    ${img}\n  </picture>` : `  ${img}`;
  return `<a href="${member(username)}">\n${body}\n</a>`;
}

export const markdownSnippet = (username, url) => `[![${alt(username)}](${url})](${member(username)})`;

export function actionSnippet({username, tz, card, query, darkQuery}) {
  const spec = q => { const c = new URLSearchParams(q); c.delete("username"); c.delete("tz"); return c; };
  const file = `chess-${card}`;
  return `- uses: Princeton21/chess-readme-card-action@v1\n  with:\n    username: ${username}${tz ? `\n    tz: ${tz}` : ""}`
    + `\n    cards: |\n      ${file}.svg?${spec(query)}${darkQuery ? `\n      ${file}-dark.svg?${spec(darkQuery)}` : ""}`;
}
