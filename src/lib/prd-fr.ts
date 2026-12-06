// dihasilkan dari tabel kebutuhan fungsional PRD bagian 9
export const PRD_FR: { id: string; teks: string; prio: "M" | "S" | "C"; status: "Prototype" | "Sebagian" | "Fase lanjut"; catatan: string }[] = [
 {
  "id": "FR-MD-01",
  "teks": "Data barang (SKU)",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-MD-02",
  "teks": "Satuan (UOM) dan konversi",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-MD-03",
  "teks": "Atribut kontrol per SKU",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-MD-04",
  "teks": "Dimensi, berat, dan volume per satuan; satu SKU boleh punya banyak barcode (GTIN/EAN/UPC)",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-MD-05",
  "teks": "Struktur gudang bertingkat",
  "prio": "M",
  "status": "Sebagian",
  "catatan": "Kode lokasi + zona + urutan picking; hierarki penuh gudang/lorong/rak/bin di Fase 1"
 },
 {
  "id": "FR-MD-06",
  "teks": "Tipe dan atribut lokasi",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-MD-07",
  "teks": "Data supplier, pelanggan, dan kurir",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-MD-08",
  "teks": "Impor massal dari Excel/CSV dengan template, validasi per baris, dan laporan error",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-MD-09",
  "teks": "Nonaktifkan, bukan hapus",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-MD-10",
  "teks": "Riwayat perubahan master data",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-MD-11",
  "teks": "Kemasan dan handling unit",
  "prio": "S",
  "status": "Sebagian",
  "catatan": "Jenis kemasan dipilih saat packing; master handling unit di Fase 1"
 },
 {
  "id": "FR-MD-12",
  "teks": "Aturan simpan per SKU",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-MD-13",
  "teks": "Kalender kerja dan jam cut-off per gudang",
  "prio": "S",
  "status": "Sebagian",
  "catatan": "Jam cut-off ada di Pengaturan; kalender kerja di Fase 1"
 },
 {
  "id": "FR-IN-01",
  "teks": "Terima ASN/PO dari ERP (API atau file) atau buat manual",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-IN-02",
  "teks": "Penerimaan dengan scan barcode SKU dan jumlah, dibandingkan dengan baris dokumen. Terima tanpa dokumen (blind ",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-IN-03",
  "teks": "Input lot, tanggal produksi atau kedaluwarsa, dan nomor seri sesuai atribut SKU (BR-08)",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-IN-04",
  "teks": "Toleransi penerimaan lebih atau kurang dalam persen per SKU (BR-06)",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-IN-05",
  "teks": "Catat selisih",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-IN-06",
  "teks": "Penerimaan bertahap dan penutupan dokumen dengan selisih yang disetujui",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-IN-07",
  "teks": "Putaway",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-IN-08",
  "teks": "Konfirmasi penerimaan (GRN) dikirim ke ERP setelah penerimaan atau putaway selesai",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-IN-09",
  "teks": "Check-in kendaraan",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-IN-10",
  "teks": "Pallet atau karton diberi LPN (license plate number)",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-IN-11",
  "teks": "Cek mutu (QC)",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-IN-12",
  "teks": "Pembatalan penerimaan sebelum putaway, dengan alasan dan persetujuan supervisor",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-IN-13",
  "teks": "Booking slot dock dan jadwal kedatangan",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-IN-14",
  "teks": "Cross-docking",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-INV-01",
  "teks": "Saldo stok real-time per SKU, lokasi, lot, nomor seri, LPN, status, dan pemilik",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-INV-02",
  "teks": "Status stok sesuai bagian 8; hanya status Tersedia yang bisa dialokasikan (BR-05)",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-INV-03",
  "teks": "Pindah lokasi dengan scan lokasi asal, barang, dan lokasi tujuan, divalidasi terhadap kapasitas dan aturan sim",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-INV-04",
  "teks": "Kartu stok",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-INV-05",
  "teks": "Penyesuaian stok",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-INV-06",
  "teks": "Aturan pengambilan stok FEFO, FIFO, atau LIFO per SKU (BR-03)",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-INV-07",
  "teks": "Pelacakan nomor seri sepanjang siklus hidup",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-INV-08",
  "teks": "Penahanan stok (hold) per SKU, lot, atau lokasi dengan alasan, dan pelepasannya",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-INV-09",
  "teks": "Pencarian stok cepat lewat scan atau ketik SKU, lot, atau serial; tampilkan lokasi dan jumlah",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-INV-10",
  "teks": "Kedaluwarsa otomatis",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-INV-11",
  "teks": "Stok minimum dan maksimum per SKU dengan peringatan",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-INV-12",
  "teks": "Replenishment",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-INV-13",
  "teks": "Transfer antar gudang dengan status in-transit dan penerimaan di gudang tujuan",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-INV-14",
  "teks": "Gabung dan pecah LPN (pallet atau karton)",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-INV-15",
  "teks": "Perubahan status massal, misalnya melepas satu lot dari karantina",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-INV-16",
  "teks": "Saran slotting berdasarkan perputaran barang (analisis ABC)",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-OUT-01",
  "teks": "Terima order keluar dari ERP (API atau file) atau buat manual",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-OUT-02",
  "teks": "Alokasi otomatis per baris sesuai BR-03, BR-04, BR-05. Hasil",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-OUT-03",
  "teks": "Pengaturan kirim sebagian atau tunggu lengkap, per pelanggan atau per order",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-OUT-04",
  "teks": "Rilis tugas picking per order atau per wave sederhana, diurutkan menurut urutan picking lokasi",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-OUT-05",
  "teks": "Picking dengan scan lokasi lalu barang; validasi SKU, lot, serial, dan jumlah sesuai alokasi",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-OUT-06",
  "teks": "Short pick (BR-17)",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-OUT-07",
  "teks": "Packing",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-OUT-08",
  "teks": "Staging dan loading",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-OUT-09",
  "teks": "Pengiriman",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-OUT-10",
  "teks": "Konfirmasi pengiriman ke ERP",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-OUT-11",
  "teks": "Pembatalan dan penahanan order dengan pelepasan stok (BR-18)",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-OUT-12",
  "teks": "Prioritas order dan cut-off (BR-14)",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-OUT-13",
  "teks": "Wave lanjutan",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-OUT-14",
  "teks": "Batch picking",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-OUT-15",
  "teks": "Zone picking dengan konsolidasi antar zona",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-OUT-16",
  "teks": "Label dan nomor resi dari API kurir",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-RET-01",
  "teks": "Dokumen retur pelanggan (RMA)",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-RET-02",
  "teks": "Penerimaan retur dengan scan dan pemeriksaan kondisi. Keputusan",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-RET-03",
  "teks": "Barang retur kembali Tersedia hanya setelah pemeriksaan lulus (BR-21)",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-RET-04",
  "teks": "Nomor seri pada retur dicocokkan dengan riwayat pengiriman",
  "prio": "S",
  "status": "Sebagian",
  "catatan": "Pencocokan serial retur dengan riwayat kirim baru lewat telusur serial"
 },
 {
  "id": "FR-RET-05",
  "teks": "Retur ke supplier",
  "prio": "S",
  "status": "Sebagian",
  "catatan": "Keputusan 'Kembalikan ke supplier' ada; dokumen retur-ke-supplier di Fase 1"
 },
 {
  "id": "FR-RET-06",
  "teks": "Laporan retur per alasan, SKU, pelanggan, dan supplier",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-CC-01",
  "teks": "Buat tugas hitung per lokasi, SKU, zona, atau acak; bisa dijadwalkan berulang",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-CC-02",
  "teks": "Hitung buta",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-CC-03",
  "teks": "Lokasi yang sedang dihitung dikunci dari transaksi lain (BR-19)",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-CC-04",
  "teks": "Selisih di atas ambang memicu hitung ulang oleh petugas lain (BR-19)",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-CC-05",
  "teks": "Persetujuan selisih dan pembuatan penyesuaian stok otomatis (BR-11, BR-12)",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-CC-06",
  "teks": "Stock opname penuh per zona atau gudang",
  "prio": "M",
  "status": "Sebagian",
  "catatan": "Dapat dijalankan sebagai hitung per zona; penghentian transaksi seluruh gudang di Fase 1"
 },
 {
  "id": "FR-CC-07",
  "teks": "Cycle count berbasis kelas ABC dengan frekuensi berbeda",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-CC-08",
  "teks": "Hitung otomatis dipicu oleh short pick atau lokasi kosong yang disarankan putaway",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-CC-09",
  "teks": "Laporan akurasi stok per lokasi, zona, dan petugas",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-MOB-01",
  "teks": "Aplikasi Android (PWA atau aplikasi native) untuk semua tugas gudang",
  "prio": "M",
  "status": "Sebagian",
  "catatan": "PWA responsif dalam browser; instalasi/perangkat Android di Fase 1"
 },
 {
  "id": "FR-MOB-02",
  "teks": "Scan lewat kamera atau handheld scanner; hasil scan diproses di bawah 1 detik",
  "prio": "M",
  "status": "Sebagian",
  "catatan": "Input scan lewat ketik/tempel (simulasi); kamera & handheld di Fase 1"
 },
 {
  "id": "FR-MOB-03",
  "teks": "Barcode 1D dan 2D",
  "prio": "M",
  "status": "Sebagian",
  "catatan": "Parser GS1-128 (01,10,17,21,00); dekode kamera 2D di Fase 1"
 },
 {
  "id": "FR-MOB-04",
  "teks": "Satu tugas satu layar, tombol besar (minimal 48 px), kontras tinggi, bunyi dan getar untuk scan benar atau sal",
  "prio": "M",
  "status": "Sebagian",
  "catatan": "Satu tugas satu layar, tombol ≥48px"
 },
 {
  "id": "FR-MOB-05",
  "teks": "Daftar tugas saya, diurutkan menurut prioritas; tugas diambil sendiri atau ditugaskan supervisor",
  "prio": "M",
  "status": "Sebagian",
  "catatan": "Daftar tugas saya, diambil sendiri atau ditugaskan"
 },
 {
  "id": "FR-MOB-06",
  "teks": "Validasi langsung",
  "prio": "M",
  "status": "Sebagian",
  "catatan": "Scan salah ditolak dengan alasan jelas"
 },
 {
  "id": "FR-MOB-07",
  "teks": "Mode offline sementara untuk penerimaan, putaway, dan picking, dengan sinkron otomatis dan penanganan konflik",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-MOB-08",
  "teks": "Login cepat dengan kode atau QR badge; sesi habis otomatis saat tidak dipakai",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-MOB-09",
  "teks": "Foto bukti selisih atau kerusakan dari kamera",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-MOB-10",
  "teks": "Dukungan pembaca RFID",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-DOC-01",
  "teks": "Cetak label barcode",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-DOC-02",
  "teks": "Dokumen standar",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-DOC-03",
  "teks": "Penomoran otomatis, unik, tidak bisa dilompati atau diubah (BR-20); format bisa diatur",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-DOC-04",
  "teks": "Cetak ulang diberi tanda \"Salinan\" dan tercatat di audit trail",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-DOC-05",
  "teks": "Template dokumen dengan logo dan data perusahaan klien",
  "prio": "S",
  "status": "Sebagian",
  "catatan": "Template tetap; logo klien di Fase 1"
 },
 {
  "id": "FR-DOC-06",
  "teks": "SSCC (standar GS1) untuk LPN",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-VAS-01",
  "teks": "Kitting",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-VAS-02",
  "teks": "De-kitting",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-VAS-03",
  "teks": "Relabeling atau pengemasan ulang dengan catatan kegiatan",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-MW-01",
  "teks": "Banyak gudang dalam satu instalasi; pengguna dibatasi per gudang",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-MW-02",
  "teks": "Banyak pemilik barang (owner)",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-MW-03",
  "teks": "Aturan per pemilik",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-MW-04",
  "teks": "Akses baca saja untuk pemilik barang",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-MW-05",
  "teks": "Laporan aktivitas per pemilik (jumlah terima, kirim, pallet tersimpan) sebagai dasar penagihan di luar WMS",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-LAB-01",
  "teks": "Catat waktu mulai dan selesai setiap tugas per petugas",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-LAB-02",
  "teks": "Laporan produktivitas",
  "prio": "S",
  "status": "Sebagian",
  "catatan": "Jumlah tugas per petugas ada; baris/jam di Fase 1"
 },
 {
  "id": "FR-LAB-03",
  "teks": "Supervisor menugaskan atau memindahkan tugas antar petugas",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-LAB-04",
  "teks": "Task interleaving",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-LAB-05",
  "teks": "Target dan papan kinerja per shift",
  "prio": "C",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-SYS-01",
  "teks": "Audit trail",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-SYS-02",
  "teks": "Pencarian dan filter di semua daftar; ekspor ke Excel, CSV, dan PDF",
  "prio": "M",
  "status": "Prototype",
  "catatan": "Cari, urut, filter, ekspor CSV; ekspor Excel/PDF di Fase 1 (PDF lewat cetak browser)"
 },
 {
  "id": "FR-SYS-03",
  "teks": "Pengaturan sistem",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-SYS-04",
  "teks": "Pengguna dan peran (bagian 14); kebijakan kata sandi; akun terkunci setelah 5 kali gagal login",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-SYS-05",
  "teks": "Log integrasi",
  "prio": "M",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-SYS-06",
  "teks": "Notifikasi dalam aplikasi dan email (bagian 13)",
  "prio": "S",
  "status": "Prototype",
  "catatan": ""
 },
 {
  "id": "FR-SYS-07",
  "teks": "Bahasa Indonesia dan Inggris, dipilih per pengguna",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-SYS-08",
  "teks": "Login perusahaan (SSO lewat SAML atau OIDC) dan autentikasi dua langkah (MFA)",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-SYS-09",
  "teks": "Lampiran file pada dokumen (foto, PDF) dengan batas ukuran yang bisa diatur",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 },
 {
  "id": "FR-SYS-10",
  "teks": "API baca dan ekspor terjadwal untuk BI",
  "prio": "S",
  "status": "Fase lanjut",
  "catatan": ""
 }
]
