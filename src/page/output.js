const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const CHECK = icon("M5 12.5 10 17.5 19 7");
// both labels share one cell, so the success state cannot change the button's width
const button = (cls, id, label) => `<button type="button" class="btn ${cls}" id="${id}"><span class="output-idle">${label}</span><span class="output-done" aria-hidden="true">${CHECK}Copied</span></button>`;
const format = (value, label, checked) => `<label><input type="radio" name="output-format" value="${value}" autocomplete="off"${checked ? " checked" : ""}><span>${label}</span></label>`;
const repo = `<a href="https://github.com/new">public repository</a>`;

export const OUTPUT_HTML = `<div class="output" id="output">
<div class="output-main">
<h3>Copy it into your README</h3>
<div class="output-surface">
<div class="output-bar">
<fieldset class="output-formats"><legend class="vh">Format</legend>${format("html", "HTML", true)}${format("md", "Markdown")}${format("action", "GitHub Action")}</fieldset>
${button("go output-copy", "output-copy", `<span id="output-copy-label">Copy README block</span>`)}
</div>
<p class="output-note" id="output-note"></p>
<pre class="output-code"><code id="output-code"></code></pre>
</div>
<div class="output-foot">
${button("output-link", "output-link", "Copy link to this setup")}
<p class="output-status" id="output-status" role="status" aria-live="polite"></p>
</div>
</div>
<div class="output-steps">
<h3>Where it goes</h3>
<ol id="output-readme">
<li>Create a ${repo} named exactly after your GitHub username, and tick "Add a README file".</li>
<li>Open README.md in that repository and click the pencil to edit it.</li>
<li>Paste the block, then commit the change. It now shows on your profile.</li>
</ol>
<ol id="output-action" hidden>
<li>In a ${repo} named after your GitHub username, add <code>.github/workflows/chess-cards.yml</code>, starting from the workflow in the <a href="https://github.com/Princeton21/chess-readme-card-action#use-it">Action's instructions</a>.</li>
<li>Swap its <code>chess-readme-card-action</code> step for this one. Keep the publish step after it, which commits the cards to a <code>chess-cards</code> branch.</li>
<li>Commit, then run the workflow once from the repository's Actions tab.</li>
<li>In README.md, use image addresses like <code>https://raw.githubusercontent.com/&lt;you&gt;/&lt;you&gt;/chess-cards/<span id="output-file">chess-profile</span>.svg</code></li>
</ol>
<p><a href="https://docs.github.com/en/account-and-profile/setting-up-and-managing-your-github-profile/customizing-your-profile/managing-your-profile-readme">GitHub's guide to profile READMEs</a></p>
</div>
</div>`;
