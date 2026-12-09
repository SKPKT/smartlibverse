# SMARTLIB Academy V1.0.2 · Semakan penerimaan

**Branch** `feature/smartlib-academy-v1.0.2`

**Asas** `d12217b7543f829b42a47917e10e7e0eb0f4b25d`, selepas PR V1.0.1 #16.

## Peta dan kandungan

| Kedudukan | ID sedia ada | Portal | Destinasi |
|---|---|---|---|
| Kiri | portal1 | Portal Cerita · READ | Virtual Library, Storytelling |
| Tengah | portal2 | Portal Penemuan · EXPLORE | SMARTLIB Academy, Secret Zone |
| Kanan | portal3 | Portal Cabaran · APPLY | Eduverse, Trophy |

Laluan V1.0.1 `library/discovery/` kini membuka dewan. Dari pintu masuk, stesen kiri mengikut urutan dekat ke jauh ialah Misi Pengembara Huruf, Dunia Nombor dan Sains. Di kanan ialah Knowledge Garden, Bumi Kita dan English Quest. Misi Pengembara Huruf membuka keenam-enam bab Ali & Abu. Knowledge Garden menggunakan dunia, misi dan ganjaran asal. Empat lagi stesen memaparkan “Akan datang”.

## Bukti ujian

| Pemeriksaan | Keputusan |
|---|---|
| Checksum | Sepuluh PNG sepadan dengan SHA-256 dalam manifest pembekal. Rujukan WebP English Quest disimpan di luar binaan. |
| Unit dan binaan | 44 ujian lulus. Binaan statik, semakan sintaks, semakan rahsia dan semakan aset pembaca lulus. |
| Portal | Ketiga-tiga portal dicapai dengan papan kekunci, joystick sentuh Chromium dan ketikan pada grafik. Kesemua sembilan kombinasi membuka pasangan destinasi yang dijangka. |
| Dewan | 360×800, 800×360 dan 1280×720. Nisbah seni, lebar dokumen, enam pilihan stesen, jalan ke Sains, label, dialog, masuk/keluar skrin penuh dan pautan kembali diuji. |
| Pergerakan | Enjin RPG asal mengira perlanggaran dan laluan. Ujian geometri memeriksa hentian yang boleh dicapai untuk enam stesen, unjuran songsang dan ruang antara sprite. |
| Modul aktif | Dari dewan, buka Ali & Abu, tukar ke bab 3, kembali, sambung bab 3 dan kembali ke Plaza. Buka Knowledge Garden dan uji kedua-dua laluan keluar melalui peta. Laluan keluar ketika skrin penuh turut diuji di Ali & Abu dan Knowledge Garden pada 800×360. Simpanan RPG sampel diperiksa. |
| Regresi RPG | Suite Chromium sedia ada lulus pada 1366×768, 820×980 dan 390×844, termasuk laluan asal pembaca, kuiz, avatar, LIBRA dan keserasian simpanan. Suite landskap telefon turut lulus. |
| Rak Buku Digital | Tujuh pembaca dan Tamat Baca lulus dengan storan biasa dan storan disekat. Enam bab Ali & Abu lulus suite V1.0.1. Suite katalog lima buku memeriksa 145 paparan halaman dan 150 situasi aktiviti merentasi lima lebar tanpa ralat aset atau JavaScript pada larian lengkap. |
| SMARTLIB | Semakan baca sahaja pada laman SMARTLIB mengembalikan HTTP 200, teks Log Masuk dan dua medan kata laluan. Log masuk menggunakan akaun sebenar tidak diuji. Semua perubahan Git terhad kepada SMARTLIBverse. |

Larian katalog pertama terganggu ketika direktori binaan sedang disalin semula. Ujian ulangan terhadap binaan yang stabil selesai pada semua lima lebar. Untuk mengulang, selesaikan binaan sebelum memulakan pelayan ujian.

## Tangkapan skrin

[Plaza](academy-preview/plaza.jpg) · [Telefon](academy-preview/hall-360.jpg) · [Telefon melintang](academy-preview/hall-800.jpg) · [Desktop](academy-preview/hall-1280.jpg)

## Ulang ujian dan pratonton Android

Gunakan Node.js 22 atau lebih baharu, dengan Playwright Chromium dipasang.

```sh
npm test
npm run build
npm run test:browser
```

Jalankan `node tools/serve-test.mjs` dari akar repo. Dalam terminal kedua, tetapkan `BASE_URL` kepada `http://127.0.0.1:4192/smartlibverse/` dan jalankan `node tools/academy-acceptance.mjs` dan `node tools/integration-v101-acceptance.mjs`. Untuk telefon, tetapkan `PREVIEW_HOST` kepada alamat Wi-Fi komputer dan `PORT` kepada port pratonton sebelum memulakan pelayan. Buka laluan yang sama pada Android dalam rangkaian tersebut.

## Semakan pengguna dan rollback

Semakan visual dibuat pada tangkapan Chromium. Aset English Quest mengekalkan globe dan simbol komunikasi pada sumber yang diberikan. Bentuk tangan ABC tersedia pada grafik Misi Pengembara Huruf. Pengesahan pedagogi BIM, butiran simbol UK pada saiz permainan dan penerimaan pada Android fizikal masih menunggu semakan guru. WebP asal disertakan untuk perbandingan. Akaun sekolah dan pangkalan data tidak diperlukan untuk pratonton.

Sebelum penggabungan, penutupan PR mengekalkan keadaan production. Jika keluaran diluluskan kemudian, revert commit penggabungan melalui PR dan jalankan pipeline sedia ada. Tiada migrasi data. Kunci kemajuan RPG dan buku sedia ada dikekalkan. Pilihan bab untuk kembali ke Ali & Abu disimpan dalam sessionStorage tab.
