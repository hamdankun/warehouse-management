// Mock data untuk prototype demo (tanpa backend). Istilah & status mengikuti PRD bagian 8.

export type Tone = "gray" | "blue" | "green" | "amber" | "red" | "purple" | "teal"

export const STATUS_TONE: Record<string, Tone> = {
  // inbound
  Draft: "gray", Menunggu: "amber", "Sedang diterima": "blue", "Diterima sebagian": "purple",
  "Diterima penuh": "teal", Selesai: "green", Ditutup: "gray", Dibatalkan: "red",
  // outbound
  Baru: "gray", Dialokasikan: "blue", Backorder: "red", Dirilis: "purple", "Sedang picking": "amber",
  "Sedang packing": "amber", "Siap kirim": "teal", Dikirim: "green", Ditahan: "red",
  // task
  Ditugaskan: "blue", Berjalan: "amber", Exception: "red",
  // kargo udara
  Diterima: "green", Tiba: "blue", Dibangun: "teal", Dimuat: "teal", Terbuka: "amber", Eskalasi: "red",
  Aman: "green", Berisiko: "amber", Terlewat: "red", Siap: "teal", Berangkat: "gray", Terjadwal: "gray", Tertunda: "amber",
  // stok
  Tersedia: "green", "Dalam proses": "blue", Karantina: "amber", Rusak: "red", Kedaluwarsa: "red",
  // integrasi
  Berhasil: "green", Gagal: "red", "Mencoba ulang": "amber",
  // persetujuan
  "Menunggu persetujuan": "amber", Disetujui: "green", Ditolak: "red",
}

export const INBOUND_FLOW = ["Draft", "Menunggu", "Sedang diterima", "Diterima sebagian", "Diterima penuh", "Selesai"]
export const OUTBOUND_FLOW = ["Baru", "Dialokasikan", "Dirilis", "Sedang picking", "Sedang packing", "Siap kirim", "Dikirim", "Selesai"]

export const warehouses = [
  { kode: "WH-JKT", nama: "Gudang Jakarta (Cikarang)", zona: "WIB" },
  { kode: "WH-SBY", nama: "Gudang Surabaya", zona: "WIB" },
]

export const items = [
  { sku: "TLK-RTR-001", nama: "Router Wi-Fi 6 AX1800", kategori: "Perangkat Jaringan", merek: "NetCore", uom: "PCS", lot: false, exp: false, serial: true, aturan: "FIFO", min: 40, aktif: true, barcode: "8991234500011" },
  { sku: "TLK-ONT-002", nama: "ONT Fiber GPON", kategori: "Perangkat Jaringan", merek: "FiberOne", uom: "PCS", lot: false, exp: false, serial: true, aturan: "FIFO", min: 100, aktif: true, barcode: "8991234500028" },
  { sku: "TLK-SWT-003", nama: "Switch 24-Port Gigabit", kategori: "Perangkat Jaringan", merek: "NetCore", uom: "PCS", lot: false, exp: false, serial: true, aturan: "FIFO", min: 15, aktif: true, barcode: "8991234500035" },
  { sku: "TLK-CBL-004", nama: "Kabel UTP Cat6 305m", kategori: "Kabel", merek: "LinkPro", uom: "BOX", lot: true, exp: false, serial: false, aturan: "FIFO", min: 50, aktif: true, barcode: "8991234500042" },
  { sku: "TLK-PCH-005", nama: "Patch Cord LC-LC 3m", kategori: "Kabel", merek: "FiberOne", uom: "PCS", lot: true, exp: false, serial: false, aturan: "FIFO", min: 200, aktif: true, barcode: "8991234500059" },
  { sku: "SPR-BAT-006", nama: "Baterai Backup 12V 7Ah", kategori: "Suku Cadang", merek: "PowerMax", uom: "PCS", lot: true, exp: true, serial: false, aturan: "FEFO", min: 60, aktif: true, barcode: "8991234500066" },
  { sku: "SPR-FAN-007", nama: "Kipas Pendingin Rack 120mm", kategori: "Suku Cadang", merek: "CoolAir", uom: "PCS", lot: false, exp: false, serial: false, aturan: "FIFO", min: 30, aktif: true, barcode: "8991234500073" },
  { sku: "SPR-GEL-008", nama: "Gel Pembersih Konektor Fiber", kategori: "Consumable", merek: "FiberOne", uom: "BOTOL", lot: true, exp: true, serial: false, aturan: "FEFO", min: 80, aktif: true, barcode: "8991234500080" },
  { sku: "SPR-SFP-009", nama: "Modul SFP+ 10G LR", kategori: "Perangkat Jaringan", merek: "OptiLink", uom: "PCS", lot: false, exp: false, serial: true, aturan: "FIFO", min: 25, aktif: true, barcode: "8991234500097" },
  { sku: "TLK-ANT-010", nama: "Antena Sektoral 5GHz", kategori: "Perangkat Radio", merek: "AirWave", uom: "PCS", lot: false, exp: false, serial: true, aturan: "LIFO", min: 10, aktif: false, barcode: "8991234500103" },
]

