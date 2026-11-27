// Deal Score — renders deals.json, computes the transparent Deal Score,
// and wires search, filters and sorting. No network calls: everything
// the page shows comes from deals.json in this same folder.

const VERDICT_LABEL = {
  'new-low': 'New low',
  'strong': 'Strong price',
  'fair': 'Fair price',
  'modest': 'Modest cut',
};

const VERDICT_BONUS = { 'new-low': 18, 'strong': 10, 'fair': 4, 'modest': 0 };

function discountPct(d) {
  return Math.round((1 - d.salePrice / d.usualPrice) * 100);
}

function dollarsSaved(d) {
  return Math.round((d.usualPrice - d.salePrice) * 100) / 100;
}

// The score, exactly as the page's methodology section states it:
// 0.65 x discount% + 0.35 x min(100, dollars saved / 2) + verdict bonus,
// capped at 98 so no deal can claim a perfect score.
function dealScore(d) {
  const pct = discountPct(d);
  const savePart = Math.min(100, dollarsSaved(d) / 2);
  const raw = 0.65 * pct + 0.35 * savePart + VERDICT_BONUS[d.verdict];
  return Math.min(98, Math.round(raw));
}

function scoreWord(score) {
  if (score >= 80) return 'Excellent';
  if (score >= 65) return 'Great';
  if (score >= 50) return 'Good';
  if (score >= 35) return 'Fair';
  return 'Weak';
}

function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function esc(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function cardHtml(d) {
  const score = dealScore(d);
  const pct = discountPct(d);
  const saved = dollarsSaved(d);
  return `<article class="card" data-id="${esc(d.id)}">
    <div class="card-top">
      <div>
        <h3>${esc(d.name)}</h3>
        <p class="meta">${esc(d.brand)} &middot; ${esc(d.category)} &middot; ${esc(d.store)}</p>
      </div>
      <div class="score-chip" title="Deal Score ${score} — ${scoreWord(score)}">
        <b>${score}</b><span>DEAL SCORE</span><small>${scoreWord(score)}</small>
      </div>
    </div>
    <div class="price-row">
      <span class="now">${money(d.salePrice)}</span>
      <span class="was">${money(d.usualPrice)}</span>
      <span class="save">${pct}% off &middot; save ${money(saved)}</span>
    </div>
    <span class="badge badge-${esc(d.verdict)}">${VERDICT_LABEL[d.verdict]}</span>
    <p class="verdict-note">${esc(d.verdictNote)}</p>
    <p class="why">${esc(d.why)}</p>
    ${d.alsoAt ? `<p class="also">Also at: ${esc(d.alsoAt)}</p>` : ''}
    <div class="card-foot">
      <a class="store-link" href="${esc(d.storeUrl)}" target="_blank" rel="noopener">View at ${esc(d.store)} &rarr;</a>
      <span class="checked">Checked 27 Nov 2026 &middot; ${esc(d.source)}</span>
    </div>
  </article>`;
}

function heroHtml(d) {
  const score = dealScore(d);
  const pct = discountPct(d);
  return `<div class="hero-card">
    <div class="score-ring" style="--score:${score}" role="img" aria-label="Deal Score ${score} out of 98">
      <div class="score-ring-inner"><div><b>${score}</b><span>SCORE</span></div></div>
    </div>
    <div>
      <p class="hero-label">BEST DEAL RIGHT NOW</p>
      <h2>${esc(d.name)}</h2>
      <p>${esc(d.why)} ${esc(d.verdictNote)}</p>
    </div>
    <div class="hero-price">
      <span class="now">${money(d.salePrice)}</span>
      <span class="was">${money(d.usualPrice)}</span>
      <span class="off">${pct}% off &middot; save ${money(dollarsSaved(d))}</span>
    </div>
  </div>`;
}

const state = { q: '', category: '', store: '', discount: 0, sort: 'score' };

let DEALS = [];
let CHECKED_LABEL = '';

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.category && d.category !== state.category) return false;
    if (state.store && d.store !== state.store) return false;
    if (discountPct(d) < state.discount) return false;
    if (q) {
      const hay = `${d.name} ${d.brand} ${d.store} ${d.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const by = {
    score: (a, b) => dealScore(b) - dealScore(a),
    discount: (a, b) => discountPct(b) - discountPct(a),
    savings: (a, b) => dollarsSaved(b) - dollarsSaved(a),
    price: (a, b) => a.salePrice - b.salePrice,
  }[state.sort];
  list = [...list].sort(by);
  return list;
}

function render() {
  const list = applyFilters();
  document.getElementById('grid').innerHTML = list.map(cardHtml).join('');
  document.getElementById('empty').hidden = list.length > 0;
  document.getElementById('resultCount').textContent =
    list.length === DEALS.length
      ? `Showing all ${DEALS.length} deals, ranked by ${state.sort === 'score' ? 'Deal Score' : state.sort}.`
      : `Showing ${list.length} of ${DEALS.length} deals.`;
}

function renderStats() {
  const best = [...DEALS].sort((a, b) => dealScore(b) - dealScore(a))[0];
  const totalSaved = DEALS.reduce((s, d) => s + dollarsSaved(d), 0);
  const avgPct = Math.round(DEALS.reduce((s, d) => s + discountPct(d), 0) / DEALS.length);
  const newLows = DEALS.filter((d) => d.verdict === 'new-low').length;
  document.getElementById('stats').innerHTML =
    `<span class="stat"><strong>${DEALS.length}</strong> deals checked</span>` +
    `<span class="stat">Best score: <strong>${dealScore(best)}</strong> (${esc(best.name)})</span>` +
    `<span class="stat">Average discount: <strong>${avgPct}%</strong></span>` +
    `<span class="stat"><strong>${newLows}</strong> new lows</span>` +
    `<span class="stat">Combined saving if you bought one of each: <strong>${money(totalSaved)}</strong></span>` +
    `<span class="stat">Checked <strong>${esc(CHECKED_LABEL)}</strong></span>`;
  document.getElementById('hero').innerHTML = heroHtml(best);
}

function fillSelect(id, values) {
  const el = document.getElementById(id);
  const all = id === 'category' ? 'All categories' : 'All stores';
  el.innerHTML = `<option value="">${all}</option>` +
    values.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
}

async function main() {
  const res = await fetch('deals.json');
  const data = await res.json();
  DEALS = data.deals;
  CHECKED_LABEL = data.checkedAtLabel;
  fillSelect('category', [...new Set(DEALS.map((d) => d.category))].sort());
  fillSelect('store', [...new Set(DEALS.map((d) => d.store))].sort());
  // A filtered view can be shared as a link: ?q=&category=&store=&discount=&sort=
  const params = new URLSearchParams(location.search);
  state.q = params.get('q') ?? '';
  state.category = params.get('category') ?? '';
  state.store = params.get('store') ?? '';
  state.discount = Number(params.get('discount') ?? 0);
  state.sort = params.get('sort') ?? 'score';
  document.getElementById('search').value = state.q;
  document.getElementById('category').value = state.category;
  document.getElementById('store').value = state.store;
  document.getElementById('discount').value = String(state.discount);
  document.getElementById('sort').value = state.sort;
  document.getElementById('search').addEventListener('input', (e) => { state.q = e.target.value; render(); });
  document.getElementById('category').addEventListener('change', (e) => { state.category = e.target.value; render(); });
  document.getElementById('store').addEventListener('change', (e) => { state.store = e.target.value; render(); });
  document.getElementById('discount').addEventListener('change', (e) => { state.discount = Number(e.target.value); render(); });
  document.getElementById('sort').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
  renderStats();
  render();
}

main();
