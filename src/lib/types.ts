// Model data prototype — mengikuti kamus data PRD bagian 15 (disederhanakan untuk frontend-only)
export type Serial = { p: string; a: number; b: number; w: number } // rentang nomor seri: p + (a..b) lebar w
export type Uom = { uom: string; faktor: number; barcode: string }
export type Item = {
  sku: string; nama: string; kategori: string; merek: string; uom: string; uoms: Uom[]
  lot: boolean; exp: boolean; serial: boolean; minUmurPct: number
  aturan: "FIFO" | "FEFO" | "LIFO"; min: number; max: number; toleransi: number
  abc: "A" | "B" | "C"; zonaIzin: string[]; bahaya: boolean
  berat: number; panjang: number; lebar: number; tinggi: number; aktif: boolean
}
export type Location = {
  kode: string; zona: string; tipe: string; urutan: number; kapBerat: string; kapUnit: number
  terkunci: boolean; alasanKunci?: string; aktif: boolean
}
export type Partner = {
  kode: string; nama: string; tipe: "Supplier" | "Pelanggan" | "Kurir"; kontak: string; kota: string
  minUmurPct?: number; tungguLengkap?: boolean; noMixLot?: boolean; aktif: boolean
}
export type StockStatus = "Tersedia" | "Dialokasikan" | "Dalam proses" | "Karantina" | "Ditahan" | "Rusak" | "Kedaluwarsa"
export type StockRow = {
  id: string; sku: string; lokasi: string; lot: string; prod?: string; exp?: string; serial?: Serial
  qty: number; status: StockStatus; ref?: string; lpn?: string; tgl: string; alasan?: string
}
export type Tx = {
  id: string; waktu: string; jenis: string; sku: string; dari: string; ke: string; lot: string
  qty: number; delta: number; sebelum?: string; sesudah?: string; dok: string; user: string; alasan?: string; serial?: Serial
}

export type RcvLine = { sku: string; qty: number; lot: string; prod?: string; exp?: string; serial?: Serial; lpn?: string; rowId?: string }
export type Selisih = { sku: string; jenis: "Kurang" | "Lebih" | "Rusak" | "Salah barang"; qty: number; alasan: string }
export type Receipt = {
  id: string; waktu: string; user: string; qc: "Lulus" | "Karantina" | "Ditolak"
  status: "Menunggu persetujuan" | "Diposting" | "Dibatalkan" | "Ditolak"; lines: RcvLine[]; selisih: Selisih[]; blind?: boolean; catatan?: string
}
export type InboundLine = { sku: string; qty: number; uom: string; diterima: number }
export type Inbound = {
  id: string; ref: string; supplier: string; eta: string; status: string; sumber: "ERP" | "Manual"
  baris: InboundLine[]; receipts: Receipt[]
  checkin?: { plat: string; supir: string; tiba: string; selesai?: string }
  tutup?: { oleh: string; alasan: string }
}

export type Alloc = { rowId: string; lokasi: string; lot: string; exp?: string; qty: number }
export type OutLine = { sku: string; qty: number; uom: string; teralokasi: number; alloc: Alloc[]; dikirim: number }
export type Pkg = { id: string; isi: { sku: string; qty: number }[]; jenis: string; berat: number; ditutup: boolean; dimuat: boolean }
export type Outbound = {
  id: string; ref: string; pelanggan: string; prioritas: "Normal" | "Tinggi"; butuh: string; status: string; cutoff: string
  tungguLengkap: boolean; sebagian?: boolean; sebelumHold?: string; baris: OutLine[]; pkgs: Pkg[]
  pickedBy?: Record<string, number>
  sj?: { no: string; kurir: string; kendaraan: string; resi: string; bukti: string; waktu?: string }
  batalDiajukan?: { oleh: string; alasan: string }
}

export type TaskType = "Putaway" | "Picking" | "Pindah" | "Hitung" | "Replenishment"
export type Task = {
  id: string; tipe: TaskType; ref: string; status: string; petugas: string; dari: string; ke: string
  sku: string; lot: string; qty: number; qtyAktual: number; rowId?: string; prio: number; urutan: number
  mulai?: string; selesai?: string; catatan?: string
}
export type CountLine = { sku: string; lot: string; sistem: number; hitung?: number; hitung2?: number }
export type Count = {
  id: string; lingkup: string; lokasi: string[]; jenis: string; jadwal: string
  status: "Menunggu" | "Berjalan" | "Menunggu hitung ulang" | "Menunggu persetujuan" | "Selesai"
  petugas: string; petugas2?: string; lines: CountLine[]; pemicu?: string
}
export type Adjustment = {
  id: string; sku: string; lokasi: string; lot: string; sebelum: number; sesudah: number; selisih: number; alasan: string
  pengaju: string; status: "Menunggu persetujuan" | "Disetujui" | "Ditolak"; level: "Supervisor" | "Manajer"; ref?: string; rowId?: string; waktu: string
}
export type Rma = {
  id: string; ref: string; pelanggan: string; sku: string; qty: number; alasan: string
  status: "Menunggu" | "Diterima" | "Karantina" | "Selesai"; keputusan: string; kondisi?: string; rowId?: string
}
export type Msg = {
  id: string; arah: "Masuk" | "Keluar"; endpoint: string; ref: string; waktu: string
  status: "Berhasil" | "Mencoba ulang" | "Gagal"; percobaan: number; pesan: string; key: string; payload: string
  efek?: { jenis: "inbound-selesai" | "outbound-selesai"; id: string }
}
export type Audit = { waktu: string; user: string; perangkat: string; entitas: string; aksi: string; sebelum: string; sesudah: string }
export type Notif = { id: string; teks: string; waktu: string; tone: "gray" | "amber" | "red" | "blue"; kanal: string; peran: string[]; baca: boolean }
export type User = { nama: string; email: string; peran: string; gudang: string; status: "Aktif" | "Terkunci" | "Nonaktif"; mfa: boolean; gagal: number }
export type Settings = {
  toleransi: number; ambangUnit: number; ambangPct: number; recountPct: number; recountUnit: number
  cutoff: string; kedaluwarsaHari: number[]; fmtAsn: string; fmtSo: string; fmtGrn: string; fmtSj: string; mfaAdmin: boolean
  // kargo udara — asumsi awal, ganti setelah klien memberi angka resmi
  divisorVol: number; cutoffMenit: number; riskMenit: number; freeJam: number; tarifSimpanKgHari: number
}
