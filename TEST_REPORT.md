# TEST REPORT — NEGARA v3 · National Statistics Explorer

**Tanggal uji:** 28 November 2026, ~05:30–06:00 WIB
**Tester:** tester independen (subagent), atas persetujuan user 28 Nov 2026 05:19 WIB
**Bounty:** `best-national-statistics-site-20261126-0539` — "Make the best national statistics site" ($50, 10 x $5)
**Repo lokal:** `/home/hatch/workspace/makefun/stats-site/` · **Commit yang diuji:** `6ef3dfe`
**Round 3 cutoff:** 28 Nov 18:39 WIB

## Verdict: LAYAK SUBMIT — 0 KRITIS, 0 SEDANG, 5 KECIL

Semua klaim builder diukur ulang sendiri (bukan dipercaya). Tidak ada cacat
yang membenarkan fixer sebelum cutoff ronde 3.

## 1. Uji yang dijalankan sendiri

| # | Uji | Perintah / cara | Hasil |
|---|---|---|---|
| 1 | `check.mjs` | `node scripts/check.mjs --port 8101` (port default 8092 masih dipakai server game Turkey) | **PASS** — home 30 negara; search "indon" → IDN; tab life beralih; compare picker IDN→DEU update legenda; rankings 30 baris, year 2014 re-rank ($17.61T); 4 shot mode boot tanpa error |
| 2 | `playtest.mjs` | `node scripts/playtest.mjs --port 8102` | **PASS** — 5 view desktop + phone: 0 console/page error, 0 request eksternal, 0 horizontal overflow, 0 placeholder |
| 3 | `shoot.mjs` | `node scripts/shoot.mjs --port 8103 --out /tmp/shoot-tester` | **PASS** — cover explorer 236–707; country trend 428–690; compare trend 704; phone explorer 6–763 + selector 149–184; semua shot ≤ 256 KiB. **Shoot ulang byte-identical dengan keempat screenshot commit** (cmp -s: 4/4 IDENTICAL) — screenshot adalah render asli kode yang diuji |
| 4 | Determinisme | `MAKEFUN_OUTPUT_DIR=/tmp/det-t1` dan `/tmp/det-t2` + `out/` | **PASS** — `diff -r` kosong; dossier sha256 identik di ketiganya: `786cd3bcd3a5be3a704ccf68a44ffe7011a3d2767b009877814f452ea12c427e`; dossier 504.964 byte |
| 5 | Vendor | `sha256sum vendor/makefun-frontend.ts` vs kit starter | **PASS** — `4c8da1c8e76490b3a847670f49137d3ec23953e3c988fe6a6cb320fce5739240`, identik dengan `best-national-statistics-site-20261126-0539-kit/starter/vendor/makefun-frontend.ts` |
| 6 | Referensi http | `grep -r "https\?://" app/` | **PASS** — 0 referensi |
| 7 | Data disentuh? | `git diff a222f81..6ef3dfe -- app/data/wdi.js` | **PASS** — 0 baris (data WDI tidak disentuh) |
| 8 | First load | gzip-9 atas 9 file first-load (tanpa data) | **PASS** — tepat **18.367 byte** (klaim builder cocok sampai byte); data `wdi.js` via dynamic import 10.090 byte gzip-9; `app/` 10 file |

## 2. Verifikasi aritmetika movers (dihitung ulang dari `app/data/wdi.js`)

Dihitung sendiri dari seri GDP 2014→2023 (30 negara, `(2023−2014)/2014`):

| Peringkat | Negara | Hitung ulang | Klaim builder |
|---|---|---|---|
| 1 | Vietnam | **+85,8%** (0,23T → 0,43T) | +85,8% ✓ |
| 2 | India | **+71,7%** (2,04T → 3,50T) | +71,7% ✓ |
| 3 | China | **+71,2%** (10,67T → 18,27T) | +71,2% ✓ |
| 8 | Indonesia | **+53,9%** (0,89T → 1,37T), peringkat **8/30** | +53,9%, 8/30 ✓ |

Spot-check lain: USA 2023 $27,81T ✓, CHN 2023 $18,27T ✓, IDN 2023 $1,37T ✓.
Semua angka di baris insight benar dari data, bukan dikarang.

## 3. Screenshot — dilihat langsung keempatnya

**1-cover.jpg (1280×720) — BAGUS, klaim inti terkonfirmasi.**
Top 10 kini benar-benar batang: peringkat 3–10 terbaca sebagai batang,
bukan stub. Batang peringkat 10 (Rusia $2,05T) ~27% dari batang pemimpin
(linear 7,4% → √ 27,2% — cocok dengan hitungan, dan terlihat di gambar).
Baris insight "Fastest GDP growth, 2014–2023: Vietnam +85.8% · India
+71.7% · China +71.2%" legibel. Hero 4 label satu baris
("combined GDP 2023", "population 2023", "life expectancy",
"countries covered"). Baris sumber di bawah explorer memuat catatan jujur
"bars use a square-root scale so smaller economies stay visible".
Grafik "Top 5 · GDP then and now": tick 30.00T / 15.00T / 5.00T / 0
bersih, tidak bertumpuk; pasangan batang 2014/2023 + label nilai persis
terbaca. Grafik garis US 2014–2023 dengan label akhir 27.81T.