export const locations = [
  { kode: "A-01-01-01", zona: "Zona A (Pick)", tipe: "Pick face", urutan: 101, kapasitas: "500 kg", terisi: 82, terkunci: false },
  { kode: "A-01-02-01", zona: "Zona A (Pick)", tipe: "Pick face", urutan: 102, kapasitas: "500 kg", terisi: 45, terkunci: false },
  { kode: "A-02-01-01", zona: "Zona A (Pick)", tipe: "Pick face", urutan: 201, kapasitas: "500 kg", terisi: 12, terkunci: true },
  { kode: "B-01-01-03", zona: "Zona B (Cadangan)", tipe: "Simpan", urutan: 301, kapasitas: "1.000 kg", terisi: 96, terkunci: false },
  { kode: "B-02-04-02", zona: "Zona B (Cadangan)", tipe: "Simpan", urutan: 342, kapasitas: "1.000 kg", terisi: 60, terkunci: false },
  { kode: "B-03-02-01", zona: "Zona B (Cadangan)", tipe: "Simpan", urutan: 351, kapasitas: "1.000 kg", terisi: 20, terkunci: false },
  { kode: "R-DOCK-01", zona: "Penerimaan", tipe: "Penerimaan", urutan: 1, kapasitas: "5 pallet", terisi: 60, terkunci: false },
  { kode: "QC-01", zona: "Karantina", tipe: "Karantina", urutan: 900, kapasitas: "10 pallet", terisi: 30, terkunci: false },
  { kode: "RT-01", zona: "Retur", tipe: "Retur", urutan: 910, kapasitas: "10 pallet", terisi: 20, terkunci: false },
  { kode: "DMG-01", zona: "Rusak", tipe: "Rusak", urutan: 990, kapasitas: "5 pallet", terisi: 40, terkunci: false },
  { kode: "S-STG-01", zona: "Pengiriman", tipe: "Staging", urutan: 950, kapasitas: "8 pallet", terisi: 75, terkunci: false },
]

export const partners = [
  { kode: "SUP-001", nama: "PT Nusantara Network Supply", tipe: "Supplier", kontak: "Rina · 0812-1111-2200", kota: "Jakarta", aturan: "-" },
  { kode: "SUP-002", nama: "PT FiberOne Indonesia", tipe: "Supplier", kontak: "Dedi · 0813-2222-3300", kota: "Bandung", aturan: "-" },
  { kode: "SUP-003", nama: "CV PowerMax Abadi", tipe: "Supplier", kontak: "Hesti · 0811-3333-4400", kota: "Tangerang", aturan: "-" },
  { kode: "CUST-0045", nama: "Garuda Telekomunikasi — Cabang Bandung", tipe: "Pelanggan", kontak: "Agus · 0857-4444-5500", kota: "Bandung", aturan: "Sisa umur simpan min. 80%" },
  { kode: "CUST-0051", nama: "Garuda Telekomunikasi — Cabang Medan", tipe: "Pelanggan", kontak: "Sari · 0821-5555-6600", kota: "Medan", aturan: "Tunggu lengkap, lot tidak dicampur" },
  { kode: "CUST-0063", nama: "PT Mitra Jaringan Utama", tipe: "Pelanggan", kontak: "Budi · 0812-6666-7700", kota: "Surabaya", aturan: "-" },
  { kode: "KUR-01", nama: "JNE Trucking", tipe: "Kurir", kontak: "Dispatcher · 021-5550100", kota: "Jakarta", aturan: "-" },
  { kode: "KUR-02", nama: "Lion Parcel Kargo", tipe: "Kurir", kontak: "Dispatcher · 021-5550200", kota: "Jakarta", aturan: "-" },
]

export type Line = { sku: string; nama: string; qty: number; uom: string; diterima?: number; teralokasi?: number; lot?: string; lokasi?: string }

