# TEST REPORT — NEGARA v2 · National Statistics Explorer ("Meridian Atlas")

**Tanggal uji:** 27 November 2026, ~08:05–08:20 WIB
**Tester:** independen (bukan builder). Uji ulang penuh dari nol atas commit v2.
**Commit yang diuji:** `bbba169cc36c9f01dab30a75ca8f30f00fbc9e02` (HEAD, local only, belum di-push)
**Bounty:** `best-national-statistics-site-20261126-0539` — "Make the best national statistics site" ($50, 10 x $5)
**Entries close:** 2026-11-29T05:39:00Z. Blind round 2 cutoff: 2026-11-27T17:39:00Z (28 Nov 00:39 WIB).
**Konteks:** v1 (submission `01a21907`) dinilai round 1 peringkat **3429/4140, win rate 40,7%**. Juri AI membandingkan entry dua-dua HANYA lewat lembar screenshot + ringkasan source — juri tidak menjalankan situsnya. v2 adalah redesign tampilan ("Meridian Atlas") untuk duel screenshot; data tidak disentuh.

## Ringkasan eksekusi

| Perintah | Hasil |
|---|---|
| `node scripts/check.mjs` | **PASS** — `CHECK PASSED`, exit 0. Home 30 negara; search "indon" → IDN; tab life beralih; compare picker IDN→DEU update legenda; rankings 30 baris, year 2014 re-rank ($17.61T); 4 shot mode boot tanpa error. |
| `MAKEFUN_OUTPUT_DIR=/tmp/det-v2a node main.ts` + `MAKEFUN_OUTPUT_DIR=/tmp/det-v2b node main.ts`, lalu `diff -r` + `sha256sum` | **PASS** — `diff -r` kosong; dossier sha256 identik `a7172c27…9495` di kedua build; dossier `cmp`-identik dengan `out/dossier.json` (510.602 byte). |
| `node scripts/playtest.mjs` atas `serve.ts` (5 view desktop 1280 + phone 390×844) | **PASS** — semua view render data asli; 0 console error, 0 page error, 0 request eksternal; 0 horizontal overflow; 0 placeholder; nilai spot-check tampil di layar ($27.81T / $18.27T / $1.37T). |
| Verifikasi data `app/data/wdi.js` (impor langsung) | **PASS** — 30 negara, 10 indikator, 3000 nilai, 2894 non-null (96,5%), 106 null. IDN GDP 2023 $1,37T; USA $27,81T; CHN $18,27T — cocok WDI. Gini SGP seluruhnya null; penurunan life expectancy IDN 2021 (67,45; dari 68,82 pada 2020) adalah data WDI asli (COVID). Tanpa NaN/undefined, tanpa GDP negatif. |
| `git diff ceed302 HEAD -- app/data/wdi.js` | **PASS** — kosong; data v1 tidak berubah. |
| `sha256sum vendor/makefun-frontend.ts` vs kit starter | **PASS** — identik (`4c8da1c8…9240`), vendor tidak diubah. |
| `grep -rInE 'https?://' app/` | **PASS** — 0 referensi. |
| Inspeksi visual 4 screenshot di `screenshots/` (dibuka dan dibaca satu per satu) + cover di-downscale ke 768×432 (skala contact sheet juri) | **PASS dengan catatan KECIL** — lihat daftar cacat. Cover di 768px tetap terbaca lengkap. |
| `node cli/makefun.mjs check --kit . --repo … --commit bbba169` (dari kit bounty) | **4 passed, 1 failed, 15 skipped, 5 "at submission"** — lihat Gate 7. |

## Hasil tiap gate

