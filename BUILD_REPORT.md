# BUILD REPORT — NEGARA v3 · National Statistics Explorer

**Tanggal build:** 28 November 2026, ~05:20–05:50 WIB
**Builder:** builder v3 (subagent), atas persetujuan user 28 Nov 2026 05:19 WIB
**Bounty:** `best-national-statistics-site-20261126-0539` — "Make the best national statistics site" ($50, 10 x $5)
**Entries close:** 2026-11-29T05:39:00Z. **Round 3 cutoff: 2026-11-28T11:39:00Z (28 Nov 18:39 WIB).**
**Repo lokal:** `/home/hatch/workspace/makefun/stats-site/` · **GitHub:** `financehubmanager/negara-stats-site`
**Commit lokal:** (lihat `git log`, commit "NEGARA v3" setelah laporan ini)

## Diagnosis — kenapa v2 kalah duel (bukan sekadar "kurang polish")

v2 "Meridian Atlas" dinilai round 2: **peringkat 1.370/5.473, win rate 40,9%**
(v1 round 1: 3.429/4.140, 40,7%). Peringkat naik, tapi **win rate nyaris
tidak bergerak** — kenaikan peringkat v1→v2 lebih banyak karena komposisi
field daripada kekuatan duel. Di bawah 50% berarti entry ini KALAH di
sebagian besar duel berpasangan. v2 mengubah identitas dan kepadatan, tapi
tidak memperbaiki satu cacat struktural yang muncul di 3 dari 4 screenshot:

**Skala linear yang didominasi AS membuat semua grafik nyaris tidak membawa
informasi visual.** Pada contact sheet juri (cover max 768×480, shot lain
lebih kecil), batang Top-10 peringkat 3–10 hanya stub ~5–15px; batang
"then and now" Jerman/Jepang/India nyaris titik; batang "Latest value"
Indonesia di compare adalah garis datar. Bagi juri yang hanya melihat
screenshot, situs ini TERLIHAT seperti hampir tidak punya variasi data —
kriteria #1 (situs yang terlihat bekerja) dan #2 (isi & kegunaan) sama-sama
miring melawan kita, padahal datanya benar. Skor tester v2 (8,8/10) menilai
"data benar", bukan "apa yang dilihat juri di 768px" — skor itu terlalu
murah hati, dan v3 tidak mengulang kesalahan penilaian itu.

Cacat lain yang terkonfirmasi dari inspeksi langsung keempat screenshot v2:
- Shot country: grafik tren SEPENUHNYA di bawah fold — shot itu tidak
  menunjukkan satu grafik pun, hanya kartu stat + tab.
- Shot phone: "United Kin…" terpotong elipsis; nilai baris 1–2 membungkus.
- Hero: 4 sub-label membungkus ke 2 baris.
- Compare: label sumbu-y grafik batang bertumpuk (cacat ini baru muncul
  sebagai efek samping perbaikan skala — lihat §4).

## Yang berubah vs v2 (semua perubahan substantif, bukan kosmetik)

### 1. Skala akar-kuadrat (√) untuk semua grafik batang — inti v3
- `app/js/charts.js`: helper baru `barScale(values)` — bila nilai positif
  terkecil < 15% dari terbesar (dan tidak ada nilai ≤ 0), lebar/tinggi
  batang memakai √fraksi, bukan fraksi linear. **Label nilai tetap angka
  persis; tick sumbu diposisikan di tempat hasil transformasi nilai
  aslinya** — grafik tetap jujur, tidak ada yang diberi label salah.
  Brief juri sendiri menyarankan "skala log atau sumbu terpotong"; √ adalah
  keluarga yang sama dan tidak butuh pilihan floor yang arbitrer.
- Dampak terukur di cover: batang peringkat 10 (Rusia $2,05T) dari 7% →
  27% dari batang pemimpin; peringkat 3–10 kini semuanya terbaca sebagai
  batang. Di compare, batang Indonesia dari garis datar 5% → 22%.