export const inbound = [
  { id: "ASN-2026-000041", ref: "PO-2026-001882", supplier: "PT Nusantara Network Supply", eta: "05/12/2026", status: "Menunggu", sumber: "ERP", baris: [
    { sku: "TLK-RTR-001", nama: "Router Wi-Fi 6 AX1800", qty: 120, uom: "PCS", diterima: 0 },
    { sku: "TLK-SWT-003", nama: "Switch 24-Port Gigabit", qty: 30, uom: "PCS", diterima: 0 },
  ] as Line[] },
  { id: "ASN-2026-000040", ref: "PO-2026-001875", supplier: "PT FiberOne Indonesia", eta: "05/12/2026", status: "Sedang diterima", sumber: "ERP", baris: [
    { sku: "TLK-ONT-002", nama: "ONT Fiber GPON", qty: 300, uom: "PCS", diterima: 180 },
    { sku: "TLK-PCH-005", nama: "Patch Cord LC-LC 3m", qty: 500, uom: "PCS", diterima: 500, lot: "LOT-2611-A" },
  ] as Line[] },
  { id: "ASN-2026-000039", ref: "PO-2026-001860", supplier: "CV PowerMax Abadi", eta: "04/12/2026", status: "Diterima sebagian", sumber: "ERP", baris: [
    { sku: "SPR-BAT-006", nama: "Baterai Backup 12V 7Ah", qty: 200, uom: "PCS", diterima: 150, lot: "BT-2610" },
  ] as Line[] },
  { id: "ASN-2026-000038", ref: "PO-2026-001851", supplier: "PT FiberOne Indonesia", eta: "03/12/2026", status: "Diterima penuh", sumber: "ERP", baris: [
    { sku: "SPR-GEL-008", nama: "Gel Pembersih Konektor Fiber", qty: 160, uom: "BOTOL", diterima: 160, lot: "GL-2609" },
  ] as Line[] },
  { id: "ASN-2026-000037", ref: "PO-2026-001840", supplier: "PT Nusantara Network Supply", eta: "02/12/2026", status: "Selesai", sumber: "ERP", baris: [
    { sku: "TLK-CBL-004", nama: "Kabel UTP Cat6 305m", qty: 80, uom: "BOX", diterima: 80, lot: "UTP-2608" },
  ] as Line[] },
  { id: "ASN-2026-000036", ref: "-", supplier: "PT Nusantara Network Supply", eta: "06/12/2026", status: "Draft", sumber: "Manual", baris: [
    { sku: "SPR-SFP-009", nama: "Modul SFP+ 10G LR", qty: 50, uom: "PCS", diterima: 0 },
  ] as Line[] },
]

export const outbound = [
  { id: "SO-2026-000123", ref: "SO-ERP-0123", pelanggan: "Garuda Telekomunikasi — Cabang Bandung", prioritas: "Normal", butuh: "10/12/2026", status: "Baru", cutoff: "15:00", baris: [
    { sku: "TLK-RTR-001", nama: "Router Wi-Fi 6 AX1800", qty: 24, uom: "PCS", teralokasi: 0 },
    { sku: "TLK-CBL-004", nama: "Kabel UTP Cat6 305m", qty: 2, uom: "BOX", teralokasi: 0 },
  ] as Line[] },
  { id: "SO-2026-000122", ref: "SO-ERP-0122", pelanggan: "Garuda Telekomunikasi — Cabang Medan", prioritas: "Tinggi", butuh: "08/12/2026", status: "Backorder", cutoff: "15:00", baris: [
    { sku: "TLK-ONT-002", nama: "ONT Fiber GPON", qty: 400, uom: "PCS", teralokasi: 180 },
    { sku: "SPR-SFP-009", nama: "Modul SFP+ 10G LR", qty: 20, uom: "PCS", teralokasi: 20 },
  ] as Line[] },
  { id: "SO-2026-000121", ref: "SO-ERP-0121", pelanggan: "PT Mitra Jaringan Utama", prioritas: "Normal", butuh: "07/12/2026", status: "Dialokasikan", cutoff: "15:00", baris: [
    { sku: "SPR-BAT-006", nama: "Baterai Backup 12V 7Ah", qty: 40, uom: "PCS", teralokasi: 40, lot: "BT-2606 (exp 02/2027)" },
  ] as Line[] },
  { id: "SO-2026-000120", ref: "SO-ERP-0120", pelanggan: "Garuda Telekomunikasi — Cabang Bandung", prioritas: "Normal", butuh: "06/12/2026", status: "Sedang picking", cutoff: "15:00", baris: [
    { sku: "TLK-SWT-003", nama: "Switch 24-Port Gigabit", qty: 6, uom: "PCS", teralokasi: 6 },
  ] as Line[] },
  { id: "SO-2026-000119", ref: "SO-ERP-0119", pelanggan: "PT Mitra Jaringan Utama", prioritas: "Normal", butuh: "06/12/2026", status: "Siap kirim", cutoff: "15:00", baris: [
    { sku: "TLK-PCH-005", nama: "Patch Cord LC-LC 3m", qty: 100, uom: "PCS", teralokasi: 100 },
  ] as Line[] },
  { id: "SO-2026-000118", ref: "SO-ERP-0118", pelanggan: "Garuda Telekomunikasi — Cabang Medan", prioritas: "Normal", butuh: "04/12/2026", status: "Dikirim", cutoff: "15:00", baris: [
    { sku: "SPR-FAN-007", nama: "Kipas Pendingin Rack 120mm", qty: 20, uom: "PCS", teralokasi: 20 },
  ] as Line[] },
  { id: "SO-2026-000117", ref: "SO-ERP-0117", pelanggan: "PT Mitra Jaringan Utama", prioritas: "Normal", butuh: "03/12/2026", status: "Selesai", cutoff: "15:00", baris: [
    { sku: "TLK-CBL-004", nama: "Kabel UTP Cat6 305m", qty: 10, uom: "BOX", teralokasi: 10 },
  ] as Line[] },
]

