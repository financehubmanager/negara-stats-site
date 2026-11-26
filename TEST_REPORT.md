# TEST REPORT — NEGARA · National Statistics Explorer

**Tanggal uji:** 27 November 2026, ~00:15–00:35 WIB
**Tester:** independen (bukan builder). Uji ulang penuh karena laporan tester sebelumnya (26 Nov ~23:44 WIB) hilang/tidak tertulis ke file.
**Commit yang diuji:** `ceed302f2d8e10f75f54c3b97d9c4c916f080771` (HEAD, local only, belum di-push)
**Bounty:** `best-national-statistics-site-20261126-0539` — "Make the best national statistics site" ($50, 10 x $5)
**Entries close:** 2026-11-29T05:39:00Z. Blind round 1 cutoff: 2026-11-26T23:39:00Z (06:39 WIB 27 Nov).

## Ringkasan eksekusi

| Perintah | Hasil |
|---|---|
| `node scripts/check.mjs` | **PASS** — `CHECK PASSED`, exit 0. Home 30 negara, search "indon" → country/IDN, tab Life expectancy beralih, compare picker IDN→DEU update legenda, rankings 30 baris 2014↔2023 re-rank, 4 shot mode boot tanpa error. |
| `MAKEFUN_OUTPUT_DIR=/tmp/det1 node main.ts` + `MAKEFUN_OUTPUT_DIR=/tmp/det2 node main.ts`, lalu `diff -r` + `sha256sum` | **PASS** — `diff -r` kosong, semua sha256 identik. Dossier di `/tmp/det1` juga `cmp`-identik dengan `out/dossier.json` di repo. |
| Playtest headless Chromium (script `/tmp/playtest.mjs`) atas `serve.ts` port 8093: 5 view (`#/`, `#/country/IDN`, `#/compare?c=IDN,USA,CHN,JPN&i=gdp`, `#/rankings?i=gdp&y=2023`, `#/about`) + viewport phone 390×844 | **PASS** — semua view render data asli, 0 console/page error, 0 request eksternal, 0 horizontal overflow (desktop 1280 maupun phone 390), 0 kata placeholder (`lorem`, `coming soon`, `TODO`, `TBD`, `placeholder` tidak ditemukan). |
| Verifikasi data `app/data/wdi.js` (impor langsung) | **PASS** — 30 negara, 10 indikator, 3000 nilai, 2894 non-null (96,5%), 106 null dipertahankan sebagai null. |
| Inspeksi visual 4 screenshot di `screenshots/` | **PASS** — keempatnya benar-benar menggambarkan situs yang sedang berjalan (cocok dengan render live saat playtest). |
| `sha256sum vendor/makefun-frontend.ts` vs kit starter `best-national-statistics-site-20261126-0539-kit/starter/vendor/makefun-frontend.ts` | **PASS** — identik (`4c8da1c8…9240`), vendor tidak diubah. |
| `grep -c 'http' app/index.html app/js/*.js app/css/style.css` | **PASS** — 0 referensi `http(s)://` di seluruh `app/` (tidak ada referensi eksternal). |
| `node cli/makefun.mjs check --repo … --commit ceed302…` (dari kit bounty) | **4 passed, 1 failed, 15 skipped, 5 "at submission"** — lihat Gate 7 di bawah. |

## Hasil tiap gate

| # | Gate | Hasil |
|---|---|---|
| 1 | `scripts/check.mjs` | **PASS** |
| 2 | Build deterministik (dua build ke /tmp, dossier byte-identical) | **PASS** |
| 3 | Playtest 5 view + phone (data tampil, kontrol bekerja, layout tidak pecah) | **PASS** |
| 4 | Data truth (spot-check nilai vs WDI) | **PASS** — IDN GDP 2023 $1,371T, pop 281,2 jt, life 71,15; USA GDP 2023 $27,81T, pop 336,8 jt, life 78,39; CHN GDP 2023 $18,27T, pop 1.411M — semuanya cocok dengan nilai WDI yang dikenal. Nilai null dipertahankan (mis. Gini SGP seluruhnya null, ekspor NGA seluruhnya null) dan situs menampilkannya sebagai "—" (12 kemunculan "—" di `app/js/views.js`). |
| 5 | Screenshot sesuai batas + menggambarkan situs | **PASS** — `1-cover.jpg` 1280×720, 85.288 B; `2-country.jpg` 1280×720, 79.402 B; `3-compare.jpg` 1280×720, 61.519 B; `4-phone.jpg` 390×844, 51.506 B. Semua ≤ 256 KiB, long side ≤ 1280, short side ≥ 360. |
| 6 | Aturan skill: vendor tidak diubah, dossier byte-identical, screenshot dalam batas | **PASS** (vendor identik dengan kit; dossier deterministik; screenshot dalam batas). |
| 7 | `makefun check` (kit CLI) | **SEBAGIAN** — pass: `competition_open`, `snapshot` (27 file, 476.607 B), `license_osi` (MIT), `entrypoint` (main.ts node22). Fail: `transcripts_present` (tidak ada bundle transkrip disertakan — ini artefak tahap submit, bukan cacat kode; bundle dibuat agen top-level saat submit). 5 check "at submission" menunggu langkah pipeline berikutnya: `repo_public`, `repo_owner`, `repo_created_after_open`, `commit_in_repo`, `duplicate_snapshot` (repo belum dibuat/di-push). |
| 8 | App dalam batas gate | **PASS** — `app/` 10 file, 77.628 B (≤ 993 file, ≤ 16 MiB); `index.html` 1.713 B (≤ 1 MiB); tanpa symlink. |

## Daftar cacat

