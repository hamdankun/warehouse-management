# Usulan Fitur WMS untuk Garuda Logistics

Dokumen ini menjelaskan lima fitur yang kami usulkan supaya kerja kargo di terminal bandara lebih rapi, cepat, dan akurat.

CargoFlash (nGen) tetap menjadi sistem utama untuk data AWB, jadwal penerbangan, tarif, dan pendapatan. WMS kami mengisi bagian yang belum terjangkau, yaitu mencatat apa yang benar-benar terjadi di gudang saat itu juga, lalu mengirimkannya kembali ke CargoFlash lewat API.

Garuda Logistics melayani pengiriman dari bandara ke bandara, bukan door-to-door seperti kurir. Karena itu, yang kami kelola adalah SMU/AWB, koli, ULD, dan penerbangan. Tenggat yang paling menentukan adalah cut-off, yaitu batas akhir kargo diterima sebelum pesawat berangkat.

---

## 1. Penerimaan kargo per koli lewat scan mobile

**Apa yang dilakukan**
Saat kargo tiba, petugas memindai setiap koli dengan perangkat mobile. Datanya langsung dicocokkan dengan AWB dari CargoFlash. Petugas mengisi jumlah koli, berat, dan dimensi yang sebenarnya, lalu menambahkan foto dan tanda tangan bila perlu.

Setiap jenis barang punya daftar periksa sendiri, misalnya untuk barang berbahaya, mudah rusak, hewan hidup, atau barang berharga. Kargo baru bisa diterima kalau dokumen wajibnya lengkap, seperti MSDS, Shipper's Declaration, atau CITES. Kalau tidak sesuai, sistem mengarahkan petugas ke penolakan dan pengembalian.

**Kenapa penting**
Penerimaan manual masih bergantung pada kertas dan input ulang, jadi lambat dan mudah salah ketik. Tanpa pencatatan per koli, sulit memastikan di mana sebuah koli hilang atau rusak. Dengan scan, kita tahu posisi terakhirnya dan siapa yang memegangnya.

**Kenapa harus ada**
- Fitur ini fondasi bagi empat fitur lainnya. Tanpa data koli yang akurat, fitur 2 sampai 5 tidak bisa berjalan dengan baik.
- Kekurangan koli ketahuan saat itu juga, selagi pengirim masih di tempat, bukan setelah kargo sampai di tujuan.
- Petugas tidak perlu menghafal semua aturan barang khusus karena checklist sudah memandu, sehingga kesalahan penerimaan bisa dicegah.

**Contoh**
AWB tertulis 10 koli, tetapi petugas baru memindai 9. Sistem langsung memberi tanda sebelum truk pengirim meninggalkan terminal.

---

## 2. Berat nyata dari lapangan: selisih berat

**Apa yang dilakukan**
WMS membandingkan berat di AWB dengan dua angka dari lapangan: berat hasil timbang dan berat volume (panjang × lebar × tinggi dibagi pembagi volume). Kalau berat yang dikenai biaya (chargeable weight) berbeda dari yang tertulis, sistem memberi peringatan kepada petugas dan supervisor. Selisihnya lalu dikirim ke modul pendapatan (CRA) di CargoFlash.

Perlu dicatat pembagian perannya: **CargoFlash tetap yang menetapkan harga dan menerbitkan faktur.** WMS hanya memasok angka timbang dan ukur yang nyata, supaya perhitungan CargoFlash memakai berat yang benar.

**Kenapa penting**
Tarif kargo udara dihitung dari yang lebih besar antara berat aktual dan berat volume. Kalau pengirim menulis berat lebih kecil dari kenyataan dan tidak ada yang mengukur ulang, selisihnya hilang begitu saja sebagai pendapatan.

**Soal waktu, ini yang paling menentukan.** Dari materi publik CargoFlash, harga AWB dan manifes tersedia dalam hitungan detik setelah AWB dieksekusi atau pesawat berangkat, lalu faktur dibuat otomatis. Berat yang masuk setelah itu bisa terlambat dipakai. Karena itu berat aktual harus terkirim **sebelum** batas tertentu, misalnya sebelum manifes dikunci. Batas ini belum kami ketahui dan perlu dipastikan.