export const tasks = [
  { id: "TSK-0912", tipe: "Picking", ref: "SO-2026-000120", petugas: "Andi", status: "Berjalan", dari: "A-01-01-01", item: "TLK-SWT-003", qty: 6 },
  { id: "TSK-0913", tipe: "Picking", ref: "SO-2026-000121", petugas: "-", status: "Menunggu", dari: "B-02-04-02", item: "SPR-BAT-006", qty: 40 },
  { id: "TSK-0914", tipe: "Putaway", ref: "ASN-2026-000040", petugas: "Budi", status: "Ditugaskan", dari: "R-DOCK-01", item: "TLK-ONT-002", qty: 180 },
  { id: "TSK-0915", tipe: "Putaway", ref: "ASN-2026-000039", petugas: "-", status: "Menunggu", dari: "R-DOCK-01", item: "SPR-BAT-006", qty: 150 },
  { id: "TSK-0916", tipe: "Replenishment", ref: "-", petugas: "Citra", status: "Ditugaskan", dari: "B-01-01-03", item: "TLK-PCH-005", qty: 200 },
  { id: "TSK-0917", tipe: "Picking", ref: "SO-2026-000122", petugas: "Andi", status: "Exception", dari: "A-02-01-01", item: "TLK-ONT-002", qty: 40 },
  { id: "TSK-0918", tipe: "Hitung", ref: "CC-2026-0071", petugas: "Dewi", status: "Berjalan", dari: "A-01-02-01", item: "TLK-ONT-002", qty: 0 },
  { id: "TSK-0919", tipe: "Pindah", ref: "-", petugas: "Budi", status: "Selesai", dari: "R-DOCK-01", item: "TLK-RTR-001", qty: 60 },
  { id: "TSK-0920", tipe: "Picking", ref: "SO-2026-000119", petugas: "Citra", status: "Selesai", dari: "A-01-02-01", item: "TLK-PCH-005", qty: 100 },
  { id: "TSK-0921", tipe: "Hitung", ref: "CC-2026-0072", petugas: "-", status: "Menunggu", dari: "B-01-01-03", item: "TLK-CBL-004", qty: 0 },
]

