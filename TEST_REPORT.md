# TEST REPORT — NEGARA v4 · National Statistics Explorer

**Tanggal uji:** 28 November 2026, ~22:00–22:30 WIB
**Tester:** tester independen (subagent)
**Otorisasi:** "Otomasi penuh make.fun disetujui user 26 Nov 2026 22:22 WIB; user 28 Nov 2026 21:44 WIB memerintahkan 'Jalankan Turkey, Token Radar dan Negara'."
**Bounty:** `best-national-statistics-site-20261126-0539` — "Make the best national statistics site" ($50, 10 tempat)
**Repo lokal:** `/home/hatch/workspace/makefun/stats-site/` · **Commit yang diuji:** `2c8ab63` (working tree bersih)
**Final:** 29 Nov 2026 12:39 WIB (05:39Z)

## Verdict: LAYAK SUBMIT — 0 KRITIS, 0 SEDANG, 4 KECIL (semua warisan/sengaja)

Semua klaim builder diukur ulang sendiri (bukan dipercaya). Satu-satunya perubahan
v4 — jarak label akhir tren compare — terkonfirmasi nyata, terukur di kedua sisi
(v3 = 1px bersih, v4 = 9px bersih), dan tidak ada satu piksel pun di luar area
label yang berubah. Tidak ada cacat yang membenarkan fixer sebelum final.

## 1. makefun check — dijalankan sendiri (kit NEGARA)

Dari `~/workspace/makefun/best-national-statistics-site-20261126-0539-kit/`:
**4 passed, 1 failed, 15 skipped, 5 dicek saat submission.** Sama persis dengan
klaim builder dan dengan v3. Satu-satunya failed adalah `transcripts_present` —
ekspektasi pre-bundle (bundle dibuat parent saat submit). Catatan dari output
check: kit lokal level 53 vs situs level 63 (hanya catatan, bukan kegagalan;
kit TIDAK di-download ulang — submit dengan kit lokal selalu berhasil).
Catatan port: port default 8092 sedang dipakai server Turkey
(`node serve.ts --port 8092`, pid 13782, cwd turkey-run-game) — check tetap
jalan dan lolos tanpa tabrakan; tidak ada port yang saya ubah untuk check kit.

## 2. Determinisme + integritas — diukur sendiri

| Uji | Hasil |
|---|---|
| `main.ts` 2× (`/tmp/det-t1` vs `/tmp/det-t2` + `out/`) | **IDENTICAL** — ketiganya sha256 `92ad693db70be71d94aeb2bce9bd11fc7accd33a237f56815dc261cfef6de5c8`, **505.011 byte** — sama persis dengan klaim builder |
| `git diff 6ef3dfe -- app/data/wdi.js` | **0 baris** — data tidak disentuh |
| `vendor/makefun-frontend.ts` | sha256 `4c8da1c8…` = kit starter (`starter/vendor/makefun-frontend.ts`) — **tidak diubah** |
| `grep http://\|https://` di `app/` | **0** — tidak ada referensi eksternal |
| `git diff 6ef3dfe -- app/js/charts.js` | Hanya gap 14 → 20 + komentar dokumentasi (4 baris berubah) — sesuai klaim |
| First load (gzip-9, 9 file, tanpa data — diukur sendiri) | **18.391 byte** — sama persis dengan klaim builder. Baseline v3 menurut pengukuran saya 18.371 byte (builder menulis 18.367 — selisih 4 byte karena metode gzip, bukan cacat; lihat Observasi) |

## 3. Re-shoot independen — screenshot = hasil kode, byte-identik

`scripts/shoot.mjs` dijalankan sendiri di repo (`--port 8113 --out /tmp/negara-v4-shoot-out`):
**SHOOT PASSED; keempat sha256 IDENTIK dengan yang di-commit** (cover
`0fbf4d94…`, country `55f1949f…`, compare `546fbf04…`, phone `deeb8d5d…`).
Perbandingan ke v3 (commit `6ef3dfe`): **1-cover, 2-country, 4-phone
byte-identical dengan v3; hanya 3-compare.jpg berubah** (`c0376e45…` → `546fbf04…`).
Screenshot yang diserahkan adalah render asli kode v4, bukan gambar lama.

