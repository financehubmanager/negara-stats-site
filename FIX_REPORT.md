# FIX REPORT — NEGARA · National Statistics Explorer

**Tanggal perbaikan:** 27 November 2026, ~00:45 WIB
**Fixer:** subagent fixer (bukan builder/tester)
**Commit sebelum perbaikan:** `ceed302f2d8e10f75f54c3b97d9c4c916f080771` (yang diuji tester)
**Bounty:** `best-national-statistics-site-20261126-0539` — "Make the best national statistics site" ($50, 10 x $5)
**Dasar perbaikan:** `TEST_REPORT.md` (tester independen, 27 Nov 2026 ~00:15–00:35 WIB)

## Cacat yang diperbaiki

### 1. SEDANG — Badge README menunjuk owner yang salah

| | Sebelum | Sesudah |
|---|---|---|
| `README.md:4` (badge rank) | `.../best-national-statistics-site-20261126-0539/ocoot/negara-stats-site/rank.svg` | `.../best-national-statistics-site-20261126-0539/financehubmanager/negara-stats-site/rank.svg` |
| `README.md:5` (badge reward) | `.../best-national-statistics-site-20261126-0539/ocoot/negara-stats-site/reward.svg` | `.../best-national-statistics-site-20261126-0539/financehubmanager/negara-stats-site/reward.svg` |

Repo wajib dibuat di akun GitHub **financehubmanager** (bukan ocoot — create di ocoot ditolak 403). Bila di-push apa adanya, kedua badge akan 404.

### 2. KECIL (terkait) — BRIEF.md masih menulis owner lama

| | Sebelum | Sesudah |
|---|---|---|
| `BRIEF.md:36` | `owned by ocoot.` | `owned by financehubmanager.` |

Dok internal, bukan yang dirender juri — dikoreksi sekalian agar tidak ada referensi owner lama yang tersisa.

## Yang TIDAK diubah (sesuai instruksi)

Cacat KECIL soal framing screenshot (cover memotong Top 10, shot compare/phone di bawah fold) dibiarkan apa adanya sesuai verdict tester — tidak ada perubahan screenshot maupun layout.

## Verifikasi setelah perbaikan

### 1. `scripts/check.mjs` — PASS
- Percobaan pertama: gagal `page.waitForFunction: Timeout 30000ms exceeded` pada `waitRendered` (home). Ini flakiness lingkungan (Chromium headless lambat start di VM 1,5 CPU), BUKAN regresi: perbaikan ini hanya menyentuh teks `README.md`/`BRIEF.md` yang tidak dimuat aplikasi sama sekali.
- Percobaan ulang (`--port 8094`): **CHECK PASSED**, exit 0. Home 30 negara, search "indon" → country/IDN, tab Life expectancy beralih, compare picker IDN→DEU update legenda, rankings 30 baris 2014↔2023 re-rank, 4 shot mode boot tanpa error.

### 2. Determinisme — TERJAGA, dossier TIDAK berubah
- Build ulang ke `/tmp/det-fix` (`MAKEFUN_OUTPUT_DIR=/tmp/det-fix node main.ts`), lalu bandingkan dengan `out/dossier.json`:
  - `sha256sum`: keduanya `b890da4875358bff4fc782a6b39d948a2d68758266cbaeb619eafe1976871a41` — **identik**.
  - `cmp` dossier: identik. `diff -r /tmp/det-fix out`: kosong — seluruh direktori output identik.
- Sesuai harapan: perbaikan hanya teks README/BRIEF, dossier tidak berubah.

### 3. Grep `ocoot` — BERSIH di file yang menghadap publik/internal
- `grep -n 'ocoot' README.md BRIEF.md`: **tidak ada** (exit 1).
- `grep -rn 'ocoot' . --exclude-dir=.git` di seluruh repo: hanya tersisa di `TEST_REPORT.md:38` dan `TEST_REPORT.md:69` — itu narasi tester yang mendeskripsikan cacatnya sendiri (catatan historis), BUKAN referensi owner. Sengaja tidak diubah agar laporan tester tetap akurat.
- `financehubmanager` kini muncul di `README.md:4-5` dan `BRIEF.md:36` (plus penyebutan yang sudah benar di `TEST_REPORT.md`).

### 4. Commit lokal
- Perintah: `git add -A && git commit -m "fix: badges + BRIEF owner financehubmanager"`
- **SHA baru (commit perbaikan): `77d88b9ee9f960e026a1e3a86bafe6900297d2e2`**
- Commit sebelumnya: `ceed302f2d8e10f75f54c3b97d9c4c916f080771`
- Catatan: laporan ini difinalisasi dalam commit docs terpisah di atas commit perbaikan (hanya mengubah FIX_REPORT.md, tanpa perubahan kode) — HEAD terbaru lihat `git log`.

## Verdict akhir

**BERSIH** — kedua cacat dari TEST_REPORT.md sudah diperbaiki. `check.mjs` PASS, dossier byte-identical (tidak berubah), tidak ada lagi referensi `ocoot` sebagai owner di file repo mana pun. Entry **siap lanjut ke langkah repo GitHub (financehubmanager/negara-stats-site, publik) → push → submit**.

## Catatan untuk pipeline berikutnya
- `makefun check` / submit harus memakai commit terbaru (SHA di atas), bukan `ceed302…`.
- `transcripts_present` pada `makefun check` tetap hanya lolos bila bundle transkrip disertakan saat submit (dibuat agen top-level, bukan fixer).
- Repo GitHub harus dibuat SETELAH bounty dibuka (26 Nov 2026 05:39 UTC — sudah terpenuhi), publik, di akun **financehubmanager**; `.makefun/owner.json` sudah ada di repo lokal.