**Kenapa harus ada**
- Dampaknya langsung ke uang, jadi nilainya paling mudah dibuktikan. WMS tidak lagi dilihat sebagai biaya, tetapi ikut menjaga ketepatan pendapatan.
- Selisih per kiriman mungkin kecil, tetapi dikalikan ribuan kiriman jumlahnya jadi besar.
- CargoFlash sudah memvalidasi data AWB. Fitur ini melengkapinya dengan hasil timbang dan ukur yang nyata dari lapangan.

**Contoh**
Pengirim menulis 100 kg, padahal hasil timbang dan ukur menunjukkan berat tertagih 130 kg. Selisih 30 kg dicatat dan diteruskan untuk ditagihkan.

---

## 3. Pemantau cut-off penerbangan dan lama simpan

**Apa yang dilakukan**
Papan pantau langsung untuk setiap penerbangan. Papan ini menunjukkan status kargo (sudah diterima, sudah dibangun ke ULD, siap muat), sisa waktu menuju cut-off, dan kiriman yang berisiko tertinggal. Papan yang sama juga menunjukkan sudah berapa lama kargo berada di gudang, dan memberi peringatan sebelum masa gratis simpan habis.

**Kenapa penting**
Pesawat berangkat sesuai jadwal. Kargo yang terlambat siap akan diturunkan (offload), pelanggan kecewa, dan bisa muncul denda. Supervisor sering baru tahu ada masalah setelah terlambat, karena harus keliling gudang atau menunggu telepon. Di sisi lain, kargo yang menumpuk lama memakan ruang, berisiko rusak, dan biaya simpannya harus dihitung.

**Kenapa harus ada**
- Dari penelusuran kami, fitur pemantauan cut-off kargo belum terdokumentasi di halaman publik CargoFlash. Yang ada baru pelacakan jadwal penerbangan dan slot truk.
- Supervisor bisa mengambil keputusan lebih awal, misalnya memindahkan petugas ke kiriman yang paling mendesak.
- Kiriman tertinggal dan keluhan pelanggan berkurang.

**Contoh**
Dua jam sebelum berangkat, papan menunjukkan masih ada 3 AWB yang belum selesai dibangun. Supervisor langsung menambah petugas.

---

## 4. Kontrol pengeluaran dan serah terima kargo

**Apa yang dilakukan**
Saat penerima atau agen datang mengambil kargo, petugas memeriksa identitas dan dokumennya, misalnya delivery order dan izin kepabeanan. Sistem mencatat siapa mengambil apa dan kapan, lengkap dengan tanda tangan atau foto. Lama simpan dan perkiraan biaya simpan dihitung saat kargo dikeluarkan.

Perlu dipastikan siapa yang menagih biaya simpan. Kalau penagihannya tetap lewat CargoFlash, WMS cukup mengirim data lama simpan dan tidak menerbitkan tagihan sendiri. Angka biaya di WMS saat ini hanya perkiraan dengan tarif contoh.

**Kenapa penting**
Pengeluaran adalah saat kargo secara fisik lepas dari tanggung jawab Garuda. Kalau salah serah, risikonya besar, mulai dari kerugian sampai kasus hukum. Tanpa catatan, sengketa hanya berujung adu keterangan.

**Kenapa harus ada**
- Kargo tidak diambil oleh orang yang salah, dan tidak keluar sebelum dokumennya lengkap.
- Setiap kargo yang keluar meninggalkan jejak audit yang jelas.
- Lama simpan tercatat otomatis saat serah terima, jadi biaya simpan tidak terlewat ditagih.

**Contoh**
Seorang agen datang tanpa izin kepabeanan. Sistem menahan pengeluaran sampai dokumennya diunggah.

---

## 5. Pengelolaan kejadian tidak normal dan kerusakan

**Apa yang dilakukan**
Setiap kejadian di luar kebiasaan, seperti kerusakan, koli kurang, kemasan basah, atau segel rusak, dicatat petugas bersama foto dan penyebabnya. Begitu dicatat, sistem mulai menghitung waktu penyelesaian (SLA), mengeskalasi otomatis kalau penanganannya tertunda, dan menyusun berkas klaim.

**Kenapa penting**
Kejadian seperti ini pasti terjadi dalam penanganan kargo. Masalahnya, laporan sering terlambat dan tanpa bukti, padahal klaim butuh bukti kapan dan di mana kerusakan terjadi: sebelum atau sesudah kargo diterima.