export const stock = [
  { sku: "TLK-RTR-001", nama: "Router Wi-Fi 6 AX1800", lokasi: "B-01-01-03", lot: "-", exp: "-", serial: "SN-R1-0001…0060", qty: 60, status: "Tersedia" },
  { sku: "TLK-RTR-001", nama: "Router Wi-Fi 6 AX1800", lokasi: "A-01-01-01", lot: "-", exp: "-", serial: "SN-R1-0061…0085", qty: 25, status: "Tersedia" },
  { sku: "TLK-ONT-002", nama: "ONT Fiber GPON", lokasi: "B-02-04-02", lot: "-", exp: "-", serial: "SN-O2-1000…1179", qty: 180, status: "Dalam proses" },
  { sku: "TLK-ONT-002", nama: "ONT Fiber GPON", lokasi: "A-01-02-01", lot: "-", exp: "-", serial: "SN-O2-0800…0899", qty: 100, status: "Tersedia" },
  { sku: "TLK-SWT-003", nama: "Switch 24-Port Gigabit", lokasi: "A-01-01-01", lot: "-", exp: "-", serial: "SN-S3-0100…0129", qty: 30, status: "Tersedia" },
  { sku: "TLK-CBL-004", nama: "Kabel UTP Cat6 305m", lokasi: "B-03-02-01", lot: "UTP-2608", exp: "-", serial: "-", qty: 70, status: "Tersedia" },
  { sku: "TLK-PCH-005", nama: "Patch Cord LC-LC 3m", lokasi: "B-01-01-03", lot: "LOT-2611-A", exp: "-", serial: "-", qty: 500, status: "Dalam proses" },
  { sku: "SPR-BAT-006", nama: "Baterai Backup 12V 7Ah", lokasi: "B-02-04-02", lot: "BT-2606", exp: "10/02/2027", serial: "-", qty: 40, status: "Dialokasikan" },
  { sku: "SPR-BAT-006", nama: "Baterai Backup 12V 7Ah", lokasi: "B-02-04-02", lot: "BT-2610", exp: "10/09/2027", serial: "-", qty: 150, status: "Karantina" },
  { sku: "SPR-GEL-008", nama: "Gel Pembersih Konektor Fiber", lokasi: "B-03-02-01", lot: "GL-2609", exp: "20/03/2027", serial: "-", qty: 160, status: "Tersedia" },
  { sku: "SPR-GEL-008", nama: "Gel Pembersih Konektor Fiber", lokasi: "DMG-01", lot: "GL-2601", exp: "01/12/2026", serial: "-", qty: 12, status: "Kedaluwarsa" },
  { sku: "SPR-FAN-007", nama: "Kipas Pendingin Rack 120mm", lokasi: "A-01-02-01", lot: "-", exp: "-", serial: "-", qty: 18, status: "Tersedia" },
  { sku: "SPR-SFP-009", nama: "Modul SFP+ 10G LR", lokasi: "A-01-01-01", lot: "-", exp: "-", serial: "SN-P9-0001…0030", qty: 30, status: "Tersedia" },
  { sku: "TLK-SWT-003", nama: "Switch 24-Port Gigabit", lokasi: "DMG-01", lot: "-", exp: "-", serial: "SN-S3-0099", qty: 1, status: "Rusak" },
]

export const stockCard = [
  { waktu: "05/12/2026 08:12", jenis: "Terima", dok: "ASN-2026-000041", dari: "-", ke: "R-DOCK-01", qty: 60, user: "Budi", saldo: 85 },
  { waktu: "04/12/2026 15:40", jenis: "Ambil (picking)", dok: "SO-2026-000118", dari: "A-01-01-01", ke: "S-STG-01", qty: -10, user: "Andi", saldo: 25 },
  { waktu: "04/12/2026 10:05", jenis: "Pindah", dok: "TSK-0911", dari: "B-01-01-03", ke: "A-01-01-01", qty: 20, user: "Citra", saldo: 35 },
  { waktu: "03/12/2026 16:20", jenis: "Penyesuaian", dok: "ADJ-0045", dari: "A-01-01-01", ke: "A-01-01-01", qty: -2, user: "Rudi (Supervisor)", saldo: 15 },
  { waktu: "02/12/2026 09:30", jenis: "Terima", dok: "ASN-2026-000033", dari: "-", ke: "B-01-01-03", qty: 40, user: "Budi", saldo: 17 },
]

export const adjustments = [
  { id: "ADJ-0052", sku: "TLK-ONT-002", lokasi: "A-01-02-01", sebelum: 130, sesudah: 100, selisih: -30, alasan: "Selisih cycle count CC-2026-0071", pengaju: "Sari Wulandari", status: "Menunggu persetujuan", level: "Manajer" },
  { id: "ADJ-0051", sku: "SPR-FAN-007", lokasi: "A-01-02-01", sebelum: 20, sesudah: 18, selisih: -2, alasan: "Barang rusak ditemukan saat picking", pengaju: "Sari Wulandari", status: "Menunggu persetujuan", level: "Supervisor" },
  { id: "ADJ-0050", sku: "TLK-CBL-004", lokasi: "B-03-02-01", sebelum: 68, sesudah: 70, selisih: 2, alasan: "Salah catat saat penerimaan", pengaju: "Sari Wulandari", status: "Disetujui", level: "Supervisor" },
  { id: "ADJ-0049", sku: "SPR-GEL-008", lokasi: "DMG-01", sebelum: 15, sesudah: 12, selisih: -3, alasan: "Botol bocor", pengaju: "Sari Wulandari", status: "Ditolak", level: "Supervisor" },
]

