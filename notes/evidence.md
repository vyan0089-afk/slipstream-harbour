# Evidence — Slipstream Harbour (perintah yang dijalankan + hasil sebenarnya)

Semua jam WIB 3 Des 2026. Repo: `~/workspace/make-fun-racing/slipstream-harbour/`.
Harness: `~/workspace/make-fun-racing/test/playtest.js` (Playwright-core 1.49.1 +
Chromium headless dari cache `~/.cache/ms-playwright/chromium-1255`).

## Sesi & repo

- `makefun init --competition best-racing-game-20261202-2000` di repo baru (03:08 WIB):
  `makefun anchor 395d57a789d8e044fc29fbf2b7940d270e8ab40d round 34479577`, exit 0.
  Dua commit awal: anchor + LICENSE MIT. Catatan: kit level 92, situs level 94
  (pesan dari CLI, lihat rules.md — TIDAK di-download ulang di sesi ini).
- Repo lokal: `slipstream-harbour`, BELUM di-push (menunggu persetujuan Al).

## Screenshot scenes (deterministik, ?shot=, seed 7)

Perintah: `node playtest.js shots` — 4 scene, masing-masing 0 console error:

| File | Ukuran | Hasil sebenarnya |
|---|---|---|
| 1-race.jpg (cover) | 94.702 byte, 1280×720 | screen=play, LAP 2/3, POS 3/4, lap 1 = 0:15.200, SLIPSTREAM+ aktif di frame |
| 2-title.jpg | 92.716 byte, 1280×720 | screen=title, picker mobil + piala tampil |
| 3-win.jpg | 81.546 byte, 1280×720 | screen=results, result=win, POS 1/4, lap [0:14.200, 0:13.250, 0:13.033] |
| 4-lose.jpg | 84.161 byte, 1280×720 | screen=results, result=last, POS 4/4, lap [0:18.483, 0:17.333, 0:17.016] |

Semua screenshot dicek visual langsung (dibaca sebagai gambar): track utuh, 4 mobil
tersebar, HUD rapi, FINISH + garis kotak-kotak terbaca.

## Main interaktif (tombol keyboard sungguhan, bot hanya membaca state + menekan tombol)

Perintah: `node playtest.js play` — run pertama (sebelum tuning grip):
- Menang 1st, lap [0:12.500, 0:11.150, 0:11.150], best lap 0:11.150, 0 error.
- Temuan: bot tanpa rem menang mudah → grip diturunkan, drift threshold 235→175.

Run kedua (setelah tuning grip + ekonomi boost):
- **Podium 2nd**, lap [0:14.716, 0:13.816, 0:13.616], best lap 0:13.616,
  finis Teal Fox 0:41.966, Sunbeam (YOU) 0:42.149, Coral 0:42.866, Mustard 0:43.266.
- Drafting teramati (t=30s drafting=true, SLIPSTREAM+ di frame), kecepatan
  bervariasi 273–382 km/h (rem awal kini berarti), 0 error konsol.
- Screenshot akhir balapan: `notes/playtest-end.jpg` (PODIUM — 2ND PLACE, ★ NEW BEST LAP tampil).

## Cek kontrol & ketahanan (run yang sama, halaman baru)

- Pause P: `play` → `paused` → P lagi → `play`. LULUS.
- Mute M: `window.__slipstream.muted` = true setelah M. LULUS.
- Restart R: screen → `countdown` (balapan baru). LULUS.
- Resize 1280×720 → 900×600: game jalan, canvas width 900, 0 error. LULUS.
- Spam 30× tombol kiri/kanan bergantian: game jalan, 0 error. LULUS.
- Tab-hide: `node tabhide.js` — headless Chromium TIDAK pernah mengubah
  `document.visibilityState` (tetap `visible`, `hidden=false`) saat tab lain
  di-front-kan, jadi event nyata tidak terpicu di lingkungan ini.
  `node tabhide2.js` — handler game diverifikasi: stub `document.hidden=true` +
  dispatch `visibilitychange` → screen `play` → `paused`. LULUS (handler),
  dengan catatan lingkungan di atas.

## Kit check & determinisme

- `main.ts` 2× run (`MAKEFUN_OUTPUT_DIR=out` / `out2`): kedua run menulis
  byte yang sama persis — `diff -r out out2` kosong; dossier.json sha256
  `b9b506bf4036e42a187df24052efddc023f0f8c718c16082cc4f7c425d4cd7e1` di kedua run.
- Gate lokal (diukur): game/ 18 entri, 77,3 KiB (maks. 993 / 48 MiB);
  game/index.html 2.079 byte (maks. 1 MiB); 4 screenshot 1280×720 JPEG,
  81.546–94.702 byte (maks. 256 KiB); tidak ada referensi network/dinamis
  di game/ (grep `from 'http`, `fetch(`, `XMLHttpRequest`, `eval(` kosong);
  dossier.json 554.117 byte.
- `makefun check --kit <kit> --repo . --worktree` (3 Des 03:29 WIB, log lengkap
  `notes/kit-check.log`): **4 passed, 1 failed, 15 skipped, 5 checked at
  submission**. Passed: competition_open, snapshot (36 file, 604.025 byte),
  license_osi (MIT), entrypoint (main.ts, node22). Failed: transcripts_present
  — tidak ada bundle transkrip yang diberikan (bundle dibuat saat submit,
  di luar run build ini); 15 cek transkrip ikut skip karenanya. 5 cek
  "at submission" (repo public/owner/created-after-open/commit-in-repo/
  duplicate_snapshot) menunggu push + submit atas persetujuan Al.
- Repo lokal bersih, 3 commit: anchor drand 395d57a, LICENSE f3c25b3,
  game becacb8, log kit-check abbeeeb. Belum di-push.

## Keseimbangan (diukur, bukan diasumsikan)

- Lap: autopilot menang 13,0–14,2 detik/lap; autopilot kalah 17,0–18,5 detik/lap;
  bot interaktif 13,6–14,7 detik/lap. Balapan 3 lap ≈ 40–53 detik.
- Drafting mengisi meter 22/detik; boost penuh ≈ 1,4 detik pemakaian (drain 70/detik).
- Tidak ada strategi trivial: bot gas-pol tanpa rem finis 2nd, bukan 1st; tanpa
  boost (lose shot) finis 4th dengan selisih ~7 detik.