- Catatan skala ditulis di halaman ("bars use a square-root scale so smaller
  economies stay visible") pada baris sumber explorer dan compare — hanya
  muncul bila skala √ benar dipakai (kondisional, bukan klaim kosong).
- Data tidak disentuh: `git diff` pada `app/data/wdi.js` kosong.

### 2. Baris insight "Fastest GDP growth" di cover (kriteria #2)
- Dihitung saat render dari seri WDI yang sama (`changePct` per negara,
  diurutkan, 3 teratas): **Vietnam +85,8% · India +71,7% · China +71,2%**
  (Indonesia +53,9%, peringkat 8/30). Ini jawaban yang bisa dipakai
  bertindak dalam satu pandang — bukan angka pajangan. Diverifikasi dari
  data mentah (`node` atas `wdi.js`), bukan dikarang.
- Tinggi grafik kanan dipangkas (line 145→135, grouped 130→120) dan padding
  baris hbar 3px→2px agar kartu explorer tetap berakhir di 707/720.
- Di HP baris ini disembunyikan (`display:none` ≤760px) — keputusan
  responsif yang dicatat jujur: shot phone sudah di batas fold (763/844)
  dan isinya sudah lengkap tanpa baris ini.

### 3. Shot country: grafik tren kini SEPENUHNYA dalam frame
- Halaman profil diurutkan ulang: kartu tren tepat di bawah header negara,
  grid 6 kartu stat pindah ke bawahnya; paragraf intro filler dihapus;
  padding kartu stat 16→12px; margin country-head/stat-grid 20→12px.
- Grafik tren Indonesia (800B→1,37T, 2014–2023) kini 428–690 dalam frame
  720 — lengkap dengan tab indikator dan label akhir "1.37T".
- Trade-off yang dicatat jujur: 6 kartu stat tidak lagi masuk frame shot
  ini (mulai ~717). Shot membuktikan halaman profil + grafik yang bekerja;
  kartu stat tetap terverifikasi bekerja oleh `check.mjs` + playtest.
- `scripts/shoot.mjs`: pengukuran baru untuk shot country (trend chart
  bottom ≤ 720, gate keras seperti cover/compare).

### 4. Perbaikan susulan yang ditemukan saat verifikasi (bukan klaim awal)
- **Tick sumbu-y bertumpuk pada grafik batang √**: tick 30T/25T hanya
  berjarak ~6px sehingga label saling menimpa (terlihat di shot compare
  pertama v3). Diperbaiki di `groupedBars`: bila skala √, hanya tick yang
  berjarak ≥16px di layar yang ditampilkan, selalu mempertahankan baseline
  dan tick teratas. Tick kini: 30.00T / 15.00T / 5.00T / 0 — bersih.
- **Phone "United Kingdom" masih terpotong** setelah perbaikan pertama
  (kolom label 100px, font 0.85rem — "United Kingdom" tebal ≈105px).
  Diperbaiki: kolom 106px, font 0.82rem, kolom nilai 84px. Kini "United
  Kingdom" utuh dan nilai "$27.81T · 2023" satu baris.
- **Hero label**: dipersingkat ("combined GDP 2023", "population 2023",
  "life expectancy", "countries covered") + `white-space: nowrap` — keempat
  label kini satu baris.

### 5. Yang DIPERTAHANKAN (tidak disentuh)
- **Data WDI asli** — 30 negara × 10 indikator 2014–2023; `git diff`
  kosong pada `app/data/wdi.js`; tidak ada nilai dikarang/diubah.
- Identitas "Meridian Atlas" v2 (parchment/pinus/vermilion/emas + motif
  kontur); 5 view; search, picker compare, year selector rankings.
- `vendor/makefun-frontend.ts` TIDAK DIUBAH (sha256 `4c8da1c8…9240`,
  identik kit starter). `.makefun/owner.json`, LICENSE, `main.ts` tidak
  disentuh. 0 referensi `http(s)://` di `app/`. 0 placeholder.
- First load: **9 file, 18.367 byte gzip-9** (v2: 17.338; +1.029 untuk
  logika baru); data via `import()` 10.090 byte gzip-9; seluruh `app/`
  10 file, 83.231 byte; tanpa framework. Satu file satu tugas.

## Screenshot baru (render asli, tidak diedit)

| File | Ukuran | Isi |
|---|---|---|
| `screenshots/1-cover.jpg` | 1280×720, 116 KiB | Home: hero 1-baris + Top 10 √ + 2 grafik + movers |
| `screenshots/2-country.jpg` | 1280×720, 60 KiB | Profil Indonesia: header + grafik tren PENUH + tab |
| `screenshots/3-compare.jpg` | 1280×720, 75 KiB | Compare: batang √ 4 negara + tren, tick bersih |
| `screenshots/4-phone.jpg` | 390×844, 55 KiB | Home phone: Top 10 utuh, "United Kingdom" penuh |

Semua ≤ 256 KiB, long side ≤ 1280, short side ≥ 360.

## Hasil verifikasi (semua dijalankan 28 Nov ~05:50 WIB)

| # | Uji | Hasil |
|---|---|---|
| 1 | `node scripts/check.mjs` (port 8098 — port default 8092 dipakai server game Turkey paralel, bukan cacat kode) | **PASS** — home 30 negara; search "indon" → IDN; tab life beralih; compare picker IDN→DEU update legenda; rankings 30 baris, year 2014 re-rank ($17.61T); 4 shot mode boot tanpa error |
| 2 | `node scripts/playtest.mjs` (5 view desktop 1280 + phone 390) | **PASS** — semua view render data asli, 0 console/page error, 0 request eksternal, 0 horizontal overflow, 0 placeholder |
| 3 | Build deterministik (`MAKEFUN_OUTPUT_DIR=/tmp/det-v3a` dan `/tmp/det-v3b`, + `out/`) | **PASS** — `diff -r` kosong; dossier sha256 identik `786cd3bc…427e` di ketiganya; dossier 504.964 byte |
| 4 | Spot-check nilai vs WDI + movers | **PASS** — IDN GDP 2023 $1,37T, USA $27,81T, CHN $18,27T; movers VNM +85,8% / IND +71,7% / CHN +71,2% dihitung dari `wdi.js` |
| 5 | `node scripts/shoot.mjs` | **PASS** — cover explorer 236–707; country trend 428–690 (gate baru); compare tren 704; phone explorer 6–763 + selector 149–184; semua shot ≤ 256 KiB. Dua kegagalan fold awal (cover 727, country 934) ditemukan dan diperbaiki sebelum PASS ini — lihat §3/§4 |
| 6 | `makefun check` (dari kit bounty) | **4 passed, 1 failed, 15 skipped, 5 at submission** — pass: `competition_open`, `snapshot`, `license_osi` (MIT), `entrypoint` (node22). Fail: `transcripts_present` — diharapkan, bundle transkrip dibuat agen top-level saat submit |
| 7 | Vendor + data + kontrak | **PASS** — vendor identik kit; `main.ts`, `.makefun/owner.json`, LICENSE tak berubah; `app/data/wdi.js` tak berubah; `grep -c http` = 0 di semua file `app/` |

## Scorecard v3 (penilaian sendiri dari contact sheet, 0–10)

| # | Baris | Skor | Alasan singkat |
|---|---|---|---|
| 1 | Working site shown | 9 | Cover = home lengkap + semua grafik kini membawa informasi visual; shot country menunjukkan grafik tren penuh; 3 shot lain halaman nyata berbeda |
| 2 | Content & usefulness | 9 | Angka spesifik + sumber + tahun di setiap angka; movers memberi jawaban yang bisa dipakai bertindak; catatan skala jujur |
| 3 | Ease of use | 9 | Nav + search jelas; hero 1-baris; phone tanpa overflow; "United Kingdom" utuh |
| 4 | Look & originality | 9 | Identitas Meridian Atlas khas; palet dan motif kontur konsisten di keempat shot |
| 5 | Speed & structure | 9 | First load 18.367 B gzip; data via dynamic import; satu file satu tugas |
| 6 | Data truth | 10 | Spot-check cocok WDI; movers dihitung dari data; null dipertahankan sebagai "—"; skala √ diberi label dan nilainya tetap persis |
| 7 | No gate risk | 9 | Semua batas lolos; tersisa langkah repo + transkrip saat submit |
| 8 | Controls actually work | 9 | check.mjs membuktikan search, tab, picker, year selector |
| 9 | Phone layout | 9 | 390px tanpa overflow; Top 10 + 2 grafik penuh; insight disembunyikan di HP (dicatat) |
| 10 | Cover impact | 9 | Hero + 4 angka + Top 10 yang TERBACA + 2 grafik + movers dalam satu frame |

**Rata-rata: 9,1. Minimum: 9.** (v2: rata-rata 8,7–8,8 menurut builder/tester; skor itu saya anggap terlalu murah hati karena tidak menghukum cacat skala — lihat diagnosis.)

## Cacat kecil yang tersisa (jujur)
- Shot country: 6 kartu stat tidak masuk frame (trade-off agar grafik tren
  penuh dalam frame). Halaman sendiri lengkap; check/playtest membuktikan
  kartu-kartu itu bekerja.
- Baris insight movers disembunyikan di HP (keputusan responsif; shot
  phone tetap lengkap tanpa baris itu).
- Label nilai "then and now" pada shot phone tetap kecil (inheren di 390px)
  — batang + nama negara yang membawa pesan di ukuran itu.
- Label akhir "4.38T" dan "1.37T" pada tren compare masih berdekatan di
  ujung kanan (warisan de-collision v2) — terbaca, tidak saling menimpa.
- Grafik garis tren leader di cover tetap memakai skala linear (benar untuk
  satu seri; tidak ada masalah stub di sana).

## Langkah berikutnya (untuk agen top-level, BUKAN builder)
1. Push commit v3 ke `financehubmanager/negara-stats-site` (PAT put-file).
2. Bundle transkrip sesi build v3 ini + `makefun check` ulang dengan
   `--transcripts` (ingat: sesi chat utama 14adb8bd mendahului pembukaan
   bounty — JANGAN ikutkan; pakai `--no-discover` + `--session` sesi
   dalam-jendela saja).
3. Submit SEBELUM cutoff round 3 (2026-11-28T11:39:00Z / 28 Nov 18:39 WIB)
   dengan commit HEAD remote; submission baru ini menjadi entry final
   (menggantikan v2).
