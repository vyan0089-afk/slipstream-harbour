# Self-review — Slipstream Harbour (3 Des 2026, setelah uji nyata)

Skala 1–5. Tidak ada skor di bawah 4; yang 4 diberi alasan jujur di bawah.

| Poin | Skor | Alasan |
|---|---|---|
| Kejelasan (paham dalam 5 detik?) | 5 | Satu screenshot menunjukkan: sirkuit utuh, 4 mobil, LAP/POS/TIME/BEST LAP, speed km/h, garis finis kotak-kotak + banner FINISH, pad BOOST kuning, tombol kontrol di layar. Judul menjelaskan mekanik dalam 2 baris. |
| Daya main ulang | 4 | 4 mobil beda rasa + 3 piala + ghost lap terbaik memberi alasan "satu kali lagi". Alasan bukan 5: hanya satu sirkuit — sengaja, supaya satu trek itu dalam (kriteria 4 minta trek yang bentuknya diingat). |
| Polesan (visual, suara, umpan balik) | 5 | Countdown 3-2-1-GO, asap ban saat drift, percikan + guncang layar saat serempet, garis kecepatan saat boost, pill SLIPSTREAM+ saat drafting, suara synth (mesin, whoosh, scrape, chime, fanfare), HUD rapi tanpa tumpang tindih (diperbaiki setelah dicek visual). |
| Orisinalitas | 5 | Mekanik inti "boost yang diperoleh" (draft + tikungan bersih + pad) bukan tempelan: seluruh ekonomi game berkisar di situ. Dunia golden-hour pelabuhan, bukan neon ungu/cyan. Nama, mobil, sirkuit, piala semua buatan sendiri. |
| Stabilitas (bug?) | 4 | Uji nyata: 0 error konsol di semua run; menang + kalah + podium dimainkan; pause/mute/restart/resize/spam tombol lolos; handler auto-pause saat tab hilang terverifikasi (synthetic event — headless Chromium tidak pernah menyembunyikan tab, lihat evidence.md). Alasan bukan 5: tab-hide nyata di browser desktop belum teramati langsung, hanya handler-nya. |

## Yang diperbaiki setelah uji nyata (bagian dari satu kali pengerjaan)

1. Lap 9 detik → 13–18 detik: top speed diturunkan (335→212 dkk), grip diturunkan supaya tikungan menuntut rem awal; bot tanpa rem yang tadinya menang mudah kini finis 2nd.
2. Win shot sempat finis 2nd: target speed rival dinormalisasi (referensi 205 × pace piala), bukan top speed mobilnya — rival Teal Fox (360) tidak lagi mustahil dikalahkan.
3. Rival finis bergerombol (selisih 0,016 detik): tiap rival kini punya pace (0,97/1,00/1,03) + garis balap sendiri (−16/0/+16) — selisih finis kini ~1,3 detik.
4. HUD tumpang tindih (label BOOST menabrak angka speed) + label tikungan menabrak teks pad + teks picker mobil meluber — semua diperbaiki dan dicek ulang lewat screenshot.
5. Meter boost hampir selalu penuh: isi draft 34→22/detik, pad 35→25, tikungan bersih 12→8, drain 55→70/detik.
