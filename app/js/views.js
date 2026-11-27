// The five views of NEGARA: home dashboard, country profile, compare,
// rankings, and about. Each render function returns HTML and wires its own
// controls; every figure carries its source and year.
import { INDICATORS, INDICATOR_MAP, latestOf, rankBy, regionsOf, regionColor, worldTotals } from './data.js';
import { fmtChange, fmtCompact, fmtInt, changePct } from './format.js';
import { lineChart, hbarList, groupedBars, barScale } from './charts.js';

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function countryUrl(code) {
  return `#/country/${code}`;
}

function chip(country) {
  return `<span class="code-chip" style="--chip:${regionColor(country.region)}">${country.code}</span>`;
}

function sourceLine(year, extra) {
  return `<p class="source">Source: World Bank, World Development Indicators (CC BY-4.0)${year ? ` · latest ${year}` : ''}${extra ? ` · ${extra}` : ''}</p>`;
}

// ---------------------------------------------------------------- home ----
export function renderHome(data, params, root) {
  const key = INDICATOR_MAP[params.i] ? params.i : 'gdp';
  const ind = INDICATOR_MAP[key];
  const totals = worldTotals(data, 2023);
  const ranked = rankBy(data, key, 2023).slice(0, 10);
  const leader = ranked[0];
  const featured = data.byCode.IDN;
  const feat = (k) => latestOf(featured.series[k]);
  // Top 5 by the same indicator, 2014 vs 2023, for the "then and now" bars:
  // teal = 2014, vermilion = 2023 (groupedBars colours by value position).
  const thenNow = ranked.slice(0, 5).map((r) => ({
    label: r.country.name,
    values: [
      latestOf(r.country.series[key].filter((p) => p.year <= 2014)).value,
      latestOf(r.country.series[key].filter((p) => p.year <= 2023)).value,
    ],
  }));

  // Fastest-growing economies of the decade (real WDI figures, computed
  // from the same series the charts use): a decision-useful answer at a
  // glance, not a decorative number.
  const movers = data.countries
    .map((c) => ({ name: c.name, chg: changePct(c.series.gdp) }))
    .filter((m) => m.chg !== null)
    .sort((a, b) => b.chg - a.chg)
    .slice(0, 3);
  const topScale = barScale(ranked.map((r) => r.value));

  root.innerHTML = `
  <section class="hero hero-band">
    <div class="hero-copy">
      <p class="eyebrow">World Bank · World Development Indicators · 2014–2023</p>
      <h1>Every country, in numbers.</h1>
      <p class="lede">Real national statistics for 30 countries — GDP, population, health,
        prices, work, connectivity and climate — each figure sourced and dated.</p>
    </div>
    <div class="hero-stats">
      <div class="hero-stat"><span class="hero-num">${fmtCompact(totals.gdp, '$')}</span><span class="hero-label">combined GDP 2023</span></div>
      <div class="hero-stat"><span class="hero-num">${fmtCompact(totals.pop)}</span><span class="hero-label">population 2023</span></div>
      <div class="hero-stat"><span class="hero-num">${totals.lifeAvg ? totals.lifeAvg.toFixed(1) + ' yrs' : '—'}</span><span class="hero-label">life expectancy</span></div>
      <div class="hero-stat"><span class="hero-num">${totals.countries}</span><span class="hero-label">countries covered</span></div>
    </div>
  </section>

  <section class="card explorer">
    <div class="card-head">
      <div>
        <h2>Explore an indicator</h2>
        <p class="muted">Top 10 countries, the leader's decade, and how the top five moved since 2014.</p>
      </div>
      <label class="select-label">Indicator
        <select id="explorer-indicator" data-action="explorer-indicator">
          ${INDICATORS.map((i) => `<option value="${i.key}"${i.key === key ? ' selected' : ''}>${i.label}</option>`).join('')}
        </select>
      </label>
    </div>
    <div class="explorer-grid">
      <div>
        <h3>Top 10 · ${esc(ind.label)} (${ind.unit}), 2023</h3>
        ${hbarList(ranked.map((r, i) => ({
          label: r.country.name,
          value: r.value,
          display: `${ind.format(r.value)} · ${r.year}`,
          color: i === 0 ? '#E8490F' : '#0F766E',
        })))}
      </div>
      <div>
        <h3>${esc(leader.country.name)} · ${esc(ind.label)}, 2014–2023</h3>
        ${lineChart([{ label: leader.country.name, points: leader.country.series[key] }], { yLabel: ind.label, height: 135 })}
        <h3>Top 5 · ${esc(ind.label)} then and now</h3>
        <div class="legend"><span class="legend-item"><span class="legend-swatch" style="background:#0F766E"></span>2014</span><span class="legend-item"><span class="legend-swatch" style="background:#E8490F"></span>2023</span></div>
        ${groupedBars(thenNow, { yLabel: ind.label, height: 120 })}
      </div>
    </div>
    <p class="insight">Fastest GDP growth, 2014–2023: ${movers.map((m) => `<strong>${esc(m.name)}</strong> ${fmtChange(m.chg)}`).join(' · ')}</p>
    <p class="source">Source: World Bank WDI · ${esc(ind.label)} (${esc(ind.unit)}) · values as published for each country${topScale.sqrt ? ' · bars use a square-root scale so smaller economies stay visible' : ''}</p>
  </section>

  <section class="card featured">
    <div class="card-head">
      <div>
        <h2>Featured country</h2>
        <p class="muted">The largest economy in Southeast Asia.</p>
      </div>
      <a class="btn" href="${countryUrl('IDN')}">Open Indonesia →</a>
    </div>
    <div class="featured-grid">
      <div class="featured-name">${chip(featured)}<span class="featured-title">Indonesia</span><span class="muted">East Asia &amp; Pacific</span></div>
      ${[['gdp', 'GDP'], ['gdppc', 'GDP per capita'], ['pop', 'Population'], ['life', 'Life expectancy']].map(([k, label]) => {
        const l = feat(k);
        const indK = INDICATOR_MAP[k];
        return `<div class="mini-stat"><span class="mini-label">${label}</span><span class="mini-num">${indK.format(l.value)}</span><span class="mini-year">${l.year ?? '—'}</span></div>`;
      }).join('')}
    </div>
  </section>

  <section class="card">
    <div class="card-head"><div><h2>All countries</h2><p class="muted">Grouped by World Bank region. Pick one to open its profile.</p></div></div>
    ${regionsOf(data).map((region) => `
      <h3 class="region-head"><span class="region-dot" style="background:${regionColor(region)}"></span>${esc(region)}</h3>
      <div class="country-grid">
        ${data.countries.filter((c) => c.region === region).map((c) => {
          const g = latestOf(c.series.gdppc);
          return `<a class="country-cell" href="${countryUrl(c.code)}">${chip(c)}<span class="cell-name">${esc(c.name)}</span><span class="cell-meta">GDP/cap ${INDICATOR_MAP.gdppc.format(g.value)}</span></a>`;
        }).join('')}
      </div>`).join('')}
    ${sourceLine(2023)}
  </section>`;

  root.querySelector('[data-action="explorer-indicator"]').addEventListener('change', (e) => {
    window.location.hash = `#/?i=${e.target.value}`;
  });
}