## 4. Pixel-diff v3 vs v4 pada 3-compare.jpg — perubahan terkurung di label

Perbandingan piksel-per-piksel (PIL, ambang >30) antara `3-compare.jpg` v3 dan v4:
**satu-satunya area yang berubah adalah kotak (1023, 623)–(1073, 657)** — 512 piksel
berubah, tepat di area label akhir tren. Garis, titik, batang, picker, legenda,
judul, dan semua elemen lain: **0 piksel berubah**. Klaim builder "tidak ada
elemen lain yang bergeser" terkonfirmasi secara piksel, bukan sekadar dilihat.

## 5. Probe posisi label — diukur sendiri di kedua versi

Probe headless (Playwright, viewport 1280×720, `?shot=compare`, `getBoundingClientRect`
pada `text.chart-last`; 0 console error di kedua versi):

| Label | v3 (diukur sendiri, worktree `6ef3dfe`) | v4 (diukur sendiri) |
|---|---|---|
| "4.38T" | y 614–631 | y 614–631 (tidak bergerak) |
| "1.37T" | y 632–649 | y 640–657 (turun 8px) |
| **Jarak bersih** | **1 px** (632 − 631) | **9 px** (640 − 631) |

Posisi lain yang diukur builder terkonfirmasi identik: trend 515–704, source
716–735 di kedua versi. Klaim "1px → 9px" terkonfirmasi penuh, diukur di kedua
sisi — bukan hanya dipercaya dari BUILD_REPORT.md.

## 6. Screenshot — dilihat langsung keempatnya

| File | Yang terlihat (pengamatan sendiri) |
|---|---|
| `1-cover.jpg` (1280×720, 118.247 B) | Byte-identical dengan v3. Top-10 dengan skala sqrt (US $27,81T … Rusia $2,05T, semua terbaca), tren US, Top-5 then-and-now, insight "Fastest GDP growth, 2014–2023: Vietnam +85.8% · India +71.7% · China +71.2%", source line + catatan skala √ terlihat. |
| `2-country.jpg` (1280×720, 61.695 B) | Byte-identical dengan v3. Tren GDP Indonesia 2014–2023 penuh dalam frame, label akhir "1.37T" jelas, semua pill indikator terlihat. Kartu stat di bawah fold (KECIL-1, sengaja). |
| `3-compare.jpg` (1280×720, 77.310 B) | Label akhir tren **"4.38T" dan "1.37T" kini jelas terpisah** dengan ruang putih di antaranya — tidak lagi hampir menempel. Batang Latest value (1.37T / 27.81T / 18.27T / 4.38T) utuh dengan skala sqrt; garis + titik keempat seri, keempat picker, legenda warna, dan judul seksi tidak berubah. |
| `4-phone.jpg` (390×844, 56.135 B) | Byte-identical dengan v3. Top-10 lengkap ("United Kingdom" utuh), tren US, Top-5, source line + catatan √ terlihat. Label kecil/padat (KECIL-3) dan movers tersembunyi (KECIL-4) seperti di v3. |

## 7. check.mjs + playtest.mjs — dijalankan sendiri

- `scripts/check.mjs --port 8111`: **CHECK PASSED** (cover/country/compare/phone
  load; 30 negara; rendered 2261/3084/3412).
- `scripts/playtest.mjs --port 8112`: **PLAYTEST PASSED** (semua view: compare,
  rankings, about, phone-home — overflowX=false, placeholder=false; 0 console/
  page error, 0 request eksternal — dari output playtest).

## 8. Penilaian terhadap brief juri (kriteria berurut, §2)

