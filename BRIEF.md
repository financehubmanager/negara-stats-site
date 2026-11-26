# BRIEF — NEGARA · National Statistics Explorer

## The contract (make.fun bounty "Make the best national statistics site", 26–29 Nov 2026)

- A complete, original national statistics site. Static files under `app/`, no
  build step, no network request at runtime (every file local; data bundled).
- Works in desktop Chrome and on a phone. 3–4 real screenshots under
  `screenshots/` (first by name is the cover; one may be phone-sized).
- The AI judge (GLM) compares entries two at a time from (a) a contact sheet
  of the screenshots (cover large on top, the rest small below) and (b) a short
  outline of the source (file paths + first declarations). Screenshots decide
  almost everything.
- Judge criteria, most important first:
  1. A working national statistics site SHOWN in screenshots: the pages,
     charts and sections a visitor exploring a country's statistics needs,
     each reached by a link, with real figures in place and every control
     doing what it says, nothing empty, broken or placeholder. Screenshots
     and outline must agree; a page with no code behind it counts for nothing.
  2. Content and usefulness: written for people looking up a country's
     statistics, complete and specific, each figure with its source and year,
     answering what they came for.
  3. Ease of use: clear navigation and hierarchy, main things found at a
     glance, layout that works on a phone, readable type and contrast.
  4. Look and originality: an original design with its own identity, a
     coherent palette and type, charts and layout that suit the purpose.
     Never copy another site's brand, text or images.
  5. Speed and structure: a smaller first load on the Totals line (fewer
     gzipped bytes and files; what `import()` loads later is not in it), no
     heavy framework where none is needed, source split into files with one
     clear job each, named for what they do.
- Gate (must pass or the entry scores 0): app/ ≤ 993 files/dirs, ≤ 16 MiB,
  index.html ≤ 1 MiB, no symlinks, no network references (everything local or
  `data:`), screenshots 3–4, each ≤ 256 KiB, long side ≤ 1280, short side
  ≥ 360, dossier byte-identical to what `buildDossier` writes, MIT LICENSE,
  repo created after the bounty opened (26 Nov 2026 05:39 UTC), public,
  owned by financehubmanager. Transcripts: ≥30% authored lines, ≤40% unwritten lines,
  ≥5 assistant turns with text, ≥2 revising writes of some file,
  entrypoint main.ts has ≥1 authored line.
- Deadline: entries close 29 Nov 2026 05:39 UTC (12:39 WIB). Blind rounds:
  cutoffs 26 Nov 23:39 UTC, 27 Nov 17:39 UTC, 28 Nov 11:39 UTC, final
  29 Nov 05:39 UTC. Top 10 share $50 ($5 each). No public ranks until results.

## The site