// ------------------------------------------------------------- country ----
const PROFILE_CARDS = ['gdp', 'gdppc', 'pop', 'life', 'infl', 'unemp'];

export function renderCountry(data, params, root) {
  const country = data.byCode[(params.code || '').toUpperCase()];
  if (!country) {
    root.innerHTML = `<section class="card"><h2>Country not found</h2><p class="muted">NEGARA covers 30 countries. Try the search above, or <a href="#/">back to the dashboard</a>.</p></section>`;
    return;
  }
  const tab = INDICATOR_MAP[params.tab] ? params.tab : 'gdp';
  const tabInd = INDICATOR_MAP[tab];
  const peers = rankBy(data, 'gdppc', 2023).filter((r) => r.country.region === country.region);

  root.innerHTML = `
  <nav class="crumbs"><a href="#/">Dashboard</a> / <span>${esc(country.name)}</span></nav>
  <section class="country-head card">
    <div class="country-title">${chip(country)}<div><h1>${esc(country.name)}</h1><p class="muted">${esc(country.region)} · World Bank WDI, 2014–2023</p></div></div>
  </section>

  <section class="card">
    <div class="card-head"><div><h2>Trend · ${esc(tabInd.label)}</h2><p class="muted">${esc(tabInd.unit)} · 2014–2023 · Source: World Bank WDI</p></div></div>
    <div class="tabs" role="tablist">
      ${INDICATORS.map((i) => `<button type="button" role="tab" aria-selected="${i.key === tab}" class="tab${i.key === tab ? ' on' : ''}" data-tab="${i.key}">${esc(i.label)}</button>`).join('')}
    </div>
    ${lineChart([{ label: country.name, points: country.series[tab] }], { yLabel: tabInd.label, height: 200 })}
    <p class="source">Missing years are gaps in the line: the World Bank published no value for ${esc(country.name)} in those years.</p>
  </section>

  <section class="stat-grid">
    ${PROFILE_CARDS.map((k) => {
      const ind = INDICATOR_MAP[k];
      const l = latestOf(country.series[k]);
      const chg = changePct(country.series[k]);
      return `<div class="stat-card">
        <span class="stat-label">${esc(ind.label)}</span>
        <span class="stat-num">${ind.format(l.value)}</span>
        <span class="stat-meta">${l.year ? `latest ${l.year}` : 'not published'} · 10-yr ${fmtChange(chg)}</span>
      </div>`;
    }).join('')}
  </section>

  <section class="card">
    <div class="card-head"><div><h2>All indicators · ${esc(country.name)}</h2><p class="muted">Latest published value, and the change across the decade.</p></div></div>
    <div class="table-wrap"><table class="data-table">
      <thead><tr><th>Indicator</th><th>Latest value</th><th>Year</th><th>10-year change</th></tr></thead>
      <tbody>
        ${INDICATORS.map((ind) => {
          const l = latestOf(country.series[ind.key]);
          return `<tr><td>${esc(ind.label)} <span class="muted">(${esc(ind.unit)})</span></td><td class="num">${ind.format(l.value)}</td><td class="num">${l.year ?? '—'}</td><td class="num">${fmtChange(changePct(country.series[ind.key]))}</td></tr>`;
        }).join('')}
      </tbody>
    </table></div>
    ${sourceLine(2023)}
  </section>

  <section class="card">
    <div class="card-head"><div><h2>Peers in ${esc(country.region)}</h2><p class="muted">GDP per capita, 2023 — ${esc(country.name)} highlighted.</p></div></div>
    ${hbarList(peers.map((r) => ({
      label: r.country.name,
      value: r.value,
      display: `${INDICATOR_MAP.gdppc.format(r.value)} · ${r.year}`,
      color: r.country.code === country.code ? '#E8490F' : undefined,
    })))}
    ${sourceLine(2023)}
  </section>`;

  root.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      window.location.hash = `#/country/${country.code}?tab=${btn.dataset.tab}`;
    });
  });
}