| # | Gate | Hasil |
|---|---|---|
| 1 | `scripts/check.mjs` | **PASS** |
| 2 | Build deterministik (dua build ke /tmp, dossier byte-identical) | **PASS** — dossier `a7172c27…9495`, 510.602 byte, `cmp`-identik dengan `out/dossier.json` |
| 3 | Playtest 5 view + phone (data tampil, kontrol bekerja, layout tidak pecah, 0 error, 0 request eksternal) | **PASS** — `PLAYTEST PASSED`; script playtest.mjs sendiri meng-assert console/page error, request eksternal, overflow, placeholder, dan nilai spot-check di layar |
| 4 | Data truth (spot-check nilai vs WDI; wdi.js tak berubah vs v1) | **PASS** — IDN $1,37T, USA $27,81T, CHN $18,27T; 2894/3000 non-null; null dipertahankan; `git diff` kosong |
| 5 | Screenshot sesuai batas + menggambarkan situs | **PASS** — `1-cover.jpg` 1280×720, 112.648 B; `2-country.jpg` 1280×720, 74.355 B; `3-compare.jpg` 1280×720, 81.206 B; `4-phone.jpg` 390×844, 51.635 B. Semua ≤ 256 KiB, long side ≤ 1280, short side ≥ 360 |
| 6 | Aturan skill: vendor tidak diubah, dossier byte-identical, screenshot dalam batas | **PASS** (vendor identik kit; dossier deterministik; screenshot dalam batas) |
| 7 | `makefun check` (kit CLI) | **SEBAGIAN** — pass: `competition_open`, `snapshot` (31 file, 554.397 B), `license_osi` (MIT), `entrypoint` (node22). Fail: `transcripts_present` (tidak ada bundle transkrip disertakan — ini artefak tahap submit, bukan cacat kode; bundle dibuat agen top-level saat submit). 5 check "at submission" menunggu push + submit: `repo_public`, `repo_owner`, `repo_created_after_open`, `commit_in_repo`, `duplicate_snapshot` |
| 8 | App dalam batas gate | **PASS** — `app/` 10 file, 80.275 B (≤ 993 file, ≤ 16 MiB); Totals dossier: first load 9 file, 17.338 B gzip-9 (53.317 raw); data via `import()` 1 file, 10.090 B gzip-9; tanpa framework |

## Daftar cacat

Tidak ada KRITIS. Tidak ada SEDANG. Semua temuan di bawah ini KECIL (framing/polish visual) dan tidak menghalangi submit.

### KECIL
1. **Batang Top 10 peringkat 3–10 nyaris tak terlihat** — `screenshots/1-cover.jpg` (juga `4-phone.jpg`): skala GDP didominasi AS ($27,81T) sehingga batang Jerman ke bawah hanya stub kecil. Datanya jujur dan nilainya tetap terbaca sebagai teks, tapi batang-batang itu hampir tidak membawa informasi visual. (Diakui builder; bukan cacat kode.)
2. **Label nilai grafik "Top 5 · GDP then and now" terlalu kecil pada skala contact sheet** — `screenshots/1-cover.jpg`: pada cover 768px (skala juri) label per batang seperti "3.96T 4.56T" di atas batang Jerman nyaris tidak terbaca. Bentuk perbandingan 2014 (teal) vs 2023 (vermilion) dan legenda tahun tetap terbaca; pesan grafik tidak hilang, hanya angka detailnya.
3. **Sub-label 4 angka hero membungkus ke 2 baris** — `screenshots/1-cover.jpg`; markup `app/js/views.js:52` (`hero-label` "combined GDP, 2023" dkk): "combined GDP, / 2023", "people covered, / 2023", "average life / expectancy", "countries · 10 / indicators" masing-masing patah dua baris. Terbaca, tapi sedikit tidak rapi di band hero yang seharusnya ringkas.
4. **Shot phone: "United Kin…" terpotong elipsis + nilai baris 1–2 membungkus** — `screenshots/4-phone.jpg`; `app/css/style.css:192` (`.hbar-label` ellipsis): "United Kingdom" tampil "United Kin…"; nilai "$27.81T · 2023" dan "$18.27T · 2023" patah dua baris sedangkan baris 3–10 muat satu baris. Terbaca, tidak menghalangi.
5. **Shot country: grafik tren di bawah fold** — `screenshots/2-country.jpg`: halaman profil Indonesia menampilkan 6 kartu stat + baris tab indikator dengan rapi, tapi grafik "Trend · GDP" sendiri tidak masuk frame (hanya tab-nya). Shot ini tetap membuktikan halaman profil bekerja, tapi bukti "grafik bekerja" tidak terlihat di shot ini. (Framing, bukan cacat situs — layout halaman sendiri terverifikasi tanpa overflow.)
6. **Shot compare: label "1.37T" duduk sedikit di bawah titik akhirnya** — `screenshots/3-compare.jpg`: hasil de-collision dengan label "4.38T" (diakui builder); masih bersebelahan dengan garisnya dan terbaca. Batang Indonesia pada grafik "Latest value" juga nyaris tak terlihat (skala yang sama seperti cacat 1).

