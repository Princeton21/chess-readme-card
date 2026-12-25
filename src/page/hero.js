export const HERO_HTML = `<section class="hero" id="hero" aria-labelledby="hero-h">
<div class="hero-copy">
<h1 id="hero-h">Promote your chess to your README.</h1>
<p class="hero-sub">Get 3D stat cards from your chess.com games for your GitHub profile. No login.</p>
<form class="hero-form" novalidate>
<label for="hero-user">chess.com username</label>
<div class="hero-row">
<input id="hero-user" name="username" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go" aria-describedby="hero-msg">
<button class="btn go">Promote<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/></svg></button>
</div>
<p class="hero-msg" id="hero-msg" role="status"></p>
</form>
</div>
<div class="hero-scene">
<img src="/img/queen.webp" width="2400" height="1200" alt="A chess queen on a board, just promoted from a pawn">
<canvas aria-hidden="true"></canvas>
</div>
</section>`;
