# Pemeriksa Muatan B3

Menandai barang di daftar muatan truk yang mungkin termasuk barang berbahaya (B3), lalu memberi pertanyaan untuk petugas sebelum truk naik kapal.

Proyek portofolio independen, tidak berafiliasi dengan perusahaan atau instansi mana pun. Contohnya data simulasi. Kamusnya belum diperiksa ahli B3.

**Demo:** https://tegarradty.github.io/pemeriksa-muatan-b3/

## Kenapa dibuat
Barang berbahaya sering tidak dilaporkan pengirim, atau hanya ditulis "barang campuran". Aplikasi ini membantu petugas tahu apa yang harus ditanyakan.

## Prinsip
- **Tidak pernah menyatakan "aman".** Barang yang tidak dikenali tetap diminta dicek.
- **Tidak dikirim ke mana pun.** Daftar muatan diproses di browser, dan tetap berjalan tanpa internet setelah dibuka sekali.
- **Tidak ada yang dilewati diam-diam.** Kolom, baris, atau halaman yang tidak terbaca selalu diberitahukan.

Daftar masalah yang diperkirakan dan cara mencegahnya ada di [RISIKO.md](RISIKO.md).

## Menjalankan
Butuh Node.js 22.9 atau lebih baru.

```
npm install
npm test
npm start
```

Buka http://localhost:3000. Setelah mengubah kode atau kamus, jalankan `npm run bangun` sebelum commit supaya demo ikut berubah.

## Menambah barang ke kamus
Tambah istilah di `src/kamus.js`, lalu jalankan `npm test`. Tes akan menolak istilah ganda, kelas yang salah, dan nomor UN yang tidak cocok.

## Batasan
- Belum bisa membaca foto dan hasil scan.
- Kelas yang ditampilkan adalah perkiraan. Nomor UN dicocokkan dengan 49 CFR 172.101 (Amerika Serikat), yang bisa berbeda dari IMDG Code.
- Peringatan gabungan hanya memuat pasangan yang paling dikenal, bukan tabel segregasi lengkap.
- Aplikasi hanya membaca tulisan. Barang yang sengaja tidak ditulis tidak akan ketahuan.

## Sumber
- [PM 103 Tahun 2017](https://peraturan.go.id/files/bn1411-2017.pdf): kewajiban lapor dan larangan bersama penumpang
- [49 CFR 172.101](https://www.ecfr.gov/current/title-49/section-172.101): kelas dan nomor UN
