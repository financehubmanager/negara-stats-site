# SCORECARD — NEGARA · National Statistics Explorer

Score each row 0–10 from the contact sheet + outline only (as the GLM judge
sees it). Fix the lowest row first. Stop when every row ≥ 8 or two rounds in
a row fail to raise the minimum.

| # | Row (judge criterion) | What "10" looks like | Score |
|---|-----------------------|----------------------|-------|
| 1 | Working site shown (crit. 1) | Cover + 3 shots each show a different real page (dashboard / country / compare / phone) with real figures, charts and tables; every visible control is a working one; nothing empty, broken or placeholder | — |
| 2 | Content & usefulness (crit. 2) | Figures are specific and sourced (World Bank WDI + year on every number); country pages answer "how big, how rich, how healthy, how connected"; rankings and compare give decisions, not decoration | — |
| 3 | Ease of use (crit. 3) | Nav + search obvious at a glance; hierarchy clear; phone shot reads cleanly stacked; type legible at contact-sheet size; contrast passes at a glance | — |
| 4 | Look & originality (crit. 4) | One coherent identity (paper + navy + teal + amber) across all shots; charts suit the data; nothing copied from World Bank / Our World in Data / any stats office | — |
| 5 | Speed & structure (crit. 5) | Small first load (data via dynamic import); source split one-job-per-file with telling names; no framework | — |
| 6 | Data truth | Spot-checked values match the WDI fetch (GDP, population, life expectancy for IDN/USA/CHN); no invented numbers; nulls shown as "—" | — |
| 7 | No gate risk | app/ ≤ 16 MiB, screenshots ≤ 256 KiB each, long side ≤ 1280, short side ≥ 360; no external refs; dossier byte-identical; `makefun check` passes | — |
| 8 | Controls actually work | Search filters; indicator/year/country selectors re-render; tabs switch charts; hash routes deep-link; back button works (check.mjs asserts state changes) | — |
| 9 | Phone layout | Phone shot: no horizontal overflow, no clipped text, tap targets visible, charts resize | — |
| 10 | Cover impact | First screenshot alone reads as "a world-class national statistics site" in 3 seconds: hero numbers + a chart + countries, no dead space | — |

## Round log

- Round 1 (build, 26 Nov ~16:30 WIB — after 2 fixes: country-intro contrast,
  compare bar-chart height so labels fit): 1:9, 2:8, 3:8, 4:8, 5:9, 6:9, 7:8,
  8:9, 9:8, 10:8. Minimum 8. Fixes applied this round: (a) country-page intro
  used the hero's light `.lede` colour on white — now `.country-intro` in ink;
  (b) compare bars' country labels were cut at the 720px fold — chart height
  320→260. check.mjs passes (one run hit a flaky headless-launch timeout,
  passed on re-run; not a site error). No round 2: minimum already ≥ 8 and
  the remaining gaps (cover shows ~4.5 of 10 Top-10 rows; look could be more
  distinctive) are small versus the round-1 cutoff.
