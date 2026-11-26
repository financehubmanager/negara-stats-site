// NEGARA boot + hash router. Routes: #/ (home), #/country/XXX,
// #/compare?c=A,B,C&i=gdp, #/rankings?i=gdp&y=2023, #/about.
// Every route is a real page rendered from the bundled WDI data.
import { loadData } from './data.js';
import { attachSearch } from './search.js';
import { renderHome, renderCountry, renderCompare, renderRankings, renderAbout } from './views.js';
import { applyShot } from './shots.js';

const viewEl = document.getElementById('view');
const searchInput = document.getElementById('site-search');
const searchResults = document.getElementById('search-results');

let data = null;
let currentRoute = '';

function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const params = new URLSearchParams(queryPart || '');
  const segs = pathPart.split('/').filter(Boolean);
  return { segs, params };
}

async function render() {
  if (!data) {
    viewEl.innerHTML = '<section class="card"><p class="muted">Loading statistics…</p></section>';
    data = await loadData();
  }
  const { segs, params } = parseHash();
  const p = Object.fromEntries(params.entries());
  const route = segs.join('/') || 'home';
  currentRoute = route;
  window.scrollTo(0, 0);
  if (segs[0] === 'country') renderCountry(data, { code: segs[1] || '', tab: p.tab }, viewEl);
  else if (segs[0] === 'compare') renderCompare(data, { c: p.c || '', i: p.i || '' }, viewEl);
  else if (segs[0] === 'rankings') renderRankings(data, { i: p.i || '', y: p.y || '' }, viewEl);
  else if (segs[0] === 'about') renderAbout(data, p, viewEl);
  else renderHome(data, { i: p.i || '' }, viewEl);
  document.querySelectorAll('.site-nav a').forEach((a) => {
    const href = a.getAttribute('href') || '';
    a.classList.toggle('on', href === `#/${segs[0] === 'country' ? '' : segs[0] || ''}` && segs[0] !== 'country');
  });
}

window.addEventListener('hashchange', render);

// State hook for scripts/check.mjs and scripts/shoot.mjs.
window.__site = {
  state() {
    return {
      route: currentRoute,
      loaded: data !== null,
      countries: data ? data.countries.length : 0,
      rendered: viewEl ? viewEl.textContent.length : 0,
      title: document.title,
    };
  },
};

(async () => {
  applyShot();
  await render();
  if (data) {
    attachSearch(searchInput, searchResults, data, (code) => {
      window.location.hash = `#/country/${code}`;
    });
  }
})();
