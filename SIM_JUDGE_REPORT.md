# SIM-JUDGE REPORT — best-national-statistics-site-20261126-0539

- Model proxy: gemini-3-flash-preview (Gemini; BUKAN juri asli z-ai/glm-5.3-flash — sinyal RELATIF, bukan prediksi rank)
- NEW: /home/hatch/workspace/makefun/stats-site
- OLD: /tmp/negara-v3-old
- Panggilan Gemini: 2 (max 8/run) | token total: 13011
- Panel win rate NEW: 0.00 (0.0/1 duel)

## Verdict: ITERASI LAGI

new does NOT beat old in the sim duel: do not spend submit quota on this revision; use the deciding criterion + reasons below as the next fix brief

## Duel

### NEW vs OLD

- call order NEW-first: winner OLD margin +1, deciding criterion #5; reason: Both entries are identical in features and design, but Entry B is slightly more optimized, resulting in a smaller first load size.
  - k1: tie — Both entries provide an identical, fully functional statistics explorer with real data and charts.
  - k2: tie — The content, data sources, and indicators are identical in both entries.
  - k3: tie — Navigation, layout, and mobile responsiveness are identical.
  - k4: tie — The visual design, color palette, and chart styles are identical.
  - k5: B — Entry B has a slightly smaller first load size (18367 vs 18390 bytes gzip).
- call order OLD-first: winner OLD margin +1, deciding criterion #5; reason: The entries are identical in features and design, but Entry A is slightly more optimized with a smaller total file size.
  - k1: tie — Both entries show an identical, fully functional statistics explorer with real data and charts.
  - k2: tie — Both provide the same specific World Bank data and useful comparative features.
  - k3: tie — Both feature the same clear navigation and responsive layout.
  - k4: tie — Both share the same original design, color palette, and chart styling.
  - k5: A — Entry A has a slightly smaller first-load size (18367 bytes vs 18390 bytes gzip).
- **hasil duel: OLD (avg margin -1.0)**

## Framing yang direplikasi (RULES.txt kit, dossier-view/v1)

- Contact sheet: cover di atas muat 768x480, sisanya sebaris di bawah di sel kecil (140px), tidak pernah diperbesar; satu JPEG per entry.
- Outline: outline.txt bila ada, else teks dossier.json dipotong ~3.500 karakter, else daftar file + deklarasi pertama.
- Duel: tanpa seri, margin 1-5, 2 panggilan (dua urutan), skor = rata-rata; kriteria pertama yang berbeda memutuskan kecuali kriteria berikut berbeda jauh lebih besar.

## Batasan jujur

- Model proxy (Gemini) seleranya BERBEDA dari juri asli (GLM-5.3-flash). Sim mengukur 'apakah revisi mengalahkan versi lama / referensi DI MATA MODEL INI', bukan rank asli.
- 4 anchor house tidak diketahui (screenshot/dossier mereka tidak tersedia), jadi tidak ada kalibrasi win rate absolut.
- Dinamika playoff/Swiss (Thankful: 3 game Swiss tidak cukup masuk playoff) tidak bisa disimulasikan dari duel.
- 1-2 duel per pasangan = sampel kecil; ulangi panel bila hasilnya split/imbang sebelum mengambil keputusan submit.