export const counts = [
  { id: "CC-2026-0072", lingkup: "Lokasi B-01-01-03", jenis: "Cycle count (ABC-A)", jadwal: "Mingguan", status: "Menunggu", petugas: "-", selisih: "-" },
  { id: "CC-2026-0071", lingkup: "Lokasi A-01-02-01", jenis: "Dipicu short pick", jadwal: "Sekali", status: "Menunggu persetujuan", petugas: "Dewi", selisih: "-30 (23%)" },
  { id: "CC-2026-0070", lingkup: "Zona A (Pick)", jenis: "Cycle count (ABC-A)", jadwal: "Mingguan", status: "Selesai", petugas: "Dewi", selisih: "0" },
  { id: "CC-2026-0069", lingkup: "Zona B (Cadangan)", jenis: "Stock opname penuh", jadwal: "Sekali", status: "Selesai", petugas: "Tim opname", selisih: "-4 (0,2%)" },
]

export const returns = [
  { id: "RMA-2026-0014", ref: "SO-2026-000117", pelanggan: "PT Mitra Jaringan Utama", sku: "TLK-CBL-004", qty: 2, alasan: "Kemasan rusak", status: "Menunggu", keputusan: "-" },
  { id: "RMA-2026-0013", ref: "SO-2026-000110", pelanggan: "Garuda Telekomunikasi — Cabang Bandung", sku: "TLK-RTR-001", qty: 1, alasan: "Tidak menyala (DOA)", status: "Karantina", keputusan: "Periksa" },
  { id: "RMA-2026-0012", ref: "SO-2026-000104", pelanggan: "Garuda Telekomunikasi — Cabang Medan", sku: "SPR-SFP-009", qty: 3, alasan: "Salah kirim", status: "Selesai", keputusan: "Kembali ke stok" },
]

export const integrationLogs = [
  { id: "MSG-88231", arah: "Masuk", endpoint: "POST /v1/outbound-orders", ref: "SO-ERP-0123", waktu: "05/12/2026 09:41:07", status: "Berhasil", percobaan: 1, pesan: "201 Created" },
  { id: "MSG-88230", arah: "Keluar", endpoint: "shipment.confirmed", ref: "SO-2026-000118", waktu: "05/12/2026 09:30:12", status: "Gagal", percobaan: 5, pesan: "503 Service Unavailable — ERP tidak dapat dihubungi" },
  { id: "MSG-88229", arah: "Keluar", endpoint: "receipt.confirmed", ref: "ASN-2026-000038", waktu: "05/12/2026 09:12:44", status: "Mencoba ulang", percobaan: 2, pesan: "504 Gateway Timeout — percobaan berikut 15 menit" },
  { id: "MSG-88228", arah: "Masuk", endpoint: "POST /v1/inbound-orders", ref: "PO-2026-001882", waktu: "05/12/2026 08:55:30", status: "Berhasil", percobaan: 1, pesan: "201 Created" },
  { id: "MSG-88227", arah: "Masuk", endpoint: "POST /v1/outbound-orders", ref: "SO-ERP-0124", waktu: "05/12/2026 08:20:01", status: "Gagal", percobaan: 1, pesan: "400 Bad Request — SKU 'TLK-XXX-999' tidak dikenal (lines[1].sku)" },
  { id: "MSG-88226", arah: "Keluar", endpoint: "stock.snapshot", ref: "Harian 00:30", waktu: "05/12/2026 00:30:00", status: "Berhasil", percobaan: 1, pesan: "200 OK" },
]

