# Rules — Slipstream Harbour

Label: [FAKTA: sumber] dibaca langsung / [ASUMSI] belum terbukti / [TIDAK TAHU].

## Bounty & jadwal

- [FAKTA: BUILD-BRIEF-2026-12-02.md + kit competition.yaml] Bounty
  best-racing-game-20261202-2000, hadiah $100, 50 paid places (1st $20),
  entry gratis. Buka 3 Des 03:00 WIB, tutup 4 Des 03:00 WIB.
- [FAKTA: RULES.txt] Ronde blind: 3 Des 09:00 / 15:00 / 21:00 WIB, 4 Des 03:00 WIB.
  Target submit sebelum ronde 1 (09:00 WIB 3 Des).
- [FAKTA: RULES.txt] 0 peserta saat brief ditulis — tidak ada live top 3;
  brief juri adalah tabel target (beat-top3-one-shot pelajaran 15).
- [FAKTA: RULES.txt] Kriteria juri, urutan penting: (1) game balap lengkap di
  screenshot — track dikenali, mobil di atasnya, lap counter, speed readout,
  finish line berarti; (2) fun & depth — tikungan menghargai rem awal, mobil &
  trek beda rasa, field tetap dekat; (3) feel & polish — kecepatan terlihat,
  drift/serempet terbaca tanpa suara, start terasa seperti start; (4) look &
  originality — trek berbentuk mudah diingat, mobil dibedakan siluet,
  antarmuka tidak menutupi jalan; (5) structure — source terbagi per file satu
  tugas, nama deskriptif.
- [FAKTA: RULES.txt] Juri melihat contact sheet screenshot + outline source
  (1.536 token/entry); screenshot pertama menurut nama = cover, tampil besar.
- [FAKTA: RULES.txt] Starter kit yang disubmit apa adanya = house game #2
  (dossier byte-identik) — jangan pernah submit starter tanpa diubah.
- [FAKTA: RULES.txt] Final: top 200 dev → 3 ronde Swiss → playoff top 40;
  top 3 ditahan maks. 30 menit untuk finalist review.

## Gate

- [FAKTA: RULES.txt + brief] game/ maks. 993 file+direktori, maks. 48 MiB;
  game/index.html maks. 1 MiB; semua referensi resolve ke dalam game/ atau
  data: (tanpa network); screenshot 3–4, masing-masing maks. 256 KiB, sisi
  panjang maks. 1280 px, sisi pendek min. 480 px, nama hanya huruf/angka/._-;
  dossier.json byte-identik dengan yang ditulis buildDossier; main.ts 2 run
  byte-identik; sesi build harus mulai pada/setelah buka (thinking_in_window);
  repo dibuat setelah buka (kit init dulu, sebelum menulis game).
- [FAKTA: hasil `makefun init` 3 Des 03:08 WIB] anchor
  395d57a789d8e044fc29fbf2b7940d270e8ab40d, drand round 34479577.
- [FAKTA: pesan CLI saat init] "this kit copy is level 92 and
  https://make.fun is at level 94: a current kit reads, bundles or sends what
  this copy cannot." — [ASUMSI] kit level 92 kemungkinan masih bisa dipakai
  untuk check/submit, tapi belum terbukti; keputusan download ulang kit ada di
  pemilik (bukan bagian dari run ini).

## Game (klaim = ada di kode + sudah dijalankan)

- [FAKTA: kode + evidence.md] Mekanik inti: boost diperoleh lewat drafting
  (22/detik), tikungan bersih (+8), pad BOOST (+25); SPACE menghabiskan
  70/detik. 4 mobil beda top speed/akselerasi/grip/boost; 3 piala (AI 0,92× /
  1,00× / 1,08×, 3/3/4 lap); ghost lap terbaik; lap times + best lap tersimpan
  (localStorage, try/catch).
- [FAKTA: kode + evidence.md] Judul + cara main, kontrol layar (tombol DOM +
  keyboard), pause P (+ auto-pause saat tab hilang), mute M, restart R,
  menang 1st / podium 2nd–3rd / kalah 4th, suara synth WebAudio, partikel
  (asap, percikan, garis kecepatan), guncang layar.
- [TIDAK TAHU] Apakah juri menilai ghost lap / draft sebagai pembeda positif —
  tidak ada data; yang bisa diklaim hanya fitur itu berfungsi dan terlihat.

## Yang belum diverifikasi

- [TIDAK TAHU] Hasil `makefun check` (dijalankan setelah notes ini ditulis).
- [TIDAK TAHU] Peringkat/score setelah submit — tidak bisa diklaim sebelum dinilai.
- [ASUMSI] Tab-hide auto-pause bekerja di desktop Chrome nyata — handler-nya
  terverifikasi, tapi event `visibilitychange` nyata tidak terpicu di headless
  Chromium (lingkungan uji), jadi perilaku di browser nyata belum teramati.
