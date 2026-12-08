# Pertanyaan Terbuka untuk Garuda dan CargoFlash

Dokumen kerja untuk tim kami. Tujuannya mengumpulkan hal yang harus dipastikan sebelum WMS terhubung ke CargoFlash (nGen). Sampai sekarang semua koneksi CargoFlash di prototipe masih data contoh.

## Yang sudah kami ketahui (dari bahan publik, belum diverifikasi)

- **nGen CRA** adalah modul akuntansi pendapatan kargo: faktur dan pembukuan otomatis, statistik real-time, dari penagihan sampai audit. Sumber: artikel Cargo Trends (1 Juni 2021) dan video pengenalan CargoFlash.
- Harga AWB, manifes, dan transfer AWB tersedia dalam hitungan detik setelah AWB dieksekusi atau pesawat berangkat. Faktur CASS dan non-CASS dibuat otomatis, dan penagihan interline IATA dilacak. Sumber: video pengenalan (kami baca dari ringkasan, bukan menonton langsung).
- nGen CRA disebut sesuai dengan PASS (sistem penyelesaian tagihan pos IATA). Ini hanya untuk surat pos dan tidak relevan bagi kargo biasa.
- Tidak ada satu pun sumber yang menjelaskan **nGen WMS**, aplikasi nGen Connect, atau API untuk sistem luar.

## A. Akses dan teknis

1. Apakah ada dokumentasi API, sandbox, dan kredensial uji? Siapa kontak teknisnya?
2. Endpoint apa yang tersedia untuk membaca AWB dan penerbangan, dan untuk menulis data penerimaan?
3. Apakah ada webhook, atau kami harus menarik data secara berkala? Seberapa sering?
4. Bagaimana autentikasi dan pembatasan akses?
5. Data apa yang ikut saat AWB dieksekusi: penerbangan, jumlah koli, komoditas, kode SHC, dokumen?

## B. Berat dan pendapatan (Fitur 2)

6. Sampai kapan berat aktual bisa dikirim atau dikoreksi? Apakah batasnya manifes dikunci, pesawat berangkat, atau faktur terbit?
7. Apakah koreksi berat memicu hitung ulang harga dan faktur susulan di CRA?
8. Apakah CASS dan non-CASS memperlakukan koreksi berat secara berbeda?
9. Berat apa yang diterima CRA: berat aktual, berat volume, atau berat tertagih yang sudah dihitung?
10. Pembagi volume yang berlaku (prototipe memakai 6000) dan aturan pembulatan (prototipe: ke atas per 0,5 kg).

## C. Penerimaan dan cut-off (Fitur 1 dan 3)

11. Apakah nGen WMS atau aplikasi nGen Connect sudah mendukung scan penerimaan per koli? Kalau ya, apa bedanya dengan usulan kami?
12. Format label koli: apa isi dan susunannya? (Prototipe memakai `AWB-P01` sebagai tebakan.)
13. Berapa menit sebelum keberangkatan cut-off berlaku? Apakah beda per rute, jenis kargo, atau agen? (Prototipe memakai 180 menit.)
14. Siapa yang menetapkan jadwal dan cut-off, dan apakah datanya bisa kami baca dari CargoFlash?
15. Apakah status kargo sudah dibangun ke ULD atau siap muat tersedia di CargoFlash?

## D. Serah terima dan biaya simpan (Fitur 4)

16. Siapa yang menagih biaya simpan: CargoFlash atau sistem lain? Kalau CargoFlash, data apa yang harus kami kirim?
17. Masa gratis simpan dan tarif simpan yang berlaku. (Prototipe memakai 24 jam dan Rp 500 per kg per hari sebagai contoh.)
18. Dokumen apa saja yang wajib saat pengeluaran, dan siapa yang berhak mengambil?

## E. Kejadian dan klaim (Fitur 5)

19. Bagaimana prosedur klaim Garuda sekarang, dan siapa penerima berkasnya?
20. Berapa target waktu penyelesaian (SLA) per jenis kejadian? (Prototipe memakai 4 jam sebagai awal.)
21. Apakah kejadian di gudang perlu dikirim ke modul keluhan dan klaim CargoFlash?

## F. Aturan lokal

22. Aturan kepabeanan, pemeriksaan keamanan, dan Regulated Agent yang harus dipatuhi saat penerimaan dan pengeluaran.

## Angka tebakan di prototipe

Nilai berikut dipakai supaya demo berjalan dan harus diganti setelah dikonfirmasi: cut-off 180 menit, ambang berisiko 60 menit, masa gratis 24 jam, tarif simpan Rp 500/kg/hari, SLA 4 jam, pembagi volume 6000, format label koli `AWB-P01`.
