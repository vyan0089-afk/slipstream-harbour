# Konsep — Slipstream Harbour (best-racing-game-20261202-2000)

Dipilih: **Konsep 3**. Ditulis 3 Des 2026 ~03:15 WIB, sebelum satu baris kode game.

## 5 konsep (1 kalimat: aksi – tujuan – twist)

1. **Pelabuhan angkut:** Pemain mengemudikan truk derek mengangkut kontainer melewati pelabuhan untuk menyelesaikan pengiriman tepat waktu, tapi muatan bergeser di tikungan dan bisa jatuh kalau menikung terlalu kencang.
   → CORET: bukan balap murni, twist muatan mirip klise "bawa barang hati-hati".
2. **Balap malam neon:** Pemain balapan top-down di sirkuit kota malam untuk finis pertama, tapi hanya lampu depan mobil sendiri yang menerangi jalan.
   → CORET: klise palet neon gelap (ungu/cyan-neon di atas hitam) + balap top-down tanpa mekanik selain gas+belok.
3. **Slipstream Harbour (DIPILIH):** Pemain membalap 3 rival di sirkuit pelabuhan saat golden hour untuk finis pertama dalam 3 lap, tapi boost TIDAK gratis — meter boost hanya terisi saat menempel di belakang rival (slipstream), menikung bersih tanpa menyerempet dinding, atau melewati pad boost kuning; SPACE menghabiskan meter itu.
4. **Balap pasang-surut:** Pemain balapan di lintasan pantai untuk finis pertama, tapi air pasang naik tiap lap dan menenggelamkan sebagian trek sehingga garis balap berubah.
   → CORET: menarik, tapi perubahan trek tiap lap berisiko membingungkan juri dalam satu screenshot dan sulit diuji sampai menang/kalah dalam waktu build sekali.
5. **Balap pit-stop:** Pemain balapan 5 lap dan harus masuk pit untuk ganti ban/bahan bakar, tapi tiap pit-stop kehilangan posisi dan ban aus membuat mobil melintir.
   → CORET: keputusan pit menarik, tapi dalam balap 3 menit pit-stop jadi tempelan sekali pakai, bukan pusat permainan tiap beberapa detik.

## Tes keunikan (Konsep 3)

- Satu kalimat deskripsi tidak bisa dipakai untuk 10 game lain: "balap golden-hour di mana boost harus DICARI — menempel di ekor rival, menikung bersih, atau merebut pad — bukan tombol yang selalu siap." LULUS.
- Satu mekanik tidak umum dan menjadi pusat permainan: **boost yang diperoleh (earned boost)** lewat slipstream + racing line bersih + pad. Semua keputusan tiap beberapa detik berkisar di situ: kejar ekor rival atau ambil garis bersih? Belok ke pad atau potong lurus? Pakai boost sekarang atau simpan untuk lurus panjang? LULUS.
- Keputusan menarik tiap beberapa detik, bukan hanya refleks: pilih ekor rival mana untuk di-draft, kapan belok ke pad, kapan bakar boost, mobil mana (4 mobil beda statistik + siluet). LULUS.
- Identitas visual spesifik: golden-hour pelabuhan — laut teal, pasir, aspal abu hangat, curb krem-merah bata, mobil oranye matahari (pemain) vs teal/kuning mustard/merah koral; bukan neon ungu/cyan. LULUS.
- Nama, dunia, teks punya suara sendiri: "Slipstream Harbour", sirkuit "Tidebreak Circuit", 3 piala (Harbour / Sunset / Tidebreak), ghost lap terbaik sebagai "bayangan lap terbaikmu". LULUS.

## Target dari kriteria juri (0 peserta saat build — brief juri ADALAH tabel target)

| # | Kriteria juri (urut) | Target kita |
|---|---|---|
| 1 | Game balap lengkap di screenshot: track dikenali, mobil di atasnya, lap counter, speed readout, finish line berarti | Seluruh sirkuit terlihat dalam satu frame (kamera full-track), 4 mobil jelas, HUD atas: LAP, POS, TIME, BEST LAP, speed km/h besar, garis start/finis kotak-kotak + banner "FINISH" |
| 2 | Fun & depth: tikungan menghargai rem awal, mobil & trek beda rasa, field tetap dekat sepanjang balapan | 4 mobil beda (top speed / akselerasi / grip / efisiensi boost); AI melambat di tikungan tajam; rubber banding ringan ±6–8%; draft membuat field menempel |
| 3 | Feel & polish: kecepatan terlihat, drift/serempet terbaca tanpa suara, start terasa seperti start | Countdown 3-2-1-GO + lampu start; garis kecepatan + asap ban saat drift; percikan + guncang layar saat serempet; boost dengan efek whoosh + garis kecepatan |
| 4 | Look & originality: trek berbentuk mudah diingat, mobil dibedakan siluet, antarmuka tidak menutupi jalan | Sirkuit "paperclip + S-curve" di tepi laut, bentuk khas; 4 siluet mobil beda (hatchback / coupe / pickup / roadster); HUD di bar atas + tombol di sudut, jalan bersih |
| 5 | Structure: source terbagi per file satu tugas, nama deskriptif | 16 file src, masing-masing satu tugas, nama sesuai fungsi (lihat README) |

## Mekanik inti (detail)

- **Slipstream (draft):** berada ≤90 unit di belakang mobil lain, dalam kerucut ±25°, mengisi meter +34/detik + efek garis udara + bunyi angin.
- **Clean corner:** menyelesaikan tikungan tajam tanpa menyentuh dinding mengisi +8 (sekali per tikungan per lap).
- **Boost pad:** 3 pad kuning per lap, +25 meter saat dilewati.
- **Boost (SPACE):** menghabiskan meter 55/detik, +220 kecepatan maks sementara; tidak bisa dipakai saat meter <15.
- **Bahan bakar bukan sumber daya terpisah** — meter boost adalah satu-satunya ekonomi, supaya mudah dibaca.
- **Ghost lap:** lap terbaik pemain direkam (posisi tiap langkah) dan diputar ulang sebagai mobil bayangan transparan — target yang terlihat untuk dikalahkan.
- **Menang/kalah:** finis 1st = MENANG; 2nd/3rd = podium (bukan menang); 4th = KALAH. Hasil menampilkan waktu tiap lap + best lap.
- **Kesulitan naik:** 3 piala (AI 0.92× / 1.00× / 1.08×, 3/3/4 lap) + AI +2% tiap lap dalam satu balapan.

## Yang sengaja TIDAK dibuat

- Trek kedua (satu trek yang dalam > dua trek yang dangkal; kriteria 4 minta trek yang bentuknya diingat).
- Mode multiplayer/network (game harus offline, tanpa network).
- Musik latar ber-loop (efek suara synth saja; mute M tetap ada).