**Title:** NEGARA — National Statistics Explorer. ("Negara" is Indonesian for
"country / nation": an original identity, not a copy of any statistics
office's brand.)

**Data (real, bundled, no runtime network):** World Bank World Development
Indicators, fetched once at build time by `scripts/fetch-wdi.mjs` from
api.worldbank.org and bundled as `app/data/wdi.js`. 30 countries, 10
indicators, years 2014–2023. Every figure on the site carries its source
("World Bank WDI") and year; missing values are shown as "—" (never invented).

**Indicators (10):** GDP (current US$), GDP per capita, population, life
expectancy at birth, inflation (CPI, annual %), unemployment (% of labour
force), individuals using the Internet (% of population), CO2 emissions per
capita, exports of goods & services (% of GDP), Gini index.

**Countries (30):** Indonesia, United States, China, Japan, Germany, United
Kingdom, France, India, Brazil, Canada, Australia, South Korea, Russia,
Mexico, Türkiye, Saudi Arabia, Nigeria, Egypt, South Africa, Vietnam,
Thailand, Malaysia, Singapore, Netherlands, Switzerland, Sweden, Norway,
Poland, Argentina, Kenya. Each with region + income group.

**Views (hash routes, every one a real page with real data):**
1. `#/` — Home dashboard: hero with live "world in numbers" strip, search,
   Top 10 by GDP horizontal bar chart, indicator explorer (pick an indicator,
   see the Top 10 + a 10-year trend for the leader), country grid grouped by
   region, "featured country" card (Indonesia).
2. `#/country/IDN` — Country profile: flag-colour code chip, key-figure cards
   (latest year, with year shown), 10-year trend chart with indicator tabs,
   full indicator table (value, year, 10-year change), "vs peers" mini-bars.
3. `#/compare?c=IDN,USA,CHN,JPN` — Compare up to 4 countries: grouped bars
   for the latest year + multi-line 10-year trend + value table, per
   indicator. Country pickers are real `<select>`s.
4. `#/rankings?i=gdp` — Rankings: full 30-country table for the chosen
   indicator, rank, value, year, bar scaled to the leader; year selector
   2014–2023; indicator selector.
5. `#/about` — Sources & method: World Bank WDI (CC BY-4.0), coverage,
   missing-data policy, how figures are rounded, what the site does not do.

**Every control works:** search filters live; selectors re-render; tabs switch
charts; compare pickers update charts and table; year selector re-ranks;
hash routes are deep-linkable and back-button safe.

## Look (one style, no placeholders)

- Official-statistics-office clarity, not a dashboard cliché: paper-white
  background (#F7F5F0 warm paper), deep ink navy (#10233A) headers and text,
  one teal accent (#0E7C7B) for data + links, one amber (#D97706) for
  highlights. System font stack only (no webfonts — no network).
- Charts are hand-rolled SVG (crisp at any size, legible when shrunk to the
  contact sheet): line + area trend charts with labelled axes, horizontal bar
  charts with value labels, grouped bars for compare. Numbers use tabular
  figures; big values are abbreviated ($18.5T, 1.41B) with the exact figure in
  the table.
- No flags as emoji (they render inconsistently); country identity is a
  two-letter code chip in the country's region colour + full name.
- No lorem, no "coming soon", no empty states: every section has real data.

## Structure (criterion 5 — the judge reads file/function names)

One job per file, named for what it does:
- `app/index.html` — shell, nav, search, view mount points, footer
- `app/css/style.css` — all styles: layout, cards, tables, charts, phone
- `app/js/main.js` — boot + hash router + view switching
- `app/js/data.js` — data loading (`import()` of wdi.js, lazy) + lookups
- `app/js/format.js` — number/currency/percent formatting, change calc
- `app/js/charts.js` — SVG line/area chart + horizontal/grouped bar chart
- `app/js/views.js` — the five view renderers (home, country, compare,
  rankings, about)
- `app/js/search.js` — country search (filter, keyboard, results list)
- `app/js/shots.js` — deterministic `?shot=` states for the screenshots
- `app/data/wdi.js` — bundled WDI data (one line per country, generated by
  `scripts/fetch-wdi.mjs`; values rounded, nulls kept as null)
- `main.ts` — copies app/ + screenshots/ to /output, writes dossier.json
- `serve.ts` — local static server for testing
- `scripts/fetch-wdi.mjs` — build-time WDI fetch (not shipped in app/)
- `scripts/check.mjs` — headless load check (no console errors, not blank,
  routes render, controls work)
- `scripts/shoot.mjs` — the same 4 deterministic shots every round

## Screenshot plan (the cover decides the first impression)

1280×720 JPEG (phone shot 390×844), each ≤ 256 KiB. First by name is the cover.
1. `1-cover.jpg` — home dashboard: hero numbers, Top-10 GDP bars, country
   grid. The whole site in one frame.
2. `2-country.jpg` — Indonesia country page: key-figure cards + trend chart.
3. `3-compare.jpg` — compare view: 4 countries, grouped bars + trend lines.
4. `4-phone.jpg` — home at phone size (390×844): stacked cards, readable type.

## Verification loop

Build → `node scripts/check.mjs` (load, no console errors, not blank, routes
render, search/compare/selectors change state) → `node scripts/shoot.mjs`
(same 4 shots every round) → fresh critic scores SCORECARD.md rows from the
contact sheet only → fix the lowest row → repeat. Stop when every row ≥ 8,
or two rounds in a row fail to raise the minimum, or the deadline forces a
submit. Data values are spot-checked against the World Bank API response
(saved next to the fetch script's output) before the first submit.