// ------------------------------------------------------------- compare ----
const COMPARE_DEFAULTS = ['IDN', 'USA', 'CHN', 'JPN'];

export function renderCompare(data, params, root) {
  const key = INDICATOR_MAP[params.i] ? params.i : 'gdp';
  const ind = INDICATOR_MAP[key];
  let codes = (params.c || '').split(',').map((s) => s.trim().toUpperCase()).filter((c) => data.byCode[c]);
  if (codes.length === 0) codes = [...COMPARE_DEFAULTS];
  codes = [...new Set(codes)].slice(0, 4);
  const picked = codes.map((c) => data.byCode[c]);
  const latestYear = 2023;

  // One group per country, one bar each: country names sit under their bars.
  const barGroups = picked.map((c) => ({
    label: c.name,
    values: [latestOf(c.series[key].filter((p) => p.year <= latestYear)).value],
  }));
  const barNote = barScale(barGroups.flatMap((g) => g.values)).sqrt
    ? 'bars use a square-root scale so smaller economies stay visible'
    : '';

  root.innerHTML = `
  <section class="card">
    <div class="card-head"><div><h2>Compare countries</h2><p class="muted">Up to four countries, one indicator at a time. Change any picker and the charts follow.</p></div></div>
    <div class="compare-controls">
      <label class="select-label">Indicator
        <select id="compare-indicator">
          ${INDICATORS.map((i) => `<option value="${i.key}"${i.key === key ? ' selected' : ''}>${i.label} (${i.unit})</option>`).join('')}
        </select>
      </label>
      ${[0, 1, 2, 3].map((i) => `
        <label class="select-label">Country ${i + 1}
          <select class="compare-country" data-slot="${i}">
            <option value="">— none —</option>
            ${data.countries.map((c) => `<option value="${c.code}"${picked[i] && picked[i].code === c.code ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}
          </select>
        </label>`).join('')}
    </div>
    <div class="legend">${picked.map((c, i) => `<span class="legend-item"><span class="legend-swatch" style="background:${['#0F766E', '#E8490F', '#E9A319', '#1D4ED8'][i]}"></span>${esc(c.name)}</span>`).join('')}</div>
    <h3>Latest value · ${esc(ind.label)} (${esc(ind.unit)})</h3>
    ${groupedBars(barGroups, { yLabel: ind.label, height: 120 })}
    <h3>Trend · ${esc(ind.label)}, 2014–2023</h3>
    ${lineChart(picked.map((c) => ({ label: c.name, points: c.series[key] })), { yLabel: ind.label, height: 145 })}
    ${sourceLine(2023, barNote)}
  </section>

  <section class="card">
    <div class="card-head"><div><h2>Values side by side</h2><p class="muted">Latest published value for each country.</p></div></div>
    <div class="table-wrap"><table class="data-table">
      <thead><tr><th>Country</th>${picked.map((c) => `<th class="num"><a href="${countryUrl(c.code)}">${esc(c.name)}</a></th>`).join('')}</tr></thead>
      <tbody>
        ${INDICATORS.map((rowInd) => `<tr><td>${esc(rowInd.label)} <span class="muted">(${esc(rowInd.unit)})</span></td>${picked.map((c) => {
          const l = latestOf(c.series[rowInd.key]);
          return `<td class="num">${rowInd.format(l.value)}${l.year ? ` <span class="muted">(${l.year})</span>` : ''}</td>`;
        }).join('')}</tr>`).join('')}
      </tbody>
    </table></div>
    ${sourceLine(2023)}
  </section>`;

  function apply() {
    const indKey = root.querySelector('#compare-indicator').value;
    const chosen = [...root.querySelectorAll('.compare-country')].map((s) => s.value).filter(Boolean);
    const c = chosen.length ? chosen.join(',') : COMPARE_DEFAULTS.join(',');
    window.location.hash = `#/compare?c=${c}&i=${indKey}`;
  }
  root.querySelector('#compare-indicator').addEventListener('change', apply);
  root.querySelectorAll('.compare-country').forEach((sel) => sel.addEventListener('change', apply));
}

