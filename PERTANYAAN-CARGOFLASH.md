# Pertanyaan Terbuka untuk Garuda dan CargoFlash

Dokumen kerja untuk tim kami. Tujuannya mengumpulkan hal yang harus dipastikan sebelum WMS terhubung ke CargoFlash (nGen). Sampai sekarang semua koneksi CargoFlash di prototipe masih data contoh.

## Yang sudah kami ketahui (dari bahan publik CargoFlash)

Sumber: halaman produk nGen CRA di cargoflash.com, artikel Ecargolog dan Cargo Trends (Juni 2021), dan video pengenalan (dibaca dari ringkasan). Semuanya klaim vendor yang belum diverifikasi, dan halaman produknya hanya berupa materi pemasaran tanpa detail teknis.

- **nGen CRA** adalah modul akuntansi pendapatan kargo. Halaman produk menyebut: kontrol stok AWB, "Integrated AWB Audit" (validasi data AWB bawaan), manajemen harga dengan tarif ad hoc, sesuai CASS, SIS (interline), dan PASS, prorasi berbasis batch, data multi mata uang, jejak audit, dan antarmuka ke SAP, Oracle ERP, Sage ERP, dan Microsoft ERP.
- Statistik real-time disebut di artikel Ecargolog. Harga AWB dan manifes tersedia dalam hitungan detik setelah eksekusi AWB atau keberangkatan, menurut ringkasan video.
- **CCA**: halaman produk menulis "Credit Control Agreements". Sebuah ringkasan lain menyebutnya "Charges Correction Advice". Artinya belum jelas, dan tidak ada sumber yang menjelaskan apakah selisih berat memicunya.
- **Audit AWB**: halaman produk tidak menyebut kolom apa yang diperiksa (berat, rute, tarif), dan tidak menyebut "kebocoran pendapatan". Satu ringkasan lain menyebutnya, tetapi tidak terbukti di halaman aslinya.
- **Faktur non-CASS** tidak disebut di halaman produk, hanya CASS.
- **nGen WMS ada sebagai produk terpisah** (disebut "Warehouse Management System (GHA)") di menu situs, tetapi tanpa penjelasan. Produk lain di menu: RES, E-Commerce, RMS, TPS, DMS (slot dan pintu gudang), dan TenderX. "nGen Connect" tidak disebut di sana.
- Tidak ada sumber yang menyebut API, integrasi dengan sistem gudang luar, atau jenis data berat yang diterima CRA.

## A. Akses dan teknis

1. Apakah ada dokumentasi API, sandbox, dan kredensial uji? Siapa kontak teknisnya?
2. Endpoint apa yang tersedia untuk membaca AWB dan penerbangan, dan untuk menulis data penerimaan?
3. Apakah ada webhook, atau kami harus menarik data secara berkala? Seberapa sering?
4. Bagaimana autentikasi dan pembatasan akses?
5. Data apa yang ikut saat AWB dieksekusi: penerbangan, jumlah koli, komoditas, kode SHC, dokumen?
6. Format pertukaran data apa yang dipakai Garuda dan CargoFlash: pesan lama (Cargo-IMP atau Cargo-XML), API biasa, atau sudah mendukung IATA ONE Record? Ini menentukan bentuk lapisan integrasi kami.

## B. Berat dan pendapatan (Fitur 2)

7. Sampai kapan berat aktual bisa dikirim atau dikoreksi? Apakah batasnya manifes dikunci, pesawat berangkat, atau faktur terbit?
8. Apakah koreksi berat memicu hitung ulang harga dan faktur susulan di CRA?
9. Apakah CASS dan non-CASS memperlakukan koreksi berat secara berbeda?
10. Berat apa yang diterima CRA: berat aktual, berat volume, atau berat tertagih yang sudah dihitung?
11. Apa yang diperiksa oleh "Integrated AWB Audit": berat, rute, tarif, atau biaya tambahan? Apakah audit itu bisa memakai data timbang dari luar?
12. Apa arti sebenarnya CCA di CargoFlash (Credit Control Agreements atau Charges Correction Advice)? Apakah selisih berat memicunya, dan dari input apa?
13. Pembagi volume yang berlaku (prototipe memakai 6000) dan aturan pembulatan (prototipe: ke atas per 0,5 kg).

## C. Penerimaan dan cut-off (Fitur 1 dan 3)

14. **Paling penting.** Apa saja yang sudah dikerjakan produk nGen WMS (GHA) milik CargoFlash? Apakah nGen WMS atau aplikasi nGen Connect sudah mendukung scan penerimaan per koli? Kalau ya, apa bedanya dengan usulan kami?
15. Format label koli: apa isi dan susunannya? (Prototipe memakai `AWB-P01` sebagai tebakan.)
16. Berapa menit sebelum keberangkatan cut-off berlaku? Apakah beda per rute, jenis kargo, atau agen? (Prototipe memakai 180 menit.)
17. Siapa yang menetapkan jadwal dan cut-off, dan apakah datanya bisa kami baca dari CargoFlash?
18. Apakah status kargo sudah dibangun ke ULD atau siap muat tersedia di CargoFlash?

## D. Serah terima dan biaya simpan (Fitur 4)

19. Siapa yang menagih biaya simpan: CargoFlash atau sistem lain? Kalau CargoFlash, data apa yang harus kami kirim?
20. Masa gratis simpan dan tarif simpan yang berlaku. (Prototipe memakai 24 jam dan Rp 500 per kg per hari sebagai contoh.)
21. Dokumen apa saja yang wajib saat pengeluaran, dan siapa yang berhak mengambil?

## E. Kejadian dan klaim (Fitur 5)

22. Bagaimana prosedur klaim Garuda sekarang, dan siapa penerima berkasnya?
23. Berapa target waktu penyelesaian (SLA) per jenis kejadian? (Prototipe memakai 4 jam sebagai awal.)
24. Apakah kejadian di gudang perlu dikirim ke modul keluhan dan klaim CargoFlash?

## F. Aturan lokal

25. Aturan kepabeanan, pemeriksaan keamanan, dan Regulated Agent yang harus dipatuhi saat penerimaan dan pengeluaran.

## Angka tebakan di prototipe

Nilai berikut dipakai supaya demo berjalan dan harus diganti setelah dikonfirmasi: cut-off 180 menit, ambang berisiko 60 menit, masa gratis 24 jam, tarif simpan Rp 500/kg/hari, SLA 4 jam, pembagi volume 6000, format label koli `AWB-P01`.
