// Data access for NEGARA. The bundled WDI file is loaded lazily with a
// dynamic import() so the first load stays small (criterion 5); everything
// else in the site works from the in-memory tables this module builds.
import { fmtMoney, fmtPct, fmtYears, fmtPlain, fmtCompact } from './format.js';

// Indicator catalogue: key, label, unit, and how its values are formatted.
export const INDICATORS = [
  { key: 'gdp', label: 'GDP', unit: 'current US$', format: (v) => fmtMoney(v, true) },
  { key: 'gdppc', label: 'GDP per capita', unit: 'current US$', format: (v) => fmtMoney(v, false) },
  { key: 'pop', label: 'Population', unit: 'people', format: (v) => fmtCompact(v) },
  { key: 'life', label: 'Life expectancy', unit: 'years', format: (v) => fmtYears(v) },
  { key: 'infl', label: 'Inflation (CPI)', unit: '% per year', format: (v) => fmtPct(v, 2) },
  { key: 'unemp', label: 'Unemployment', unit: '% of labour force', format: (v) => fmtPct(v, 1) },
  { key: 'internet', label: 'Internet users', unit: '% of population', format: (v) => fmtPct(v, 1) },
  { key: 'co2', label: 'CO₂ per capita', unit: 'metric tons', format: (v) => fmtPlain(v, 2) },
  { key: 'exports', label: 'Exports', unit: '% of GDP', format: (v) => fmtPct(v, 1) },
  { key: 'gini', label: 'Gini index', unit: '0–100', format: (v) => fmtPlain(v, 1) },
];

export const INDICATOR_MAP = Object.fromEntries(INDICATORS.map((i) => [i.key, i]));

let loaded = null;

export async function loadData() {
  if (loaded) return loaded;
  const mod = await import('../data/wdi.js');
  const countries = mod.COUNTRIES.map((c) => {
    const series = {};
    for (const ind of INDICATORS) {
      series[ind.key] = mod.YEARS.map((year, i) => ({ year, value: c[ind.key][i] ?? null }));
    }
    return { code: c.code, name: c.name, region: c.region, series };
  });
  loaded = {
    meta: mod.META,
    years: mod.YEARS,
    countries,
    byCode: Object.fromEntries(countries.map((c) => [c.code, c])),
  };
  return loaded;
}

export function getCountry(data, code) {
  return data.byCode[(code || '').toUpperCase()] ?? null;
}

// Latest non-null value of a series, with its year. Null when never published.
export function latestOf(points) {
  for (let i = points.length - 1; i >= 0; i -= 1) {
    if (points[i].value !== null && points[i].value !== undefined) {
      return { year: points[i].year, value: points[i].value };
    }
  }
  return { year: null, value: null };
}

// Countries ranked by an indicator at a year (latest non-null at or before
// that year is used, so a sparse series like Gini still ranks fairly).
export function rankBy(data, key, year) {
  const rows = [];
  for (const c of data.countries) {
    const pts = c.series[key].filter((p) => p.year <= year);
    const latest = latestOf(pts);
    if (latest.value !== null) rows.push({ country: c, year: latest.year, value: latest.value });
  }
  rows.sort((a, b) => b.value - a.value);
  return rows;
}

export function regionsOf(data) {
  const seen = [];
  for (const c of data.countries) if (!seen.includes(c.region)) seen.push(c.region);
  return seen;
}

// Region chip colours: one distinct colour per World Bank region (v2 palette).
export const REGION_COLORS = {
  'East Asia & Pacific': '#0F766E',
  'North America': '#14532D',
  'Europe & Central Asia': '#1D4ED8',
  'South Asia': '#D97706',
  'Latin America & Caribbean': '#E8490F',
  'Middle East & North Africa': '#7C3AED',
  'Sub-Saharan Africa': '#15803D',
};

export function regionColor(region) {
  return REGION_COLORS[region] || '#5B6B7C';
}

// Combined figures for the hero strip: the 30 countries together.
export function worldTotals(data, year) {
  let gdp = 0;
  let pop = 0;
  let lifeSum = 0;
  let lifeN = 0;
  for (const c of data.countries) {
    const g = latestOf(c.series.gdp.filter((p) => p.year <= year));
    const p = latestOf(c.series.pop.filter((p) => p.year <= year));
    const l = latestOf(c.series.life.filter((p) => p.year <= year));
    if (g.value !== null) gdp += g.value;
    if (p.value !== null) pop += p.value;
    if (l.value !== null) { lifeSum += l.value; lifeN += 1; }
  }
  return { gdp, pop, lifeAvg: lifeN ? lifeSum / lifeN : null, countries: data.countries.length };
}