// ------------------------------------------------------------ rankings ----
export function renderRankings(data, params, root) {
  const key = INDICATOR_MAP[params.i] ? params.i : 'gdp';
  const ind = INDICATOR_MAP[key];
  const year = Number(params.y) >= 2014 && Number(params.y) <= 2023 ? Number(params.y) : 2023;
  const rows = rankBy(data, key, year);

  root.innerHTML = `
  <section class="card">
    <div class="card-head"><div><h2>Rankings · ${esc(ind.label)}</h2><p class="muted">All 30 countries, ranked by the latest published value at or before the chosen year.</p></div></div>
    <div class="compare-controls">
      <label class="select-label">Indicator
        <select id="rank-indicator">
          ${INDICATORS.map((i) => `<option value="${i.key}"${i.key === key ? ' selected' : ''}>${i.label} (${i.unit})</option>`).join('')}
        </select>
      </label>
      <label class="select-label">Year
        <select id="rank-year">
          ${data.years.slice().reverse().map((y) => `<option value="${y}"${y === year ? ' selected' : ''}>${y}</option>`).join('')}
        </select>
      </label>
    </div>
    <div class="table-wrap"><table class="data-table rank-table">
      <thead><tr><th>#</th><th>Country</th><th>Value</th><th>Year</th><th class="bar-col">Share of leader</th></tr></thead>
      <tbody>
        ${rows.map((r, i) => {
          const pct = rows[0].value ? (r.value / rows[0].value) * 100 : 0;
          return `<tr>
            <td class="num rank-num">${i + 1}</td>
            <td><a href="${countryUrl(r.country.code)}">${chip(r.country)} ${esc(r.country.name)}</a></td>
            <td class="num"><strong>${ind.format(r.value)}</strong></td>
            <td class="num">${r.year}</td>
            <td class="bar-col"><span class="mini-bar"><span class="mini-fill" style="width:${pct.toFixed(1)}%"></span></span></td>
          </tr>`;
        }).join('')}
      </tbody>
    </table></div>
    <p class="muted">${rows.length} of 30 countries published a value for ${esc(ind.label)} by ${year}.</p>
    ${sourceLine(year)}
  </section>`;

  function apply() {
    const indKey = root.querySelector('#rank-indicator').value;
    const y = root.querySelector('#rank-year').value;
    window.location.hash = `#/rankings?i=${indKey}&y=${y}`;
  }
  root.querySelector('#rank-indicator').addEventListener('change', apply);
  root.querySelector('#rank-year').addEventListener('change', apply);
}

