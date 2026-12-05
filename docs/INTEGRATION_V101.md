# Pratonton integrasi SMARTLIBverse V1.0.1

Branch tempatan ialah `integration/bookshelf-discovery-v1.0.1`. Asasnya ialah `1a3fc6802e12fb0924b4691be06ae6c511609087` pada `main`. Gunakan pratonton ini untuk keputusan penerimaan sebelum sebarang penerbitan.

## Cuba dalam pelayar

1. Di Plaza, pilih Navigasi Bantuan → Portal Penemuan → Bahan Pembelajaran → Misi Pengembara Huruf → Ali & Abu. Enam halaman menggunakan 25 aset asal dalam modul kendiri. Taman Ilmu dan Zon Rahsia masih berada dalam dialog portal.
2. Di Perpustakaan Maya, pergi ke Sains & Alam dan tekan Interaksi. Rak memaparkan Roket, KOMPOS dan lima buku dalam katalog sedia ada. Pengembaraan Si Kancil kini boleh dibaca daripada stesen Cerita Bergambar, dalam pilihan Cerita & Dongeng. Sumber asal menyediakan ikon cerita tetapi tiada imej kulit khusus untuk Kancil.
3. Buka mana-mana buku dan tekan **Tamat Baca** sebelum melawat semua halaman untuk melihat bakinya. Gunakan pautan kembali ke rak pada bila-bila masa.
4. Lawati semua halaman dan tekan **Tamat Baca**. Semak pengesahan di rak serta bilangan halaman pada kad, kemudian muat semula. Aktiviti adalah pilihan. Jika storan disekat, pembaca menerangkan bahawa bacaan selesai dalam sesi dan menawarkan pautan kembali.
5. Pada peranti Android sebenar, semak tindakan tamat bagi buku yang sebelum ini gagal dan maklumkan nama buku serta versi pelayar jika masalah berulang.

## Laluan dan fail

| Bahagian | Fail atau laluan utama |
|---|---|
| Rak dan carian | `library/flipbooks/index.html`, `css/bookshelf.css` dan `js/catalog.mjs` di bawahnya |
| Tamat Baca | `library/flipbooks/js/finish.js`, `reader.html`, `js/reader.mjs`, fail HTML dan pengendali sedia ada di `books/kompos/` dan `books/roket-keajaiban/` |
| Navigasi stesen | `js/main.mjs`, `data/content.mjs` |
| Portal Penemuan | Pautan di dialog Portal Penemuan dalam `index.html`, konfigurasi serta kad bahan di `library/discovery/` |
| Permainan | `books/ali-abu-misi-mencari-merah/`, aturan Git untuk memelihara bait fail |
| Ujian | `tests/`, `tools/browser-acceptance.mjs`, `tools/library-acceptance.mjs`, `tools/roket-browser-acceptance.mjs`, `tools/integration-v101-acceptance.mjs` |

Konfigurasi hab mengandungi **Misi Pengembara Huruf**, **Dunia Nombor**, **Sains**, **English Quest** dan **Bumi Kita** mengikut urutan tersebut. Hanya kategori yang mempunyai bahan dipaparkan. Ali & Abu berada di kategori pertama. Katalog sains menggunakan dua penyesuai paparan untuk pembaca asal dan lima rekod pembaca bersama. Enjin, teks dan latihan kekal dalam pembaca masing-masing.

Sebelum integrasi, Roket mencatat tamat dan kekal pada halaman pembaca. Pembaca bersama dan KOMPOS memaparkan kemajuan tetapi tiada tindakan tamat yang seragam. Buku yang asalnya gagal pada telefon pengguna belum dikenal pasti.

Perubahan KOMPOS dihadkan kepada butang, status, pautan kembali, dan sambungan tindakan tamat kepada himpunan halaman sedia ada. Fail data, ilustrasi serta soalan KOMPOS masih dilindungi oleh semakan hash. Roket mengekalkan kunci asalnya dan memahami tanda tamat terdahulu. Medan tambahan `visited` menyimpan bacaan separa. Kemajuan disimpan dalam pelayar sahaja. Pakej permainan asal mempunyai satu iframe dalaman sendiri. Pautan hab membuka modul dalam halaman tersendiri.

## Ulang bina dan uji

Dari akar worktree jalankan `npm ci`, `npm test`, `npm run build` dan `npm run test:browser` dengan Node 22+ serta Chromium Playwright. Jika Chromium belum tersedia, gunakan `npx playwright install chromium`.

Untuk pratonton secara tempatan dalam PowerShell:

```powershell
$env:PORT = '4287'
node tools/serve-test.mjs
```

