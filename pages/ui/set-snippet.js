// README HTML for a set of cards. rows: [[[card, size], ...], ...]; url(card, size, theme) is supplied by the caller.
export function setSnippet(rows, {user, url, theme, paired}) {
  return rows.map(row => `<p>\n${row.map(([card, size]) => {
    // two M cards side by side; 49% leaves room for the space between them
    const img = `<img${row.length > 1 ? ' width="49%"' : ""} alt="chess.com ${card} card for ${user}" src="${url(card, size, theme)}">`;
    const body = paired
      ? `    <picture>\n      <source media="(prefers-color-scheme: dark)" srcset="${url(card, size, "dark")}">\n      ${img}\n    </picture>`
      : `    ${img}`;
    return `  <a href="https://www.chess.com/member/${user}">\n${body}\n  </a>`;
  }).join("\n")}\n</p>`).join("\n");
}