| # | Kriteria | v3 | v4 | Alasan |
|---|---|---|---|---|
| 1 | Working site, shown | 4 | 4 | Semua shot halaman nyata yang bekerja; hanya jarak label di shot compare yang membaik |
| 2 | Content & usefulness | 4 | 4 | Data 0 baris berubah; tiap angka bersumber + bertahun; movers exact |
| 3 | Ease of use | 4 | 4 | Label akhir tren kini tidak hampir menempel — perbaikan keterbacaan kecil; HP tidak berubah |
| 4 | Look & originality | 4 | 4 | Identitas Meridian Atlas utuh; 3 dari 4 shot byte-identical dengan v3 |
| 5 | Speed & structure | 5 | 5 | First load 18.391 B (+20–24 byte dari komentar), tanpa framework, satu tugas per file |

**v4 tidak lebih jelek dari v3 di kriteria mana pun.** Perbaikan satu-satunya
adalah keterbacaan label di shot compare — sesuai ekspektasi builder yang jujur:
perubahan ini terlalu kecil untuk menggerakkan win rate secara material, tapi
menghilangkan satu-satunya cacat yang jelas bisa diperbaiki tanpa risiko.

## Cacat (semua KECIL, warisan/sengaja — tidak ada yang membenarkan fixer)

- **KECIL-1 (sengaja, diwarisi v3):** 6 kartu stat country di bawah fold shot.
  Trade-off yang benar (tester v3: "keputusan ini BENAR untuk kriteria #1") —
  mengembalikannya mengorbankan grafik tren Indonesia yang penuh dalam frame.
- **KECIL-3 (diwarisi v3):** label nilai "then and now" + label sumbu-y grafik
  garis kecil/padat di shot phone 390px. Inheren pada skala viewBox SVG.
- **KECIL-4 (keputusan responsif, diwarisi v3):** baris insight movers
  disembunyikan di HP.
- **KECIL-5 (dilewati sadar, diwarisi v3):** catatan skala √ di view compare di
  bawah fold shot (source line y 716–735, viewport 720). Pengungkapan yang sama
  terlihat di cover (frame besar yang dibaca juri); shot compare di contact
  sheet hanya sel kecil 140px tempat baris sumber 12px tidak terbaca. Alasan
  builder untuk melewatinya (setiap rute menggesernya menyentuh elemen pemenang)
  saya terima — manfaat ~nol, risiko nyata.

**KECIL-2 (v3) — TERATASI di v4:** label "4.38T"/"1.37T" kini 9px bersih
(diukur sendiri di kedua versi + pixel-diff mengonfirmasi tidak ada yang lain
bergerak).

## Observasi (bukan cacat)

- Baseline first-load v3: builder menulis 18.367 byte, pengukuran saya (gzip
  Python, mtime=0) memberi 18.371 byte — selisih 4 byte karena metode gzip
  (header filename/mtime pada `gzip -c` shell memberi +30 byte pada charts.js
  saja). Angka v4 builder (18.391) terkonfirmasi persis dengan metode saya.
  Tidak berpengaruh pada kriteria #5.
- Kit lokal level 53 vs situs level 63 (catatan check, seperti biasa) — tidak
  menghambat check; kit TIDAK di-download ulang.

## Tidak diuji

Sim-judge (gerbang parent — WAJIB sebelum submit per perintah user 28 Nov
21:44 WIB), bundle `makefun check --transcripts` + push + submit (tugas parent);
penilaian juri sesungguhnya.

## Rekomendasi

Submit apa adanya — tidak ada cacat yang membenarkan fixer sebelum final
(29 Nov 12:39 WIB). Langkah berikut tetap milik parent: sim-judge v4 vs v3,
push (via PAT — diff hanya charts.js + 3-compare.jpg + laporan), bundle, submit.
Safety net bila v4 terlihat lebih jelek: `makefun final
best-national-statistics-site-20261126-0539
01a21f27-3e29-765c-bf58-b392a173b185` dapat memilih v3 sebagai final selama entry
masih dibuka.