### Bukan cacat (dicatat agar tidak diulang sebagai temuan)
- Shot phone tidak menampilkan header/hero (di-scroll ke kartu explorer) — itu pilihan framing yang disengaja agar selector + isi kartu tampil penuh; layout phone sendiri terverifikasi tanpa overflow.
- Ujung bawah cover memperlihatkan sepotong kartu berikutnya (Featured) — terbaca sebagai "masih ada konten di bawah", bukan cacat.
- `makefun check` gagal pada `transcripts_present` karena tidak ada bundle yang disertakan saat cek — diharapkan; bundle dibuat pada tahap submit.
- Lima check "at submission" (`repo_public`, `repo_owner`, `repo_created_after_open`, `commit_in_repo`, `duplicate_snapshot`) belum bisa lolos sebelum commit di-push — itu langkah pipeline berikutnya, bukan cacat entry ini.
- Catatan kit: `makefun check` mencatat kit lokal level 53 sedangkan situs di level 58 — cek tetap berjalan dan hasilnya di atas sah; keputusan refresh kit ada di agen top-level sebelum submit.

## Skor scorecard (penilaian independen dari contact sheet + outline, 0–10)

| # | Baris | Skor | Alasan singkat |
|---|---|---|---|
| 1 | Working site shown | 9 | Cover = home lengkap (Top 10 utuh + 2 grafik + hero); 3 shot lain halaman nyata berbeda; semua kontrol terlihat bekerja. Minus 1: grafik tren di shot country di bawah fold. |
| 2 | Content & usefulness | 9 | Angka spesifik + sumber + tahun di setiap angka; "then and now" menambah nilai keputusan; About mendokumentasikan cakupan 96,5% dan kebijakan null. |
| 3 | Ease of use | 8 | Nav + search jelas; hierarki rapi; phone menumpuk bersih. |
| 4 | Look & originality | 9 | Parchment + pinus gelap + vermilion + emas dengan motif garis kontur kini identitas yang khas, bukan generik navy "kantor statistik"; tetap dashboard, bukan ilustrasi. |
| 5 | Speed & structure | 9 | First load 17.338 B gzip (9 file, dari baris Totals dossier); data lewat `import()` terpisah; satu file satu tugas, nama jelas; tanpa framework. |
| 6 | Data truth | 9 | Nilai spot-check cocok dengan WDI; null dipertahankan sebagai "—"; tidak ada angka karangan yang ditemukan. |
| 7 | No gate risk | 9 | Semua batas ukuran/lokal/dossier lolos; yang tersisa hanya langkah repo + transkrip pada tahap submit. |
| 8 | Controls actually work | 9 | check.mjs membuktikan search, tab, picker compare, dan year selector mengubah state; playtest independen mengonfirmasi render. |
| 9 | Phone layout | 9 | 390px: tanpa overflow horizontal, teks terbaca, kartu menumpuk rapi; shot menampilkan selector + Top 10 + 2 grafik penuh. Minus 1: elipsis "United Kin…" dan nilai yang membungkus. |
| 10 | Cover impact | 9 | Hero + 4 angka besar + Top 10 utuh + 2 grafik dalam satu frame; di-downscale ke 768px (skala contact sheet juri) tetap terbaca lengkap sebagai situs statistik yang padat. Minus 1: label kecil "then and now" dan batang stub peringkat 3–10. |

**Rata-rata: 8,8. Minimum: 8 (baris 3).** (v1: rata-rata 8,6; orisinalitas 8 → 9, cover impact 8 → 9.)

## Verdict akhir

**BERSIH** — tidak ada cacat KRITIS maupun SEDANG. Semua gate fungsional, data, determinisme, dan aturan skill lolos; satu-satunya kegagalan `makefun check` adalah `transcripts_present` yang memang diharapkan sebelum tahap submit. Enam cacat KECIL di atas semuanya framing/polish visual dan boleh diterima apa adanya mengingat cutoff round 2 (28 Nov 00:39 WIB): satu-satunya yang murah diperbaiki bila ada waktu luang adalah re-shoot shot country agar grafik tren masuk frame — tapi itu opsional, bukan syarat submit. Entry ini siap lanjut ke langkah push → bundle → submit.

## Catatan untuk pipeline berikutnya
- Setelah TEST_REPORT.md ini di-commit, commit baru akan mengubah SHA — `makefun check` dan submit harus memakai commit terbaru (HEAD setelah commit laporan ini).
- `transcripts_present` hanya lolos bila bundle transkrip disertakan saat submit (dibuat agen top-level, bukan tester). Ingat pelajaran thankful-judge: sesi chat utama 14adb8bd mendahului pembukaan bounty — JANGAN ikutkan sesi itu; pakai `--no-discover` + `--session` sesi dalam-jendela saja.
- Submit SEBELUM cutoff round 2 (2026-11-27T17:39:00Z); submission baru ini menjadi entry final dan menggantikan v1.
