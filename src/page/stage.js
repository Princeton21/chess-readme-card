const size = (v, name, dim) => `<label><input type="radio" name="stage-size" value="${v}"><span><b>${name}</b> <small>${dim}</small></span></label>`;
// Two identical sheets stacked in one cell; the second is dark and clipped at the divider.
const side = cls => `<div class="stage-side ${cls}" data-load>
<p class="stage-file">README.md</p>
<div class="stage-doc"><i class="stage-bar title"></i><i class="stage-bar"></i>
<div class="stage-slot"><img alt="" width="495" height="195" draggable="false"></div>
<i class="stage-bar"></i><i class="stage-bar short"></i></div>
</div>`;

export const STAGE_HTML = `<div class="stage" id="stage">
<div class="stage-head">
<h3>Preview</h3>
<fieldset class="stage-size"><legend class="vh">Card size</legend>${size("s", "Small", "330 × 96")}${size("m", "Medium", "495 × 195")}${size("l", "Large", "840 × 215")}</fieldset>
</div>
<div class="stage-sheet">
${side("light-side")}
${side("dark-side is-dark")}
<input class="stage-range" type="range" min="0" max="100" step="any" value="50" aria-label="Compare light and dark" autocomplete="off">
<div class="stage-cut" aria-hidden="true"><span><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7l-5 5 5 5M15 7l5 5-5 5"/></svg></span></div>
<div class="stage-busy" aria-hidden="true"></div>
<div class="stage-fail" role="alert"><p>The card did not load. Check your connection, then retry.</p><button type="button" class="btn">Retry</button></div>
</div>
<div class="stage-foot"><p>This is how it sits in a README on GitHub. Cards refresh about every 6 hours.</p>
<a target="_blank" rel="noopener">Open the card on its own</a></div>
</div>`;