**2-country.jpg — BAGUS, trade-off benar.**
Grafik tren Indonesia 800B→1,37T (2014–2023) SEPENUHNYA dalam frame
(428–690 terukur), lengkap dengan tab indikator dan label akhir "1.37T".
Ini perbaikan nyata dari v2 yang grafiknya sepenuhnya di bawah fold.
Trade-off terkonfirmasi: 6 kartu stat tidak masuk frame (mulai ~717).
Keputusan ini BENAR untuk kriteria #1 — shot membuktikan halaman profil +
grafik yang bekerja; kartu stat tetap terbukti bekerja oleh check.mjs +
playtest (bukan klaim kosong).

**3-compare.jpg — BAGUS.**
Batang "Latest value" Indonesia 1.37T kini batang nyata ~22% dari batang
AS (linear 4,9% → √ 22,2% — cocok), bukan garis datar seperti v2. Tick
30.00T / 15.00T / 5.00T / 0 bersih. Picker 4 negara + legenda + 2 grafik
terbaca. Label akhir tren "4.38T" (Jepang) dan "1.37T" (Indonesia)
berdekatan di ujung kanan tapi terbaca, tidak saling menimpa (KECIL-2).

**4-phone.jpg (390×844) — BAGUS.**
"United Kingdom" UTUH, tanpa elipsis — klaim terkonfirmasi di gambar.
Nilai "$27.81T · 2023" dkk. satu baris. Top 10 + 2 grafik penuh dalam
frame; tanpa overflow. Baris insight movers disembunyikan di HP
(`display:none` ≤760px) — keputusan responsif yang dicatat jujur; shot
phone tetap lengkap tanpa baris itu (KECIL-4).

## 4. Kejujuran skala √ (baca kode, bukan klaim)

`barScale` di `app/js/charts.js:32-39`: √ dipakai hanya bila nilai
terkecil < 15% dari terbesar dan tidak ada nilai ≤ 0. Label nilai memakai
angka persis (`display`/fmtCompact nilai asli), bukan nilai transformasi.
Di `groupedBars`, tick diposisikan di tempat hasil transformasi nilai
aslinya (kode + komentar di baris 159–161), dengan filter tick ≥16px dan
baseline + tick teratas selalu dipertahankan. Grafik tetap jujur; catatan
skala tampil kondisional di baris sumber (explorer cover + compare
`sourceLine`). Tidak ada penipuan visual.

## 5. Skor mandiri per kriteria brief (1–5)

| # | Kriteria | Skor | Alasan |
|---|---|---|---|
| 1 | Working site shown | **4** | Semua shot halaman nyata yang bekerja; batang 3–10 kini membawa informasi visual; tren country penuh dalam frame. Kurang 1: kartu stat country di bawah fold di shot |
| 2 | Content & usefulness | **4** | Movers = jawaban yang bisa dipakai bertindak, terverifikasi exact; tiap angka bersumber + bertahun; skala diungkap jujur. Kurang 1: movers disembunyikan di HP; kartu stat tak terlihat di shot country |
| 3 | Ease of use | **4** | Nav/search/picker/tab/year selector terbukti bekerja (check.mjs); phone tanpa overflow; "United Kingdom" utuh. Kurang 1: label nilai "then and now" + label sumbu-y grafik garis kecil/padat di 390px |
| 4 | Look & originality | **4** | Identitas Meridian Atlas (parchment/pinus/vermilion/emas + motif kontur) koheren di keempat shot; orisinal, tanpa salinan |
| 5 | Speed & structure | **5** | First load 18.367 B gzip, tanpa framework, satu file satu tugas, data via dynamic import — sangat ringan |

**v3 tidak lebih jelek dari v2 di kriteria mana pun; #1 dan #2 naik
nyata karena grafik kini membawa informasi visual di contact sheet.**

## 6. Cacat (semua KECIL — jangan perbaiki sebelum cutoff 18:39 WIB)

- **KECIL-1 (trade-off, benar):** 6 kartu stat country di bawah fold
  shot (~717). Sengaja, demi grafik tren penuh. Jangan "diperbaiki" —
  mengembalikan kartu berarti mengorbankan grafik.
- **KECIL-2 (baru, kosmetik):** label akhir tren compare "4.38T" dan
  "1.37T" berdekatan di ujung kanan. Terbaca, tidak menimpa.
- **KECIL-3 (warisan):** label nilai "then and now" + label sumbu-y
  grafik garis kecil/padat di shot phone 390px. Inheren di ukuran itu;
  batang + nama negara membawa pesan.
- **KECIL-4 (keputusan responsif):** baris insight movers
  disembunyikan di HP. Shot phone lengkap tanpanya.
- **KECIL-5 (observasi):** catatan skala √ di view compare ada di
  halaman (`sourceLine`, baris 255) tapi di bawah fold shot (tren
  berakhir 704); cover membawa pengungkapan yang sama secara
  terlihat. Bukan cacat kejujuran — nilai batang tetap persis.

## 7. Tidak diuji

Bundle `makefun check --transcripts` + submit (tugas parent); penilaian
juri sesungguhnya. `makefun check` tanpa transkrip dari builder: 4 passed /
1 failed (`transcripts_present`, ekspektasi pre-bundle) / 15 skipped /
5 at submission — tidak diulang karena hasilnya sama dan bukan tugas tester.

## Rekomendasi

**Submit apa adanya.** Tidak ada cacat KRITIS/SEDANG. Kelima KECIL di atas
tidak membenarkan fixer sebelum cutoff ronde 3 (18:39 WIB) — risikonya
(grafik keluar frame, determinisme pecah) lebih besar dari manfaatnya.