Biarkan pelayan berjalan. Dalam terminal kedua, jalankan `node tools/integration-v101-acceptance.mjs`. Alamat lalai untuk ujian ini ialah `http://127.0.0.1:4287/smartlibverse/`. Pemboleh ubah `BASE_URL` boleh menunjuk kepada pratonton HTTP tempatan yang lain. Tangkapan skrin dihasilkan dalam `test-results/integration-v101/`. Pelayan mendengar pada komputer setempat.

## Bukti QA tempatan · 4 Disember 2026

| Semakan | Keputusan |
|---|---|
| Binaan | `npm run build` dan imbasan rahsia pada artifak awam lulus. |
| Ujian unit | 42/42 lulus. |
| Rak digital | Tujuh pautan unik dan tujuh kulit yang boleh dinyahkod. Grid 2/2/4/4/6 lajur pada 360×800, 390×844, 850×380, 768×1024 dan 1440×900. Semua kulit menggunakan `contain`. Carian, penapis, kemajuan Roket separa selepas muat semula dan kembali ke rak bertapis diuji. |
| Tamat Baca | Roket, KOMPOS, RIBUT, TSUNAMI, GEMPA BUMI, BANJIR dan PERSENYAWAAN diuji satu demi satu. Laluan biasa meliputi kemasukan terus pada tab baharu, baki halaman, skrin penuh, tamat, muat semula dan tamat berulang. Laluan storan disekat bagi setiap buku menunjukkan status sesi dan pautan kembali. KOMPOS turut diuji dengan melangkau aktiviti. |
| Regresi pembaca | 145 paparan halaman dan 150 situasi aktiviti bagi lima buku pembaca bersama merentasi lima lebar. Tiada ralat JavaScript atau aset diperlukan yang gagal. Urbanist dalam talian dimuatkan pada kelima-lima lebar. |
| Permainan dunia asal | Suite Chromium bagi Plaza, enam zon, navigasi, kemajuan permainan dan pembaca asal lulus pada 1366×768, 820×980 dan 390×844. KOMPOS turut diuji pada lebar 360. |
| Portal Penemuan | Navigasi Bantuan → Portal Penemuan → Bahan Pembelajaran membuka hab. Lima kategori dikonfigurasi, satu dipaparkan. Pautan hab, buka permainan, kembali dalam pelayar dan pautan Plaza diuji. |
| Ali & Abu | Semua enam bab dimuatkan melalui navigasi asal. Pergerakan ke objek, koordinat kamera, sempadan perlanggaran, panduan, surihan A/a dengan peristiwa penuding, demonstrasi dan langkau bagi huruf lain, lima soalan A–E, lima padanan BIM, konfeti dan penamat diuji. Butang audio menjadualkan sumber Web Audio dan butang skrin penuh masuk/keluar dalam Chromium. |
| Mod permainan mudah alih | Kesemua 21 semakan suite landskap lulus. Laporan perincian di `test-results/mobile-landscape/results.json`. |
| Had | Pengujian melibatkan pelayar Chromium sebenar dengan viewport simulasi. Kualiti bunyi pada pembesar suara, ketepatan linguistik BIM dan penerimaan pada telefon fizikal belum disahkan oleh pengguna. |

Bukti setempat selepas ujian: `test-results/acceptance.json`, `test-results/library/results.json`, tangkapan skrin rak dan Portal Penemuan di `test-results/integration-v101/`. Ujian menggunakan profil pelayar sementara. Tiada rekod murid digunakan.

## Integriti dan undur

SHA-256 ZIP dalaman ialah `6905336387946a70aa2155788f684436db4e648f3f88f04e4ace24c3357932b4`. Kesemua 32 fail modul dibandingkan bait demi bait dengan ZIP, termasuk salinan dalam binaan. Tiada data sekolah atau akses backend diperlukan.

Untuk menutup pratonton, hentikan proses pelayan tempatan. Kerja ini berada dalam branch berasingan. Untuk menarik balik keseluruhan integrasi selepas ia diterapkan pada branch lain pada masa hadapan, gunakan `git revert` pada commit integrasi dari terkini ke terawal. Urutan commit pelaksanaan ialah `5aebe34` (rak), `35745fb` (tamat), `adc9e6e` (hab), `1df8f19` (permainan), `26987bd` (pembaikan selepas ujian) dan `53832b0` (regresi). Revert commit dokumentasi yang menyusul jika berkenaan. Jika diterapkan sebagai satu merge commit, gunakan `git revert -m 1 <sha-merge>`. Kaedah ini mengekalkan sejarah Git dan simpanan dalam pelayar.