**Kenapa harus ada**
- Foto dan waktu pencatatan melindungi Garuda dari klaim yang bukan tanggung jawabnya.
- Proses klaim lebih cepat karena berkasnya sudah siap.
- Data kejadian bisa dianalisis untuk menemukan masalah yang berulang, misalnya di rute atau area gudang tertentu.
- CargoFlash sudah punya pengelolaan keluhan dan klaim di portal pelanggan. Fitur ini melengkapinya dengan bukti fisik dari lantai gudang.

**Contoh**
Sebuah dus sudah penyok saat diterima. Petugas memotretnya saat itu juga, jadi Garuda tidak disalahkan kalau pengirim mengklaim kerusakan di kemudian hari.

---

## Ringkasan

| # | Fitur | Intinya |
|---|---|---|
| 1 | Penerimaan per koli | Isi gudang diketahui dengan pasti |
| 2 | Penjaga selisih berat | Setiap kilogram tertagih |
| 3 | Pemantau cut-off | Kargo tidak tertinggal pesawat |
| 4 | Kontrol serah terima | Kargo tidak jatuh ke orang yang salah |
| 5 | Kejadian dan kerusakan | Klaim punya bukti |

## Alur data dengan CargoFlash

```
Tarik data AWB + penerbangan dari CargoFlash (API)
        ↓
1. Scan penerimaan per koli  → data nyata dari lapangan
        ↓
2. Cek selisih berat         → berat tertagih yang benar
3. Pantau cut-off            → kargo tepat waktu
5. Catat kejadian            → masalah terdokumentasi
        ↓
4. Kontrol serah terima      → kargo keluar dengan aman
        ↓
Kirim data aktual kembali ke CargoFlash
```

## Pengembangan berikutnya

- Laporan pola deklarasi berat per agen: agen mana yang berulang kali menulis berat lebih rendah dari hasil timbang. Memakai data selisih berat yang sudah ada di Fitur 2, jadi supervisor bisa menindaklanjuti agen tertentu.
- Pembangunan dan pembongkaran ULD: menyusun muatan, mengecek berat, dan memindai koli ke ULD.
- Kargo khusus: barang berbahaya, rantai dingin (Cool Room dan Cold Room), barang berharga (Strong Room), dan hewan hidup, lengkap dengan pengecekan zona dan log suhu.
- Penanganan transit antarpenerbangan.
- Notifikasi status ke agen dan forwarder.

## Catatan dan hal yang perlu dipastikan

Daftar pertanyaan lengkapnya ada di [PERTANYAAN-CARGOFLASH.md](PERTANYAAN-CARGOFLASH.md). Semua perbandingan di dokumen ini adalah **dugaan** dari bahan publik, bukan fakta yang sudah dikonfirmasi.

- Sumber yang kami baca (halaman produk nGen CRA, artikel PASS 2021, dan video pengenalan) hanya membahas modul pendapatan. CargoFlash punya produk terpisah bernama nGen WMS (GHA), tetapi belum ada penjelasan isinya. Karena itu seberapa jauh CargoFlash sudah mencakup Fitur 1, 3, dan 4 belum bisa kami nilai, dan ini pertanyaan paling penting yang harus dijawab.
- CRA CargoFlash sudah punya "Integrated AWB Audit" (validasi data AWB). Fitur 2 kami tidak menggantikannya. Kami hanya memberi berat dan ukuran hasil pengukuran fisik, yang tidak bisa didapat dari dokumen.
- Perbandingan dengan CargoFlash di atas kami susun dari halaman publik mereka. Seberapa dalam fitur sebenarnya di nGen WMS dan aplikasi nGen Connect masih perlu dikonfirmasi lewat demo atau pihak Garuda.
- Beberapa aturan internal Garuda belum kami ketahui: waktu cut-off, masa gratis simpan dan tarif simpan, prosedur klaim, dan cara pengeluaran kargo saat ini.
- Spesifikasi API CargoFlash (dokumentasi, sandbox, endpoint baca dan tulis, webhook, dan aturan penulisan berat ke CRA) perlu kami minta lewat manajer.
- Aturan lokal seperti kepabeanan, pemeriksaan keamanan, dan Regulated Agent perlu diverifikasi.
