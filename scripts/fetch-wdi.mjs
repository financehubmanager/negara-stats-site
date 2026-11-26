// Fetch real World Bank WDI data once at build time and bundle it as
// app/data/wdi.js (one compact line per country). The site itself makes no
// network request at runtime: it only reads the bundled file.
// Usage: node scripts/fetch-wdi.mjs [--out app/data/wdi.js]
// Raw API responses are saved under /tmp/wdi-raw/ (outside the repo) for
// spot-checking; only the compact wdi.js is committed.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const args = process.argv.slice(2);
const outIndex = args.indexOf('--out');
const outFile = outIndex === -1 ? join(root, 'app', 'data', 'wdi.js') : args[outIndex + 1];

// 30 countries, 10 WDI indicators, 2014-2023. Regions are the World Bank's.
const COUNTRIES = [
  ['IDN', 'Indonesia', 'East Asia & Pacific'],
  ['USA', 'United States', 'North America'],
  ['CHN', 'China', 'East Asia & Pacific'],
  ['JPN', 'Japan', 'East Asia & Pacific'],
  ['DEU', 'Germany', 'Europe & Central Asia'],
  ['GBR', 'United Kingdom', 'Europe & Central Asia'],
  ['FRA', 'France', 'Europe & Central Asia'],
  ['IND', 'India', 'South Asia'],
  ['BRA', 'Brazil', 'Latin America & Caribbean'],
  ['CAN', 'Canada', 'North America'],
  ['AUS', 'Australia', 'East Asia & Pacific'],
  ['KOR', 'South Korea', 'East Asia & Pacific'],
  ['RUS', 'Russia', 'Europe & Central Asia'],
  ['MEX', 'Mexico', 'Latin America & Caribbean'],
  ['TUR', 'Türkiye', 'Europe & Central Asia'],
  ['SAU', 'Saudi Arabia', 'Middle East & North Africa'],
  ['NGA', 'Nigeria', 'Sub-Saharan Africa'],
  ['EGY', 'Egypt', 'Middle East & North Africa'],
  ['ZAF', 'South Africa', 'Sub-Saharan Africa'],
  ['VNM', 'Vietnam', 'East Asia & Pacific'],
  ['THA', 'Thailand', 'East Asia & Pacific'],
  ['MYS', 'Malaysia', 'East Asia & Pacific'],
  ['SGP', 'Singapore', 'East Asia & Pacific'],
  ['NLD', 'Netherlands', 'Europe & Central Asia'],
  ['CHE', 'Switzerland', 'Europe & Central Asia'],
  ['SWE', 'Sweden', 'Europe & Central Asia'],
  ['NOR', 'Norway', 'Europe & Central Asia'],
  ['POL', 'Poland', 'Europe & Central Asia'],
  ['ARG', 'Argentina', 'Latin America & Caribbean'],
  ['KEN', 'Kenya', 'Sub-Saharan Africa'],
];

// key: short key used by the site, wdi: WDI indicator code, unit: display unit.
const INDICATORS = [
  ['gdp', 'NY.GDP.MKTP.CD', 'current US$'],
  ['gdppc', 'NY.GDP.PCAP.CD', 'current US$'],
  ['pop', 'SP.POP.TOTL', 'people'],
  ['life', 'SP.DYN.LE00.IN', 'years'],
  ['infl', 'FP.CPI.TOTL.ZG', '% per year'],
  ['unemp', 'SL.UEM.TOTL.ZS', '% of labour force'],
  ['internet', 'IT.NET.USER.ZS', '% of population'],
  ['co2', 'EN.GHG.CO2.PC.CE.AR5', 'metric tons per capita'],
  ['exports', 'NE.EXP.GNFS.ZS', '% of GDP'],
  ['gini', 'SI.POV.GINI', 'index (0-100)'],
];

const YEARS = [];
for (let y = 2014; y <= 2023; y += 1) YEARS.push(y);
const CODES = COUNTRIES.map(([c]) => c).join(';');

// Round to 4 significant digits so the bundle stays small; null stays null.
function round4(v) {
  if (v === null || v === undefined) return null;
  if (v === 0) return 0;
  const mag = Math.floor(Math.log10(Math.abs(v)));
  const factor = Math.pow(10, 3 - mag);
  return Math.round(v * factor) / factor;
}

const rawDir = '/tmp/wdi-raw';
mkdirSync(rawDir, { recursive: true });

// series[code][indicatorKey][year] = value | null
const series = {};
for (const [code] of COUNTRIES) {
  series[code] = {};
  for (const [key] of INDICATORS) series[code][key] = {};
}

for (const [key, wdi] of INDICATORS) {
  const url = `https://api.worldbank.org/v2/country/${CODES}/indicator/${wdi}?format=json&date=2014:2023&per_page=20000`;
  const res = await fetch(url, { headers: { accept: 'application/json' } });
  if (!res.ok) throw new Error(`WDI ${wdi}: HTTP ${res.status}`);
  const json = await res.json();
  writeFileSync(join(rawDir, `${key}.json`), JSON.stringify(json));
  const rows = Array.isArray(json) ? json[1] : null;
  if (!Array.isArray(rows)) throw new Error(`WDI ${wdi}: unexpected response`);
  for (const row of rows) {
    const code = row.countryiso3code;
    const year = Number(row.date);
    if (series[code] && YEARS.includes(year)) series[code][key][year] = round4(row.value);
  }
  console.log(key, wdi, 'rows:', rows.length);
}

// Coverage report: how many of the 10 years each country/indicator has.
let missing = 0;
let present = 0;
for (const [code] of COUNTRIES) {
  for (const [key] of INDICATORS) {
    for (const y of YEARS) {
      if (series[code][key][y] === undefined || series[code][key][y] === null) missing += 1;
      else present += 1;
    }
  }
}
console.log(`values present: ${present}, missing/null: ${missing} of ${present + missing}`);

// Emit one line per country: compact, readable, and small in the dossier.
const lines = [];
lines.push('// NEGARA data: World Bank World Development Indicators (CC BY-4.0),');
lines.push('// fetched 2026-11-26 by scripts/fetch-wdi.mjs, years 2014-2023.');
lines.push('// Values rounded to 4 significant digits; null = not published by WDI.');
lines.push('// Source for every figure shown: "World Bank WDI".');
lines.push('export const META = {');
lines.push(`  source: 'World Bank, World Development Indicators (CC BY-4.0)',`);
lines.push(`  fetched: '2026-11-26',`);
lines.push(`  years: [${YEARS.join(', ')}],`);
lines.push('  indicators: {');
for (const [key, wdi, unit] of INDICATORS) {
  lines.push(`    ${key}: { code: '${wdi}', unit: '${unit}' },`);
}
lines.push('  },');
lines.push('};');
lines.push('export const COUNTRIES = [');
for (const [code, name, region] of COUNTRIES) {
  const parts = [];
  for (const [key] of INDICATORS) {
    const vals = YEARS.map((y) => {
      const v = series[code][key][y];
      return v === undefined || v === null ? 'null' : String(v);
    }).join(',');
    parts.push(`${key}:[${vals}]`);
  }
  lines.push(`  { code: '${code}', name: '${name}', region: '${region}', ${parts.join(', ')} },`);
}
lines.push('];');
lines.push(`export const YEARS = [${YEARS.join(', ')}];`);
lines.push('');

mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, lines.join('\n'));
console.log(`wrote ${outFile} (${lines.length} lines)`);