export const auditLogs = [
  { waktu: "05/12/2026 09:44:10", user: "Sari (Admin Gudang)", perangkat: "Web · Chrome", entitas: "Penyesuaian ADJ-0052", aksi: "Ajukan", sebelum: "-", sesudah: "TLK-ONT-002 @A-01-02-01: 130 → 100" },
  { waktu: "05/12/2026 09:12:44", user: "Sistem", perangkat: "Server", entitas: "Stok SPR-GEL-008 / GL-2601", aksi: "Status otomatis", sebelum: "Tersedia", sesudah: "Kedaluwarsa" },
  { waktu: "05/12/2026 08:12:03", user: "Budi (Operator)", perangkat: "Handheld HH-07", entitas: "GRN ASN-2026-000041", aksi: "Terima", sebelum: "0", sesudah: "60 PCS TLK-RTR-001" },
  { waktu: "04/12/2026 17:02:19", user: "Rudi (Supervisor)", perangkat: "Web · Edge", entitas: "Penyesuaian ADJ-0050", aksi: "Setujui", sebelum: "Menunggu persetujuan", sesudah: "Disetujui" },
  { waktu: "04/12/2026 14:30:55", user: "Admin IT (Joko)", perangkat: "Web · Chrome", entitas: "Peran Operator", aksi: "Ubah hak akses", sebelum: "Putaway: -", sesudah: "Putaway: T" },
  { waktu: "04/12/2026 11:10:41", user: "Sari (Admin Gudang)", perangkat: "Web · Chrome", entitas: "Item TLK-ANT-010", aksi: "Nonaktifkan", sebelum: "Aktif", sesudah: "Nonaktif" },
]

export const users = [
  { nama: "Budi Santoso", peran: "Operator", gudang: "WH-JKT", status: "Aktif", mfa: false },
  { nama: "Andi Pratama", peran: "Operator", gudang: "WH-JKT", status: "Aktif", mfa: false },
  { nama: "Sari Wulandari", peran: "Admin gudang", gudang: "WH-JKT", status: "Aktif", mfa: false },
  { nama: "Rudi Hartono", peran: "Supervisor", gudang: "WH-JKT, WH-SBY", status: "Aktif", mfa: true },
  { nama: "Maya Kusuma", peran: "Manajer", gudang: "WH-JKT, WH-SBY", status: "Aktif", mfa: true },
  { nama: "Joko Widodo", peran: "Admin sistem / IT", gudang: "Semua", status: "Aktif", mfa: true },
  { nama: "Lina Marlina", peran: "Auditor", gudang: "Semua", status: "Terkunci", mfa: true },
]

// Matriks hak akses PRD bagian 14. B=lihat, T=kerjakan, A=ajukan, S=setujui, -=tidak ada
export const ROLES = ["Operator", "Admin gudang", "Supervisor", "Manajer", "Admin sistem / IT", "Auditor"] as const
export type Role = (typeof ROLES)[number]
export const accessMatrix: { aksi: string; v: string[] }[] = [
  { aksi: "Terima barang dengan scan", v: ["T", "T", "T", "B", "-", "B"] },
  { aksi: "Putaway dan pindah barang", v: ["T", "T", "T", "B", "-", "B"] },
  { aksi: "Picking dan packing", v: ["T", "T", "T", "B", "-", "B"] },
  { aksi: "Buat dan ubah order masuk dan keluar", v: ["-", "T", "T", "B", "-", "B"] },
  { aksi: "Batalkan order", v: ["-", "A", "S", "S", "-", "B"] },
  { aksi: "Terima di luar toleransi", v: ["-", "A", "S", "S", "-", "B"] },
  { aksi: "Penyesuaian stok", v: ["-", "A", "S (sampai ambang)", "S (semua)", "-", "B"] },
  { aksi: "Hold dan lepas hold stok", v: ["-", "A", "S", "S", "-", "B"] },
  { aksi: "Kerjakan cycle count", v: ["T", "T", "T", "B", "-", "B"] },
  { aksi: "Setujui selisih cycle count", v: ["-", "-", "S", "S", "-", "B"] },
  { aksi: "Kelola master data", v: ["-", "T", "B", "B", "B", "B"] },
  { aksi: "Impor data massal", v: ["-", "T", "-", "-", "T", "-"] },
  { aksi: "Lihat stok dan kartu stok", v: ["B", "B", "B", "B", "B", "B"] },
  { aksi: "Dashboard dan laporan", v: ["-", "B", "B", "B", "-", "B"] },
  { aksi: "Laporan produktivitas per petugas", v: ["-", "-", "B", "B", "-", "B"] },
  { aksi: "Log integrasi dan kirim ulang", v: ["-", "B", "B", "-", "T", "B"] },
  { aksi: "Pengaturan sistem dan penomoran", v: ["-", "-", "-", "-", "T", "B"] },
  { aksi: "Kelola pengguna dan peran", v: ["-", "-", "-", "-", "T", "B"] },
  { aksi: "Audit trail", v: ["-", "-", "-", "B", "B", "B"] },
  { aksi: "Penerimaan kargo per koli", v: ["T", "T", "T", "B", "-", "B"] },
  { aksi: "Kirim selisih berat ke CargoFlash", v: ["-", "T", "T", "B", "-", "B"] },
  { aksi: "Serah terima dan pengeluaran kargo", v: ["T", "T", "T", "B", "-", "B"] },
  { aksi: "Catat dan tutup kejadian kargo", v: ["T", "T", "T", "B", "-", "B"] },
]

