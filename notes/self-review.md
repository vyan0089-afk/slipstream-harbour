# Self-review v2 — Slipstream Harbour (3 Des 2026, ~00:30 WIB, setelah uji nyata)

Skala 1–5 per KRITERIA JURI (berurutan, dari RULES.txt kit). Gameplay v1 tidak
diubah — yang dinilai di sini adalah perbaikan UI/UX v2 di atas fondasi v1.
Perbandingan v1 (rubrik lama: Kejelasan 5, Daya main ulang 4, Polesan 5,
Orisinalitas 5, Stabilitas 4) ada di bawah sebagai riwayat.

| # | Kriteria juri | Skor | Alasan |
|---|---|---|---|
| 1 | Game balap lengkap di screenshot (trek dikenali, mobil, lap counter, speed, garis finis bermakna) | 5 | 4 shot deterministik semua render: judul, balapan (pil POS 3/4 + LAP 2/3 + TIME + BEST, minimap, speed 330 km/h), menang (YOU WIN! + klasemen + TOTAL TIME + CUP POINTS +10), kalah (4TH + +3 PTS). Garis finis kotak-kotak + banner FINISH terbaca. |
| 2 | Fun & depth (tikungan, mobil/trek berbeda, field rapat) | 4 | Gameplay v1 utuh: draft + tikungan bersih + pad BOOST, 4 mobil beda rasa, 3 piala, ghost lap, rival pace 0,97/1,00/1,03. v2 membuat depth-nya TERLIHAT (feedback drafting, minimap, pop lap vs best). Bukan 5: tetap satu sirkuit — sengaja, supaya satu trek itu dalam (alasan v1). |
| 3 | Feel & polish (kecepatan terlihat, drift terbaca tanpa suara, start terasa) | 5 | Baru di v2: tiap aksi ada feedback visual — label "DRAFTING +22/s" + chevron di bar boost, pop posisi ▲/▼, pop waktu lap vs best (hijau/merah, auto-hide 3 detik), bar boost berdenyut saat penuh, minimap hidup, countdown + minimap. Terverifikasi di permainan nyata (probe menangkap kedua pop, 0 error). |
| 4 | Look & originality (trek memorable, mobil beda siluet, UI tidak menutupi jalan) | 5 | Golden-hour harbour (bukan neon ungu/cyan). Satu grammar tipografi: Orbitron (judul), Rajdhani (HUD), Share Tech Mono (angka) — embedded WOFF2, tanpa CDN. Empat zona HUD duduk di atas rumput/laut/panel, TIDAK menutupi jalan; tombol sentuh hilang di desktop. Kontras panel terukur WCAG AA (terendah 4,98:1, kebanyakan >8:1). |
| 5 | Struktur (source terpisah per file, satu tugas jelas, nama bermakna) | 5 | 17 file src, satu tugas tiap file. Minimap + pop hidup di hudRenderer (tugasnya HUD); wiring event di main.js; tuning + font + poin piala di config.js; font di game/fonts/ + OFL.txt. Tidak ada file raksasa, tidak ada duplikasi logika. |

## Yang berubah vs v1 (checklist 8 poin, semua selesai)

1. Pil top-center POS BESAR + lap + waktu, satu backing gelap — selesai.
2. Speed + BOOST kanan-bawah, digit mono besar + bar beranimasi saat penuh — selesai.
3. Minimap kanan-atas (outline trek + dot 4 mobil + garis start + pad amber), tampil juga di countdown — selesai.
4. Feedback tiap aksi (DRAFTING +BOOST, pop +1/−1, flash pad, pop-up lap vs best auto-hide 3 detik) — selesai; pop posisi + pop lap tertangkap di permainan nyata.
5. Outline hitam semua teks HUD + kontras WCAG AA terukur — selesai (panel 4,98–15,57:1).
6. Satu grammar: judul → pilih cup → countdown → pause → finis (total waktu + poin cup) — selesai.
7. Tidak ada elemen permanen di luar 4 zona HUD; tombol sentuh hilang di desktop — selesai (bug urutan CSS ketemu + diperbaiki lewat screenshot).
8. Gameplay TETAP (fisika/balance tidak diubah) — dijaga; satu-satunya perubahan gameplay = nol.

## Cacat jujur yang tersisa

- Pop posisi bisa berbunyi beruntun di detik awal balapan (klasemen diurutkan dari raceDistance; semua mobil mulai dari 0) — kosmetik, logika v1 tidak diubah.
- Pelat speed menutupi sebagian peti kayu di pojok kanan-bawah (di atas laut/pasir, bukan jalan).
- Baris "No results yet" di judul duduk sedikit di luar panel (layout v1, tidak diubah).
- Waktu lap pendek (~13–18 detik/lap) — tuning v1, tidak diubah.
- Belum ada playtest manusia; skor juri tidak diketahui (ronde blind) [TIDAK TAHU].

## Riwayat v1 (rubrik lama, 3 Des 2026)

| Poin | Skor | Alasan |
|---|---|---|
| Kejelasan (paham dalam 5 detik?) | 5 | Satu screenshot menunjukkan: sirkuit utuh, 4 mobil, LAP/POS/TIME/BEST LAP, speed km/h, garis finis kotak-kotak + banner FINISH, pad BOOST kuning, tombol kontrol di layar. Judul menjelaskan mekanik dalam 2 baris. |
| Daya main ulang | 4 | 4 mobil beda rasa + 3 piala + ghost lap terbaik memberi alasan "satu kali lagi". Alasan bukan 5: hanya satu sirkuit — sengaja, supaya satu trek itu dalam (kriteria 4 minta trek yang bentuknya diingat). |
| Polesan (visual, suara, umpan balik) | 5 | Countdown 3-2-1-GO, asap ban saat drift, percikan + guncang layar saat serempet, garis kecepatan saat boost, pill SLIPSTREAM+ saat drafting, suara synth (mesin, whoosh, scrape, chime, fanfare), HUD rapi tanpa tumpang tindih (diperbaiki setelah dicek visual). |
| Orisinalitas | 5 | Mekanik inti "boost yang diperoleh" (draft + tikungan bersih + pad) bukan tempelan: seluruh ekonomi game berkisar di situ. Dunia golden-hour pelabuhan, bukan neon ungu/cyan. Nama, mobil, sirkuit, piala semua buatan sendiri. |
| Stabilitas (bug?) | 4 | Uji nyata: 0 error konsol di semua run; menang + kalah + podium dimainkan; pause/mute/restart/resize/spam tombol lolos; handler auto-pause saat tab hilang terverifikasi (synthetic event — headless Chromium tidak pernah menyembunyikan tab, lihat evidence.md). Alasan bukan 5: tab-hide nyata di browser desktop belum teramati langsung, hanya handler-nya. |