### SEDANG
1. **Badge README menunjuk owner yang salah** — `README.md:4-5`: badge `rank` dan `reward` memakai path `ocoot/negara-stats-site`. Per catatan watcher (26 Nov 23:55 WIB) repo WAJIB dibuat di akun GitHub **financehubmanager**, bukan ocoot (create di ocoot ditolak 403). Bila di-push apa adanya, kedua badge akan 404 / menunjuk repo yang tidak ada. **Perbaikan:** ubah `ocoot/negara-stats-site` → `financehubmanager/negara-stats-site` di kedua baris badge saat repo dibuat. (Catatan: `BRIEF.md:36` juga masih menulis "owned by ocoot" — dok internal, bukan yang dirender juri, tapi sebaiknya ikut dikoreksi.)

### KECIL
2. **Cover terpotong di tengah daftar Top 10** — `screenshots/1-cover.jpg`: hanya ~4,5 dari 10 baris Top-10 GDP yang terlihat sebelum fold 720px (baris 5 "India" sudah terpotong). Sudah diketahui sejak round 1 dan diterima builder; dampak kecil pada kesan pertama, tapi daftar yang terpotong terlihat belum selesai.
3. **Shot compare: grafik tren di bawah fold** — `screenshots/3-compare.jpg`: hanya judul "Trend · GDP, 2014–2023" yang terlihat, garis trennya tidak masuk frame. Grafik batang perbandingan sendiri tampil penuh dan rapi.
4. **Shot phone: selector indikator terpotong di bawah** — `screenshots/4-phone.jpg`: bagian bawah hanya menampilkan label "Indicator" dan tepi atas dropdown; isi kartu "Explore an indicator" tidak terlihat. Bukan cacat situs (layout phone sendiri terverifikasi tanpa overflow), hanya framing shot yang kurang informatif.

### Bukan cacat (dicatat agar tidak diulang sebagai temuan)
- Penurunan life expectancy Indonesia 2021 (67,45 thn, dari 68,82 pada 2020) adalah data WDI asli (dampak COVID), bukan kesalahan.
- `makefun check` gagal pada `transcripts_present` karena tidak ada bundle yang disertakan saat cek — diharapkan; bundle dibuat pada tahap submit.
- Lima check "at submission" (`repo_public`, `repo_owner`, `repo_created_after_open`, `commit_in_repo`, `duplicate_snapshot`) belum bisa lolos sebelum repo GitHub dibuat dan commit di-push — itu langkah pipeline berikutnya, bukan cacat entry ini.

## Skor scorecard (penilaian independen dari contact sheet + outline, 0–10)

| # | Baris | Skor | Alasan singkat |
|---|---|---|---|
| 1 | Working site shown | 9 | 4 shot = 4 halaman nyata berbeda, angka + grafik + tabel asli; semua kontrol terlihat bekerja. Minus 1: cover memotong daftar Top 10. |
| 2 | Content & usefulness | 9 | Angka spesifik + sumber + tahun di setiap angka; halaman About mendokumentasikan cakupan 96,5% dan kebijakan null. |
| 3 | Ease of use | 8 | Nav + search jelas; hierarki rapi; phone menumpuk bersih. |
| 4 | Look & originality | 8 | Identitas koheren (paper + navy + teal + amber) di semua shot; tampilan "kantor statistik" yang rapi tapi tidak terlalu distingtif. |
| 5 | Speed & structure | 9 | First load 16.455 B gzip (9 file); data lewat `import()` terpisah; satu file satu tugas, nama jelas; tanpa framework. |
| 6 | Data truth | 9 | Nilai spot-check cocok dengan WDI; null dipertahankan sebagai "—"; tidak ada angka karangan yang ditemukan. |
| 7 | No gate risk | 8 | Semua batas ukuran/lokal/dossier lolos; yang tersisa hanya langkah repo + transkrip pada tahap submit. |
| 8 | Controls actually work | 9 | check.mjs membuktikan search, tab, picker compare, dan year selector mengubah state; playtest independen mengonfirmasi render. |
| 9 | Phone layout | 9 | 390px: tanpa overflow horizontal, teks terbaca, kartu menumpuk rapi. |
| 10 | Cover impact | 8 | Hero + angka besar + grafik dalam satu frame terbaca sebagai situs statistik kelas atas; Top 10 yang terpotong mengurangi sedikit. |

**Rata-rata: 8,6. Minimum: 8 (baris 3, 4, 7, 10).**

## Verdict akhir

**PERLU PERBAIKAN** — satu cacat SEDANG: badge README menunjuk owner `ocoot` padahal repo harus dibuat di `financehubmanager` (README.md:4-5). Perbaikannya dua baris; setelah itu entry ini **BERSIH** dan siap lanjut ke langkah repo GitHub → push → submit. Tidak ada cacat pada situs, data, screenshot, dossier, maupun vendor. Cacat KECIL (2–4) bersifat framing screenshot dan boleh diterima apa adanya mengingat blind round 1 cutoff 06:39 WIB sudah dekat — jangan ambil risiko re-shoot kecuali ada waktu luang setelah perbaikan README.

## Catatan untuk pipeline berikutnya
- Setelah perbaikan README, commit baru akan mengubah SHA — `makefun check` dan submit harus memakai commit terbaru.
- Jangan lupa: `transcripts_present` hanya lolos bila bundle transkrip disertakan saat submit (dibuat agen top-level, bukan tester).
- Repo GitHub harus dibuat SETELAH bounty dibuka (26 Nov 2026 05:39 UTC — sudah terpenuhi), publik, di akun **financehubmanager**; `.makefun/owner.json` sudah ada di repo lokal (wallet `5XrS76uzjrhf9pyMBVQpfL1SpyxX7Dk8vyFUncED2o39`).