export const notifications = [
  { id: "N-08", teks: "Penyesuaian ADJ-0052 (−30 unit) menunggu persetujuan manajer", waktu: "5 menit lalu", tone: "amber" as Tone },
  { id: "N-07", teks: "Tugas TSK-0917 berstatus Exception (short pick TLK-ONT-002)", waktu: "22 menit lalu", tone: "red" as Tone },
  { id: "N-12", teks: "Pesan shipment.confirmed SO-2026-000118 gagal setelah 5 percobaan", waktu: "40 menit lalu", tone: "red" as Tone },
  { id: "N-05", teks: "Order SO-2026-000122 berstatus Backorder (kurang 220 PCS)", waktu: "1 jam lalu", tone: "amber" as Tone },
  { id: "N-10", teks: "12 BOTOL SPR-GEL-008 lot GL-2601 telah kedaluwarsa", waktu: "2 jam lalu", tone: "gray" as Tone },
]

export const kpis = {
  hariIni: { masuk: 18, dikirim: 11, terlambat: 2, backorder: 3 },
  akurasiStok: 98.6, akurasiPicking: 99.3, dockToStock: 3.4, onTime: 94.5, fillRate: 97.1, utilisasi: 71.8,
}
export const throughput = [
  { hari: "Sen", masuk: 14, keluar: 12 }, { hari: "Sel", masuk: 18, keluar: 15 }, { hari: "Rab", masuk: 12, keluar: 19 },
  { hari: "Kam", masuk: 22, keluar: 17 }, { hari: "Jum", masuk: 16, keluar: 21 }, { hari: "Sab", masuk: 9, keluar: 11 }, { hari: "Min", masuk: 4, keluar: 5 },
]
export const accuracyTrend = [
  { bulan: "Jun", stok: 97.1, picking: 98.4 }, { bulan: "Jul", stok: 97.6, picking: 98.7 }, { bulan: "Agu", stok: 98.0, picking: 98.9 },
  { bulan: "Sep", stok: 98.2, picking: 99.0 }, { bulan: "Okt", stok: 98.4, picking: 99.2 }, { bulan: "Nov", stok: 98.6, picking: 99.3 },
]
export const productivity = [
  { petugas: "Andi", baris: 38 }, { petugas: "Citra", baris: 34 }, { petugas: "Budi", baris: 29 }, { petugas: "Dewi", baris: 24 }, { petugas: "Eko", baris: 21 },
]
export const reportCatalog = [
  ["R-01", "Posisi stok", "Per SKU, lokasi, lot, serial, status, pemilik"], ["R-02", "Kartu stok", "Seluruh transaksi satu SKU, saldo berjalan"],
  ["R-03", "Barang masuk dan keluar", "Jumlah per periode, SKU, dan dokumen"], ["R-04", "Umur stok dan kedaluwarsa", "Sisa umur simpan per lot"],
  ["R-05", "Stok minimum dan berlebih", "SKU di bawah minimum atau di atas maksimum"], ["R-06", "Status order masuk", "Menunggu, diterima sebagian, selesai, ditutup"],
  ["R-07", "Status order keluar", "Terbuka, terlambat, backorder, dikirim"], ["R-08", "Selisih penerimaan", "Kurang, lebih, rusak per supplier"],
  ["R-09", "Hasil cycle count dan opname", "Selisih per lokasi dan persetujuannya"], ["R-10", "Penyesuaian stok", "Alasan, nilai, pengaju, penyetuju"],
  ["R-11", "Produktivitas petugas", "Tugas dan baris per jam per petugas dan shift"], ["R-12", "Retur", "Alasan, SKU, pelanggan, supplier"],
  ["R-13", "Pelacakan nomor seri", "Seluruh jejak satu nomor seri"], ["R-14", "Utilisasi lokasi", "Lokasi terisi, kosong, terkunci per zona"],
  ["R-15", "Stok mati", "SKU tanpa gerakan lebih dari N hari"], ["R-16", "Log audit dan log integrasi", "Perubahan data dan pertukaran pesan"],
]
