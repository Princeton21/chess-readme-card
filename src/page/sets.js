// The arrangements live here only; pages/ui/sets.js reads them back from the markup.
const SETS = [
  ["full", "The full profile", "A large profile card over replay and mates.", [["profile:l"], ["replay:m", "mates:m"]]],
  ["regular", "The regular", "Activity over clock and trophies.", [["activity:l"], ["clock:m", "trophies:m"]]],
  ["small", "The small one", "Profile, mates and clock at the smallest size.", [["profile:s"], ["mates:s"], ["clock:s"]]]
];
const card = c => {
  const [name, size] = c.split(":");
  return `<button type="button" class="sets-card sets-${size}" data-card="${name}" data-size="${size}" data-load><img alt=""><span class="vh">Open in the builder</span></button>`;
};

export const SETS_HTML = `<section class="sets" id="sets" aria-labelledby="sets-h">
<div class="sets-in">
<div class="sets-head"><h2 id="sets-h">Or bring the whole set</h2><p>Cards that sit well together in one README, copied as one block.</p></div>
${SETS.map(([id, name, about, rows]) => `<article class="sets-set sets-${id}">
${rows.map(r => `<div class="sets-row">${r.map(card).join("")}</div>`).join("\n")}
<div class="sets-label"><div><h3 id="sets-${id}">${name}</h3><p>${about}</p></div>
<button type="button" class="btn sets-copy" aria-describedby="sets-${id}">Copy this set</button></div>
<textarea class="sets-code" readonly hidden rows="7" spellcheck="false" aria-label="HTML for ${name}"></textarea>
</article>`).join("\n")}
<p class="vh sets-status" role="status" aria-live="polite"></p>
</div>
</section>`;
