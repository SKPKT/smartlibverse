# SMARTLIB Academy V1.0.3 · Semakan paparan skrin penuh

Branch `fix/academy-immersive-fullscreen-v1.0.3` dibina daripada keluaran V1.0.2 `33ec7bd`. PR ini untuk penerimaan visual sebelum penggabungan.

## Punca dan ukuran

Dalam V1.0.2, butang memanggil Fullscreen API pada dokumen. Susun atur halaman kekal sama. Pembungkus mempunyai had 1160 px, tajuk dan kawalan mengambil ruang dalam aliran halaman. Pada skrin melintang setinggi 540 px atau kurang, kanvas diberi `max-height:calc(100dvh - 122px)`. Lebar automatik dan nisbah 1672:941 mengecilkan keseluruhan adegan, lalu grid memusatkannya pada latar gelap. Pengiraan arah ketikan juga menganggap seluruh kanvas sentiasa memaparkan seluruh dewan.

Ukuran berikut datang daripada `getBoundingClientRect()` pada Chromium selepas masuk skrin penuh. Kedua-dua versi menggunakan viewport, DPR 3, kedudukan mula dan tetapan kurang gerakan yang sama.

| Viewport CSS | Setara piksel peranti | Kanvas V1.0.2 | Kanvas V1.0.3 | Bukti |
|---|---|---|---|---|
| 800 × 360 | 2400 × 1080 | 422.875 × 238 | 800 × 360 | [Sebelum](before-800x360.jpg) · [Selepas](after-800x360.jpg) |
| 800 × 400 | 2400 × 1200 | 493.953 × 278 | 800 × 400 | [Sebelum](before-800x400.jpg) · [Selepas](after-800x400.jpg) |

![V1.0.2 di atas dan V1.0.3 di bawah pada 800 × 360](comparison.jpg)

## Kamera dan kawalan

Kanvas mengisi viewport dinamik dalam mod permainan. Tajuk, peta mini, Stesen, Keluar dan Plaza terletak di atas. Joystick dan Interaksi berada di sudut bawah dengan ruang selamat untuk takuk dan bar sistem. Butang Stesen membuka enam destinasi melalui papan kekunci atau sentuhan. Jika pelayar menolak permintaan skrin penuh, susun atur imersif masih boleh digunakan di dalam pelayar.

Kamera memakai satu faktor skala untuk kedua-dua paksi dan mengekori kaki avatar dalam sempadan latar asal. Ketikan menggunakan transformasi songsang kamera. Lapisan, penanda peta mini dan perlanggaran merujuk kedudukan dunia. Animasi terapung hanya menggerakkan lukisan. Pada skrin sempit, pemain boleh bergerak untuk melihat sisi dewan atau memilih navigasi terus.

Lebar grafik dekat, tengah dan jauh kini 180, 153 dan 126 unit dunia, masing-masing meningkat 28%, 33% dan 38%. Skala avatar meningkat 38%. Titik berhenti automatik berada di sisi grafik. Semua PNG menggunakan fail asal.

## Ujian dan penerimaan

- `npm test` meluluskan 45 ujian, termasuk sempadan kamera, transformasi songsang dan titik pendekatan keenam-enam stesen.
- `npm run build` mengesahkan binaan statik dan integriti aset.
- `tools/academy-immersive-acceptance.mjs` menguji 640×360, 720×360, 780×360, 800×360 dan 800×400. Pemeriksaan menggunakan kedudukan grafik yang benar-benar dilukis pada kanvas. Pada kedua-dua saiz 800 px, ujian mengetik setiap stesen, menunggu avatar tiba dan mengaktifkan Interaksi.
- Ujian merangkumi gerakan kamera melalui joystick, putaran semasa skrin penuh, kawalan HUD dalam viewport, navigasi pantas, masuk dan keluar skrin penuh, serta pautan pulang ke Plaza.
- `tools/academy-acceptance.mjs` meluluskan regresi dewan pada telefon, landskap dan desktop, Ali & Abu, Knowledge Garden dan sembilan kombinasi portal/input.
- Suite regresi RPG, landskap dan perpustakaan turut lulus, termasuk 145 paparan halaman dan 150 situasi aktiviti pada lima lebar.
- Tiada telefon Android fizikal dikenal pasti dalam persekitaran pembangunan. Ujian Chromium menggunakan viewport dan ketumpatan piksel setara. Semakan takuk sebenar, bar navigasi Android dan keselesaan kawalan sentuhan memerlukan penerimaan pada telefon.

## Pratonton dan ulang ujian

Jalankan `npm run build`, kemudian `node tools/serve-test.mjs` dari akar repo. Pratonton tempatan menggunakan `http://127.0.0.1:4192/smartlibverse/library/discovery/`. Untuk Android, tetapkan `PREVIEW_HOST` kepada alamat Wi-Fi komputer dan `PORT` kepada port pratonton sebelum memulakan pelayan. Telefon perlu menggunakan rangkaian yang sama.

Tetapkan `BASE_URL` kepada URL pangkal pelayan yang berakhir dengan `/smartlibverse/`. Jalankan `node tools/academy-immersive-acceptance.mjs`, `node tools/academy-acceptance.mjs` dan `npm run test:browser`. Pada telefon, buka dewan, sentuh **Skrin penuh**, putar peranti dan cuba joystick, **Interaksi**, **Stesen**, **Keluar** dan **Plaza**.
