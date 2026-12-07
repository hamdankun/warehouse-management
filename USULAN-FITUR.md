# Usulan Fitur WMS untuk Garuda Logistics

Dokumen ini berisi lima fitur yang kami usulkan agar operasional kargo Garuda di terminal bandara makin rapi, cepat, dan akurat. CargoFlash (nGen) tetap menjadi sistem utama untuk AWB, jadwal penerbangan, tarif, dan pendapatan. WMS kami berperan sebagai lapisan eksekusi di lapangan: mencatat apa yang benar-benar terjadi di gudang secara langsung, lalu mengirimkannya kembali ke CargoFlash lewat API.

Garuda Logistics melayani pengiriman **dari bandara ke bandara** (bukan door-to-door seperti kurir). Jadi satuan kerjanya adalah SMU/AWB, koli, ULD, dan penerbangan, dan tenggat waktunya adalah **batas waktu penerimaan kargo (cut-off) sebelum pesawat berangkat**.

---

## 1. Penerimaan Kargo per Koli lewat Scan Mobile

**Apa**
Saat kargo tiba di terminal, petugas memindai (scan) setiap koli dengan perangkat mobile. Data langsung dicocokkan dengan data AWB dari CargoFlash. Petugas mencatat jumlah koli, berat, dan dimensi sebenarnya, lalu mengambil foto dan tanda tangan bila perlu. Alur penerimaan mengikuti daftar periksa (checklist) sesuai jenis barang, misalnya barang berbahaya, mudah rusak, hewan hidup, atau barang berharga. Kargo baru bisa diterima kalau dokumen wajibnya lengkap, seperti MSDS, Shipper's Declaration, atau CITES. Kalau tidak sesuai, sistem mengarahkan ke status tolak dan kembalikan.

**Mengapa**
- Penerimaan manual masih bergantung pada kertas dan input ulang, jadi lambat dan rawan salah ketik.
- Tanpa pencatatan per koli, sulit memastikan di mana tepatnya sebuah koli hilang atau rusak. Dengan scan, kita tahu posisi terakhir dan siapa yang memegangnya.

**Alasan fitur ini perlu ada**
- Ini fondasi bagi fitur lain. Fitur 2 sampai 5 butuh data koli yang akurat, jadi tanpa fitur ini semuanya tidak bisa berjalan baik.
- Kekurangan atau selisih jumlah koli ketahuan saat itu juga, selagi pengirim masih ada di tempat. Tidak menunggu sampai kargo tiba di tujuan.
- Checklist per jenis barang membuat petugas tidak perlu mengingat semua aturan, dan kesalahan penerimaan barang khusus bisa dicegah.

**Contoh**
AWB tertulis 10 koli, petugas hanya memindai 9. Sistem langsung memberi tanda sebelum truk pengirim pergi.

---

## 2. Penjaga Kebocoran Pendapatan (Selisih Berat)

**Apa**
WMS membandingkan berat yang tertulis di AWB dengan berat aktual hasil timbang dan berat volume (panjang × lebar × tinggi dibagi pembagi volume). Kalau berat yang dikenai biaya (chargeable weight) berbeda, sistem memberi peringatan sebelum penagihan. Selisihnya dikirim ke modul pendapatan (CRA) di CargoFlash.

**Mengapa**
- Tarif kargo udara dihitung dari berat terbesar antara berat aktual dan berat volume.
- Kalau pengirim menulis berat lebih kecil dari kenyataan dan tidak ada yang mengukur ulang, selisihnya hilang begitu saja sebagai pendapatan.

**Alasan fitur ini perlu ada**
- Fitur ini langsung berdampak ke uang, jadi paling mudah dibuktikan nilainya. WMS tidak lagi sekadar biaya, tetapi ikut menjaga pendapatan.
- Selisih kecil per kiriman, kalau dikalikan ribuan kiriman, jumlahnya besar.
- CargoFlash sudah punya validasi data AWB, dan fitur ini melengkapinya dengan data timbangan dan ukuran nyata dari lapangan.

**Contoh**
Pengirim menulis 100 kg, hasil timbang dan ukur menunjukkan berat tertagih 130 kg. Selisih 30 kg dicatat dan diteruskan untuk ditagihkan.

---

## 3. Pemantau Cut-off Penerbangan dan Lama Simpan

**Apa**
Papan pantau langsung (live) per penerbangan yang menunjukkan status kargo (sudah diterima, sudah dibangun ke ULD, siap muat), sisa waktu menuju cut-off, dan kiriman yang berisiko tertinggal. Papan ini juga menunjukkan berapa lama kargo sudah berada di gudang dan memberi peringatan sebelum masa gratis simpan habis.

**Mengapa**
- Pesawat berangkat sesuai jadwal. Kargo yang terlambat siap akan diturunkan (offload), pelanggan kecewa, dan bisa ada denda.
- Supervisor sering baru tahu ada masalah setelah terlambat, karena harus keliling gudang atau ditelepon.
- Kargo yang menumpuk lama memakan ruang, berisiko rusak, dan biaya simpannya harus dihitung.

