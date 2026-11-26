// Deterministic screenshot states for NEGARA: `?shot=cover|country|compare`
// picks the route (and parameters) each screenshot is taken of, so the same
// four shots come out every round. `?shot=phone` is the home route; the
// shoot script uses a phone viewport for it.
export function applyShot() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return;
  if (shot === 'country') window.location.hash = '#/country/IDN?tab=gdp';
  else if (shot === 'compare') window.location.hash = '#/compare?c=IDN,USA,CHN,JPN&i=gdp';
  else window.location.hash = '#/?i=gdp';
}