// --------------------------------------------------------------- about ----
export function renderAbout(data, _params, root) {
  const present = data.countries.reduce((n, c) => n + INDICATORS.reduce((m, ind) => m + c.series[ind.key].filter((p) => p.value !== null).length, 0), 0);
  const total = data.countries.length * INDICATORS.length * data.years.length;
  root.innerHTML = `
  <section class="card about">
    <h1>About NEGARA</h1>
    <p class="lede">NEGARA is a small, original statistics explorer. It shows real national
      statistics for 30 countries across 10 indicators and a decade — nothing
      more, nothing invented.</p>
    <h2>Sources</h2>
    <p>Every figure comes from the World Bank's <strong>World Development
      Indicators</strong> (CC BY-4.0), fetched on 26 November 2026 and bundled
      with the site, so the site works with no network request. The indicator
      codes are listed in the site's data file; the World Bank publishes the
      same series at data.worldbank.org.</p>
    <h2>Coverage</h2>
    <ul>
      <li><strong>${data.countries.length} countries</strong> — the world's largest economies plus a spread across every World Bank region.</li>
      <li><strong>${INDICATORS.length} indicators</strong> — GDP, GDP per capita, population, life expectancy, inflation, unemployment, internet use, CO₂ per capita, exports and the Gini index.</li>
      <li><strong>${data.years[0]}–${data.years[data.years.length - 1]}</strong> — ${present.toLocaleString('en-US')} of ${total.toLocaleString('en-US')} country-indicator-year values published (${((present / total) * 100).toFixed(1)}%).</li>
    </ul>
    <h2>Method</h2>
    <ul>
      <li>Values are rounded to four significant digits; money is shown in current US dollars, as published.</li>
      <li>Where the World Bank published no value for a year, the site shows "—" and the trend line leaves a gap. Nothing is interpolated or estimated.</li>
      <li>Rankings use the latest published value at or before the chosen year, so a sparsely surveyed indicator such as the Gini index still ranks fairly; the year of each value is shown.</li>
      <li>"10-year change" compares the first and last published values in the decade.</li>
    </ul>
    <h2>What this site is not</h2>
    <p>It is not affiliated with the World Bank or any national statistics
      office, and it is not a news site: figures change only when the World
      Bank republishes them. For the newest release of any series, check the
      World Bank's own data portal.</p>
    <p class="source">Source: World Bank, World Development Indicators (CC BY-4.0) · fetched 2026-11-26 · NEGARA is an original design; "Negara" is Indonesian for "country".</p>
  </section>`;
}