**Alasan fitur ini perlu ada**
- Dari hasil penelusuran kami, belum ada fitur pemantauan cut-off kargo yang terdokumentasi di halaman publik CargoFlash. Yang ada baru pelacakan jadwal penerbangan dan slot truk.
- Supervisor bisa mengambil keputusan lebih awal, misalnya memindahkan petugas ke kiriman yang paling mendesak.
- Mengurangi kiriman tertinggal dan keluhan pelanggan.

**Contoh**
Dua jam sebelum berangkat, papan menunjukkan 3 AWB belum selesai dibangun. Supervisor langsung menambah petugas.

---

## 4. Kontrol Pengeluaran dan Serah Terima Kargo

**Apa**
Saat penerima atau agen mengambil kargo, petugas memeriksa identitas dan dokumen (misalnya delivery order dan dokumen izin kepabeanan). Sistem mencatat siapa mengambil apa dan kapan, lengkap dengan tanda tangan atau foto. Biaya simpan dihitung pada saat pengeluaran.

**Mengapa**
- Pengeluaran adalah saat kargo secara fisik keluar dari tanggung jawab Garuda. Kalau salah serah, risikonya besar, mulai dari kerugian sampai kasus hukum.
- Tanpa catatan, sengketa hanya jadi adu keterangan.

**Alasan fitur ini perlu ada**
- Mencegah kargo diambil orang yang salah, atau diambil sebelum dokumennya lengkap.
- Memberi jejak audit yang jelas untuk setiap kargo yang keluar.
- Biaya simpan tidak terlewat ditagih karena dihitung otomatis saat serah terima.

**Contoh**
Agen datang tanpa dokumen izin kepabeanan. Sistem menahan pengeluaran sampai dokumen diunggah.

---

## 5. Pengelolaan Kejadian Tidak Normal dan Kerusakan

**Apa**
Setiap kejadian di luar normal, seperti kerusakan, kekurangan koli, kemasan basah, atau segel rusak, dicatat petugas lengkap dengan foto dan penyebabnya. Pencatatan memicu penghitung waktu penyelesaian (SLA), eskalasi otomatis kalau tertunda, dan berkas klaim yang tersusun otomatis.

**Mengapa**
- Kejadian seperti ini pasti terjadi dalam penanganan kargo. Masalahnya, sering dilaporkan terlambat dan tanpa bukti.
- Klaim butuh bukti kapan dan di mana kerusakan terjadi, sebelum atau sesudah kargo diterima.

**Alasan fitur ini perlu ada**
- Foto dan waktu pencatatan melindungi Garuda dari klaim yang bukan tanggung jawabnya.
- Proses klaim jadi lebih cepat karena berkas sudah siap.
- Data kejadian bisa dianalisis untuk menemukan masalah yang berulang, misalnya di rute atau area gudang tertentu.
- CargoFlash punya pengelolaan keluhan dan klaim di sisi portal pelanggan. Fitur ini melengkapinya dengan bukti fisik dari lantai gudang.

**Contoh**
Sebuah dus penyok saat diterima. Petugas memotretnya saat penerimaan, sehingga Garuda tidak disalahkan ketika pengirim mengklaim kerusakan di kemudian hari.

---

## Ringkasan Satu Kalimat

| # | Fitur | Intinya |
|---|---|---|
| 1 | Penerimaan per koli | Tahu persis isi gudang |
| 2 | Penjaga selisih berat | Setiap kilogram tertagih |
| 3 | Pemantau cut-off | Kargo tidak tertinggal pesawat |
| 4 | Kontrol serah terima | Kargo tidak jatuh ke orang yang salah |
| 5 | Kejadian dan kerusakan | Klaim punya bukti |

## Alur Data dengan CargoFlash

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

## Pengembangan Berikutnya

- Pembangunan dan pembongkaran ULD (susun muatan, cek berat, scan koli ke ULD).
- Pengelolaan kargo khusus: barang berbahaya, rantai dingin (Cool Room dan Cold Room), barang berharga (Strong Room), dan hewan hidup, lengkap dengan pengecekan zona dan log suhu.
- Penanganan transit antarpenerbangan.
- Notifikasi status ke agen dan forwarder.

## Catatan dan Hal yang Perlu Dipastikan

- Perbandingan dengan CargoFlash di atas didasarkan pada halaman publik mereka. Kedalaman fitur sebenarnya di nGen WMS dan aplikasi nGen Connect perlu dikonfirmasi lewat demo atau pihak Garuda.
- Aturan internal Garuda yang belum kami ketahui: waktu cut-off, masa gratis simpan dan tarif simpan, prosedur klaim, serta proses pengeluaran kargo saat ini.
- Spesifikasi API CargoFlash (dokumentasi, sandbox, endpoint baca dan tulis, webhook, aturan penulisan berat ke CRA) perlu diminta lewat manajer.
- Aturan lokal seperti kepabeanan, pemeriksaan keamanan, dan Regulated Agent perlu diverifikasi.
