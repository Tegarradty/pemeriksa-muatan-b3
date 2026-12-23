# Daftar risiko dan pencegahannya

## Salah menilai barang
| Yang bisa terjadi | Pencegahan |
|---|---|
| Barang tidak ada di kamus lalu dianggap bebas | Diberi status "belum dikenal" dan tetap wajib ditanya |
| Salah ketik, disamarkan (`b3nsin`), atau ditempel (`korekapi`) | Dicocokkan dengan toleransi satu huruf dan penggantian angka |
| Salah ketik barang biasa (`brocoli`) merepotkan petugas | Dibaca sebagai kata terdekat dan ditampilkan, asalkan tidak mirip istilah B3 |
| B3 disembunyikan di baris barang biasa | Semua kata di baris diperiksa, tidak berhenti di kata pertama |
| Manifes ditulis dalam bahasa Inggris, termasuk bentuk jamak | Kamus memuat dua bahasa. Istilah yang belum ada tetap diminta dicek |
| Pengirim menulis "bukan B3" | Tulisan itu tidak membebaskan barang, dan petugas diminta mengecek SDS |
| "Bakso mercon" dianggap petasan | Ada daftar frasa pengecualian, hanya untuk kata di dalam frasa itu |
| Nomor UN salah atau tidak cocok dengan nama barang | Ditandai sebagai ketidakcocokan |
| Dua barang biasa saja sendiri-sendiri, tetapi berbahaya bersama | Peringatan gabungan, misalnya kaporit dan asam |

## Salah pakai oleh petugas
| Yang bisa terjadi | Pencegahan |
|---|---|
| Hasil dianggap jaminan aman | Kata "aman" tidak pernah menjadi putusan, dan ini dijaga oleh tes |
| B3 ditandai "bukan" tanpa alasan | Alasan wajib ditulis |
| Daftar diubah setelah diperiksa, lalu laporan lama dicetak | Laporan ditolak sampai diperiksa ulang |
| Jawaban hilang karena halaman tertutup | Browser meminta konfirmasi |
| Beberapa barang ditulis dalam satu baris, jadi hanya bisa dijawab sekali | Dipisah otomatis menjadi satu kartu per barang |
| Terlalu banyak tanda sehingga diabaikan | Baris kembar digabung dan kata biasa diperluas |

## Berkas dan perangkat
| Yang bisa terjadi | Pencegahan |
|---|---|
| Halaman scan tidak terbaca | Nomor halamannya disebut dan ditulis BELUM diperiksa |
| Kolom yang salah terbaca | Nama kolom yang diperiksa dan tidak diperiksa ditampilkan |
| Berkas rusak, bersandi, terlalu besar, atau salah jenis | Pesan khusus dan jalan keluarnya |
| Daftar lebih dari 3.000 baris | Ditolak, bukan dipotong diam-diam |
| Sinyal pelabuhan jelek | Tetap berjalan tanpa internet |
| Setengah file lama, setengah baru setelah pembaruan | Semua file diganti bersamaan setelah pengguna menekan Perbarui |
| Mode offline menimpa proyek lain di `localhost` | Mode offline hanya aktif di versi online |
| Data muatan bocor | Tidak ada server, dan browser dilarang mengirim ke situs lain |

## Hasil ukur
Semua soal dibuat sendiri, jadi angka ini bukan bukti ketelitian di lapangan. Ukur ulang dengan `npm run ukur`.

| Soal | Wajib ditandai | Langsung ditandai | Belum dikenal (tetap dicek) | Tanpa tanda | Barang biasa disebut B3 | Barang biasa belum dikenal |
|---|---|---|---|---|---|---|
| 1, ditulis sebelum kamus | 103 | 102 | 1 | 0 | 0 dari 70 | 0 |
| 2, percobaan pertama | 107 | 67 | 38 | 2 | 0 dari 50 | 34 |
| 3, percobaan pertama setelah perbaikan | 60 | 38 | 19 | 3 | 0 dari 30 | 9 |
| 4, bahasa Inggris, percobaan pertama | 65 | 56 | 9 | 0 | 0 dari 30 | 25 |
| 5, bahasa Inggris setelah perbaikan | 55 | 33 | 22 | 0 | 0 dari 30 | 16 |

Lima barang tanpa tanda pada percobaan pertama: alat pancing, kasur bekas, biji plastik, pasir besi, dan pakan ternak curah. Tiga yang pertama sekarang ikut ditanyakan. Dua lainnya dinilai bukan B3.

## Yang belum teratasi
- Kamus belum diperiksa ahli B3.
- Belum diuji dengan manifes asli atau petugas pelabuhan.
- Foto dan hasil scan belum bisa dibaca.
- Salah ketik B3 yang kebetulan menjadi nama barang biasa, misalnya "arang" menjadi "karang", tidak ketahuan.
- Barang yang sengaja tidak ditulis tidak bisa dideteksi.
