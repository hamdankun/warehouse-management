import type { Adjustment, Audit, Count, Inbound, Item, Location, Msg, Notif, Outbound, Partner, Rma, Serial, Settings, StockRow, Task, Tx, User } from "@/lib/types"

const sr = (p: string, a: number, b: number, w = 4): Serial => ({ p, a, b, w })
const ZA = "Zona A (Pick)", ZB = "Zona B (Cadangan)"
const base = { min: 0, max: 0, toleransi: 0, minUmurPct: 0, berat: 1, panjang: 30, lebar: 20, tinggi: 10, aktif: true, bahaya: false, zonaIzin: [ZA, ZB] }
const it = (o: Partial<Item> & Pick<Item, "sku" | "nama" | "kategori" | "merek" | "uom" | "uoms">): Item => ({ lot: false, exp: false, serial: false, aturan: "FIFO", abc: "B", ...base, ...o })

export const seedItems: Item[] = [
  it({ sku: "TLK-RTR-001", nama: "Router Wi-Fi 6 AX1800", kategori: "Perangkat Jaringan", merek: "NetCore", uom: "PCS", uoms: [{ uom: "PCS", faktor: 1, barcode: "8991234500011" }, { uom: "BOX", faktor: 10, barcode: "18991234500018" }], serial: true, min: 40, max: 400, abc: "A", berat: 0.6 }),
  it({ sku: "TLK-ONT-002", nama: "ONT Fiber GPON", kategori: "Perangkat Jaringan", merek: "FiberOne", uom: "PCS", uoms: [{ uom: "PCS", faktor: 1, barcode: "8991234500028" }, { uom: "BOX", faktor: 20, barcode: "18991234500025" }], serial: true, min: 100, max: 800, abc: "A", berat: 0.3 }),
  it({ sku: "TLK-SWT-003", nama: "Switch 24-Port Gigabit", kategori: "Perangkat Jaringan", merek: "NetCore", uom: "PCS", uoms: [{ uom: "PCS", faktor: 1, barcode: "8991234500035" }], serial: true, min: 15, max: 120, abc: "B", berat: 3 }),
  it({ sku: "TLK-CBL-004", nama: "Kabel UTP Cat6 305m", kategori: "Kabel", merek: "LinkPro", uom: "BOX", uoms: [{ uom: "BOX", faktor: 1, barcode: "8991234500042" }, { uom: "PALLET", faktor: 40, barcode: "18991234500049" }], lot: true, min: 50, max: 300, abc: "B", berat: 9 }),
  it({ sku: "TLK-PCH-005", nama: "Patch Cord LC-LC 3m", kategori: "Kabel", merek: "FiberOne", uom: "PCS", uoms: [{ uom: "PCS", faktor: 1, barcode: "8991234500059" }, { uom: "BOX", faktor: 50, barcode: "18991234500056" }], lot: true, min: 200, max: 1500, abc: "A", berat: 0.1 }),
  it({ sku: "SPR-BAT-006", nama: "Baterai Backup 12V 7Ah", kategori: "Suku Cadang", merek: "PowerMax", uom: "PCS", uoms: [{ uom: "PCS", faktor: 1, barcode: "8991234500066" }], lot: true, exp: true, aturan: "FEFO", min: 60, max: 400, abc: "B", minUmurPct: 50, berat: 2.2 }),
  it({ sku: "SPR-FAN-007", nama: "Kipas Pendingin Rack 120mm", kategori: "Suku Cadang", merek: "CoolAir", uom: "PCS", uoms: [{ uom: "PCS", faktor: 1, barcode: "8991234500073" }], min: 30, max: 200, abc: "C", berat: 0.4 }),
  it({ sku: "SPR-GEL-008", nama: "Gel Pembersih Konektor Fiber", kategori: "Consumable", merek: "FiberOne", uom: "BOTOL", uoms: [{ uom: "BOTOL", faktor: 1, barcode: "8991234500080" }, { uom: "BOX", faktor: 24, barcode: "18991234500087" }], lot: true, exp: true, aturan: "FEFO", min: 80, max: 400, abc: "C", bahaya: true, zonaIzin: [ZB], berat: 0.25 }),
  it({ sku: "SPR-SFP-009", nama: "Modul SFP+ 10G LR", kategori: "Perangkat Jaringan", merek: "OptiLink", uom: "PCS", uoms: [{ uom: "PCS", faktor: 1, barcode: "8991234500097" }], serial: true, min: 25, max: 150, abc: "A", berat: 0.05 }),
  it({ sku: "TLK-ANT-010", nama: "Antena Sektoral 5GHz", kategori: "Perangkat Radio", merek: "AirWave", uom: "PCS", uoms: [{ uom: "PCS", faktor: 1, barcode: "8991234500103" }], serial: true, aturan: "LIFO", min: 10, max: 60, aktif: false }),
]

const loc = (kode: string, zona: string, tipe: string, urutan: number, kapUnit: number, kapBerat: string, extra: Partial<Location> = {}): Location => ({ kode, zona, tipe, urutan, kapUnit, kapBerat, terkunci: false, aktif: true, ...extra })
export const seedLocations: Location[] = [
  loc("A-01-01-01", ZA, "Pick face", 101, 100, "500 kg"), loc("A-01-02-01", ZA, "Pick face", 102, 800, "500 kg"),
  loc("A-02-01-01", ZA, "Pick face", 201, 100, "500 kg", { terkunci: true, alasanKunci: "Sedang dihitung (CC-2026-0073)" }),
  loc("B-01-01-03", ZB, "Simpan", 301, 1000, "1.000 kg"), loc("B-02-04-02", ZB, "Simpan", 342, 1000, "1.000 kg"), loc("B-03-02-01", ZB, "Simpan", 351, 600, "1.000 kg"),
  loc("R-DOCK-01", "Penerimaan", "Penerimaan", 1, 2000, "5 pallet"), loc("QC-01", "Karantina", "Karantina", 900, 500, "10 pallet"),
  loc("RT-01", "Retur", "Retur", 910, 200, "10 pallet"), loc("DMG-01", "Rusak", "Rusak", 990, 100, "5 pallet"),
  loc("PACK-01", "Packing", "Staging", 940, 300, "8 pallet"), loc("S-STG-01", "Pengiriman", "Pengiriman", 950, 400, "8 pallet"),
]

const p = (kode: string, nama: string, tipe: Partner["tipe"], kontak: string, kota: string, e: Partial<Partner> = {}): Partner => ({ kode, nama, tipe, kontak, kota, aktif: true, ...e })
export const seedPartners: Partner[] = [
  p("SUP-001", "PT Nusantara Network Supply", "Supplier", "Rina · 0812-1111-2200", "Jakarta"), p("SUP-002", "PT FiberOne Indonesia", "Supplier", "Dedi · 0813-2222-3300", "Bandung"),
  p("SUP-003", "CV PowerMax Abadi", "Supplier", "Hesti · 0811-3333-4400", "Tangerang"),
  p("CUST-0045", "Garuda Telekomunikasi — Cabang Bandung", "Pelanggan", "Agus · 0857-4444-5500", "Bandung", { minUmurPct: 80 }),
  p("CUST-0051", "Garuda Telekomunikasi — Cabang Medan", "Pelanggan", "Sari · 0821-5555-6600", "Medan", { tungguLengkap: true, noMixLot: true }),
  p("CUST-0063", "PT Mitra Jaringan Utama", "Pelanggan", "Budi · 0812-6666-7700", "Surabaya"),
  p("KUR-01", "JNE Trucking", "Kurir", "Dispatcher · 021-5550100", "Jakarta"), p("KUR-02", "Lion Parcel Kargo", "Kurir", "Dispatcher · 021-5550200", "Jakarta"),
]
export const partnerRule = (x: Partner) => [x.minUmurPct ? `Sisa umur simpan min. ${x.minUmurPct}%` : "", x.tungguLengkap ? "Tunggu lengkap" : "", x.noMixLot ? "Lot tidak dicampur" : ""].filter(Boolean).join(" · ") || "-"

const row = (id: string, sku: string, lokasi: string, lot: string, qty: number, status: StockRow["status"], e: Partial<StockRow> = {}): StockRow => ({ id, sku, lokasi, lot, qty, status, tgl: "2026-11-10", ...e })
const SO = (n: number) => `SO-2026-000${n}`, ASN = (n: number) => `ASN-2026-0000${n}`
export const seedStock: StockRow[] = [
  row("s01", "TLK-RTR-001", "B-01-01-03", "-", 60, "Tersedia", { serial: sr("SN-R1-", 1, 60) }),
  row("s02", "TLK-RTR-001", "A-01-01-01", "-", 25, "Tersedia", { serial: sr("SN-R1-", 61, 85), tgl: "2026-11-12" }),
  row("s03", "TLK-ONT-002", "R-DOCK-01", "-", 180, "Dalam proses", { serial: sr("SN-O2-", 1000, 1179), ref: ASN(40), tgl: "2026-12-05" }),
  row("s04", "TLK-ONT-002", "A-01-02-01", "-", 30, "Tersedia", { serial: sr("SN-O2-", 800, 829), tgl: "2026-11-08" }),
  row("s05", "TLK-ONT-002", "A-01-02-01", "-", 100, "Dialokasikan", { serial: sr("SN-O2-", 830, 929), ref: SO(122), tgl: "2026-11-08" }),
  row("s06", "TLK-SWT-003", "A-01-01-01", "-", 24, "Tersedia", { serial: sr("SN-S3-", 100, 123) }),
  row("s07", "TLK-SWT-003", "A-01-01-01", "-", 6, "Dialokasikan", { serial: sr("SN-S3-", 124, 129), ref: SO(120) }),
  row("s08", "TLK-SWT-003", "DMG-01", "-", 1, "Rusak", { serial: sr("SN-S3-", 99, 99), alasan: "Rusak saat bongkar" }),
  row("s09", "TLK-CBL-004", "B-03-02-01", "UTP-2608", 70, "Tersedia", { tgl: "2026-11-02" }),
  row("s10", "TLK-PCH-005", "A-01-02-01", "LOT-2610-B", 200, "Tersedia", { tgl: "2026-11-15" }),
  row("s11", "TLK-PCH-005", "R-DOCK-01", "LOT-2611-A", 500, "Dalam proses", { ref: ASN(40), tgl: "2026-12-05" }),
  row("s12", "TLK-PCH-005", "S-STG-01", "LOT-2610-B", 100, "Dialokasikan", { ref: SO(119), tgl: "2026-11-15" }),
  row("s13", "SPR-BAT-006", "B-02-04-02", "BT-2606", 30, "Dialokasikan", { prod: "2026-02-10", exp: "2027-02-10", ref: SO(121), tgl: "2026-06-20" }),
  row("s13b", "SPR-BAT-006", "B-02-04-02", "BT-2608", 10, "Dialokasikan", { prod: "2026-08-15", exp: "2027-08-15", ref: SO(121), tgl: "2026-09-02" }),
  row("s14", "SPR-BAT-006", "B-02-04-02", "BT-2608", 50, "Tersedia", { prod: "2026-08-15", exp: "2027-08-15", tgl: "2026-09-02" }),
  row("s15", "SPR-BAT-006", "QC-01", "BT-2610", 150, "Karantina", { prod: "2026-10-20", exp: "2027-10-20", ref: ASN(39), tgl: "2026-12-04" }),
  row("s16", "SPR-FAN-007", "A-01-02-01", "-", 18, "Tersedia"),
  row("s17", "SPR-GEL-008", "B-03-02-01", "GL-2609", 160, "Tersedia", { prod: "2026-09-20", exp: "2027-03-20", tgl: "2026-12-02" }),
  row("s18", "SPR-GEL-008", "B-03-02-01", "GL-2610", 25, "Tersedia", { prod: "2026-07-04", exp: "2027-01-04", tgl: "2026-10-01" }),
  row("s19", "SPR-GEL-008", "DMG-01", "GL-2601", 12, "Kedaluwarsa", { prod: "2025-12-01", exp: "2026-12-01", tgl: "2026-01-10" }),
  row("s20", "SPR-SFP-009", "A-01-01-01", "-", 10, "Tersedia", { serial: sr("SN-P9-", 21, 30) }),
  row("s21", "SPR-SFP-009", "A-01-01-01", "-", 20, "Dialokasikan", { serial: sr("SN-P9-", 1, 20), ref: SO(122) }),
  row("s22", "TLK-RTR-001", "RT-01", "-", 1, "Karantina", { serial: sr("SN-R1-", 2, 2), ref: "RMA-2026-0013", tgl: "2026-12-03" }),
]

// Kartu stok awal: Saldo awal / Terima per baris stok, ditambah riwayat kirim yang sudah selesai
const grnOf: Record<string, string> = { s03: "GRN-2026-000012", s11: "GRN-2026-000012", s15: "GRN-2026-000011", s22: "RMA-2026-0013" }
export function seedTx(): Tx[] {
  let n = 0
  const t = (o: Omit<Tx, "id">): Tx => ({ id: `tx${String(++n).padStart(4, "0")}`, ...o })
  const out: Tx[] = seedStock.map((r) => t({ waktu: `${r.tgl}T08:00:00`, jenis: grnOf[r.id] ? (r.id === "s22" ? "Retur" : "Terima") : "Saldo awal", sku: r.sku, dari: "-", ke: r.lokasi, lot: r.lot, qty: r.qty, delta: r.qty, sesudah: r.status, dok: grnOf[r.id] ?? "Saldo awal", user: grnOf[r.id] ? "Budi Santoso" : "Migrasi", serial: r.serial }))
  const shipped = (sku: string, qty: number, dok: string, lokasi: string, waktu: string) => { out.push(t({ waktu: "2026-11-01T08:00:00", jenis: "Saldo awal", sku, dari: "-", ke: lokasi, lot: "-", qty, delta: qty, dok: "Saldo awal", user: "Migrasi" })); out.push(t({ waktu, jenis: "Kirim", sku, dari: "S-STG-01", ke: "-", lot: "-", qty: -qty, delta: -qty, dok, user: "Andi Pratama" })) }
  shipped("SPR-FAN-007", 20, SO(118), "A-01-02-01", "2026-12-04T15:40:00")
  shipped("TLK-CBL-004", 10, SO(117), "B-03-02-01", "2026-12-03T14:10:00")
  out.push(t({ waktu: "2026-12-04T10:05:00", jenis: "Pindah", sku: "TLK-RTR-001", dari: "B-01-01-03", ke: "A-01-01-01", lot: "-", qty: 20, delta: 0, dok: "TSK-0919", user: "Citra Dewi" }))
  return out
}

const L = (sku: string, qty: number, uom: string, diterima = 0) => ({ sku, qty, uom, diterima })
export const seedInbound: Inbound[] = [
  { id: ASN(41), ref: "PO-2026-001882", supplier: "PT Nusantara Network Supply", eta: "2026-12-05", status: "Menunggu", sumber: "ERP", baris: [L("TLK-RTR-001", 120, "PCS"), L("TLK-SWT-003", 30, "PCS")], receipts: [] },
  { id: ASN(40), ref: "PO-2026-001875", supplier: "PT FiberOne Indonesia", eta: "2026-12-05", status: "Sedang diterima", sumber: "ERP", baris: [L("TLK-ONT-002", 300, "PCS", 180), L("TLK-PCH-005", 500, "PCS", 500)],
    checkin: { plat: "B 9123 XY", supir: "Slamet", tiba: "2026-12-05T07:40:00", selesai: "2026-12-05T08:25:00" },
    receipts: [{ id: "GRN-2026-000012", waktu: "2026-12-05T08:12:00", user: "Budi Santoso", qc: "Lulus", status: "Diposting", selisih: [], lines: [{ sku: "TLK-ONT-002", qty: 180, lot: "-", serial: sr("SN-O2-", 1000, 1179), rowId: "s03" }, { sku: "TLK-PCH-005", qty: 500, lot: "LOT-2611-A", rowId: "s11" }] }] },
  { id: ASN(39), ref: "PO-2026-001860", supplier: "CV PowerMax Abadi", eta: "2026-12-04", status: "Diterima sebagian", sumber: "ERP", baris: [L("SPR-BAT-006", 200, "PCS", 150)],
    receipts: [{ id: "GRN-2026-000011", waktu: "2026-12-04T14:20:00", user: "Budi Santoso", qc: "Karantina", status: "Diposting", selisih: [{ sku: "SPR-BAT-006", jenis: "Kurang", qty: 50, alasan: "Sisa kiriman menyusul" }], lines: [{ sku: "SPR-BAT-006", qty: 150, lot: "BT-2610", prod: "2026-10-20", exp: "2027-10-20", rowId: "s15" }] }] },
  { id: ASN(38), ref: "PO-2026-001851", supplier: "PT FiberOne Indonesia", eta: "2026-12-03", status: "Selesai", sumber: "ERP", baris: [L("SPR-GEL-008", 160, "BOTOL", 160)], receipts: [{ id: "GRN-2026-000010", waktu: "2026-12-03T10:00:00", user: "Budi Santoso", qc: "Lulus", status: "Diposting", selisih: [], lines: [{ sku: "SPR-GEL-008", qty: 160, lot: "GL-2609", prod: "2026-09-20", exp: "2027-03-20", rowId: "s17" }] }] },
  { id: ASN(37), ref: "PO-2026-001840", supplier: "PT Nusantara Network Supply", eta: "2026-12-02", status: "Selesai", sumber: "ERP", baris: [L("TLK-CBL-004", 80, "BOX", 80)], receipts: [{ id: "GRN-2026-000009", waktu: "2026-12-02T09:30:00", user: "Budi Santoso", qc: "Lulus", status: "Diposting", selisih: [], lines: [{ sku: "TLK-CBL-004", qty: 80, lot: "UTP-2608", rowId: "s09" }] }] },
  { id: ASN(36), ref: "-", supplier: "PT Nusantara Network Supply", eta: "2026-12-06", status: "Draft", sumber: "Manual", baris: [L("SPR-SFP-009", 50, "PCS")], receipts: [] },
]

const ol = (sku: string, qty: number, uom: string, teralokasi = 0, alloc: Outbound["baris"][number]["alloc"] = [], dikirim = 0) => ({ sku, qty, uom, teralokasi, alloc, dikirim })
const out = (id: string, pelanggan: string, status: string, butuh: string, baris: Outbound["baris"], e: Partial<Outbound> = {}): Outbound => ({ id, ref: id.replace("SO-2026-000", "SO-ERP-0"), pelanggan, prioritas: "Normal", butuh, status, cutoff: "15:00", tungguLengkap: false, baris, pkgs: [], ...e })
const BDG = "Garuda Telekomunikasi — Cabang Bandung", MDN = "Garuda Telekomunikasi — Cabang Medan", MJU = "PT Mitra Jaringan Utama"
export const seedOutbound: Outbound[] = [
  out(SO(123), BDG, "Baru", "2026-12-10", [ol("TLK-RTR-001", 24, "PCS"), ol("TLK-CBL-004", 2, "BOX")]),
  out(SO(122), MDN, "Backorder", "2026-12-08", [ol("TLK-ONT-002", 400, "PCS", 100, [{ rowId: "s05", lokasi: "A-01-02-01", lot: "-", qty: 100 }]), ol("SPR-SFP-009", 20, "PCS", 20, [{ rowId: "s21", lokasi: "A-01-01-01", lot: "-", qty: 20 }])], { prioritas: "Tinggi", tungguLengkap: true }),
  out(SO(121), MJU, "Dialokasikan", "2026-12-07", [ol("SPR-BAT-006", 40, "PCS", 40, [{ rowId: "s13", lokasi: "B-02-04-02", lot: "BT-2606", exp: "2027-02-10", qty: 30 }, { rowId: "s13b", lokasi: "B-02-04-02", lot: "BT-2608", exp: "2027-08-15", qty: 10 }])]),
  out(SO(120), BDG, "Sedang picking", "2026-12-06", [ol("TLK-SWT-003", 6, "PCS", 6, [{ rowId: "s07", lokasi: "A-01-01-01", lot: "-", qty: 6 }])]),
  out(SO(119), MJU, "Siap kirim", "2026-12-06", [ol("TLK-PCH-005", 100, "PCS", 100, [{ rowId: "s12", lokasi: "S-STG-01", lot: "LOT-2610-B", qty: 100 }])], { pkgs: [{ id: "PKG-0119-1", isi: [{ sku: "TLK-PCH-005", qty: 100 }], jenis: "Karton L", berat: 12, ditutup: true, dimuat: false }], sj: { no: "SJ-2026-000087", kurir: "KUR-01", kendaraan: "", resi: "", bukti: "" } }),
  out(SO(118), MDN, "Dikirim", "2026-12-04", [ol("SPR-FAN-007", 20, "PCS", 20, [], 20)], { sj: { no: "SJ-2026-000086", kurir: "KUR-01", kendaraan: "B 9001 CD", resi: "JNE-8801", bukti: "Foto", waktu: "2026-12-04T15:40:00" } }),
  out(SO(117), MJU, "Selesai", "2026-12-03", [ol("TLK-CBL-004", 10, "BOX", 10, [], 10)]),
  out(SO(110), BDG, "Selesai", "2026-11-28", [ol("TLK-RTR-001", 5, "PCS", 5, [], 5)]),
  out(SO(104), MDN, "Selesai", "2026-11-20", [ol("SPR-SFP-009", 10, "PCS", 10, [], 10)]),
]

const tk = (id: string, tipe: Task["tipe"], ref: string, status: string, petugas: string, dari: string, ke: string, sku: string, lot: string, qty: number, e: Partial<Task> = {}): Task => ({ id, tipe, ref, status, petugas, dari, ke, sku, lot, qty, qtyAktual: status === "Selesai" ? qty : 0, prio: 2, urutan: 0, ...e })
export const seedTasks: Task[] = [
  tk("TSK-0912", "Picking", SO(120), "Berjalan", "Andi", "A-01-01-01", "PACK-01", "TLK-SWT-003", "-", 6, { rowId: "s07", urutan: 101, prio: 1, mulai: "2026-12-05T09:05:00" }),
  tk("TSK-0913", "Picking", SO(121), "Exception", "Budi", "B-02-04-02", "PACK-01", "SPR-BAT-006", "BT-2606", 30, { rowId: "s13", urutan: 342, qtyAktual: 22, catatan: "Barang tidak ketemu: hanya 22 unit di rak", mulai: "2026-12-05T08:50:00" }),
  tk("TSK-0914", "Putaway", ASN(40), "Ditugaskan", "Budi", "R-DOCK-01", "B-01-01-03", "TLK-ONT-002", "-", 180, { rowId: "s03", urutan: 1 }),
  tk("TSK-0915", "Putaway", ASN(40), "Menunggu", "-", "R-DOCK-01", "B-01-01-03", "TLK-PCH-005", "LOT-2611-A", 500, { rowId: "s11", urutan: 1 }),
  tk("TSK-0916", "Replenishment", "-", "Ditugaskan", "Citra", "B-01-01-03", "A-01-01-01", "TLK-RTR-001", "-", 20, { rowId: "s01", urutan: 301 }),
  tk("TSK-0917", "Hitung", "CC-2026-0071", "Selesai", "Citra", "B-02-04-02", "-", "SPR-BAT-006", "BT-2608", 0, { urutan: 342 }),
  tk("TSK-0918", "Hitung", "CC-2026-0073", "Berjalan", "Citra", "A-02-01-01", "-", "-", "-", 0, { urutan: 201, mulai: "2026-12-05T09:20:00" }),
  tk("TSK-0919", "Pindah", "-", "Selesai", "Citra", "B-01-01-03", "A-01-01-01", "TLK-RTR-001", "-", 20, { urutan: 301, mulai: "2026-12-04T09:50:00", selesai: "2026-12-04T10:05:00" }),
  tk("TSK-0920", "Picking", SO(119), "Selesai", "Citra", "A-01-02-01", "PACK-01", "TLK-PCH-005", "LOT-2610-B", 100, { urutan: 102, mulai: "2026-12-05T08:10:00", selesai: "2026-12-05T08:45:00" }),
  tk("TSK-0921", "Hitung", "CC-2026-0072", "Menunggu", "-", "B-01-01-03", "-", "TLK-RTR-001", "-", 0, { urutan: 301 }),
]

export const seedCounts: Count[] = [
  { id: "CC-2026-0073", lingkup: "Lokasi A-02-01-01", lokasi: ["A-02-01-01"], jenis: "Dipicu lokasi kosong (FR-CC-08)", jadwal: "Sekali", status: "Berjalan", petugas: "Citra", lines: [], pemicu: "Lokasi kosong disarankan putaway" },
  { id: "CC-2026-0072", lingkup: "Lokasi B-01-01-03", lokasi: ["B-01-01-03"], jenis: "Cycle count (ABC-A)", jadwal: "Mingguan", status: "Menunggu", petugas: "-", lines: [{ sku: "TLK-RTR-001", lot: "-", sistem: 60 }] },
  { id: "CC-2026-0071", lingkup: "Lokasi B-02-04-02", lokasi: ["B-02-04-02"], jenis: "Dipicu short pick", jadwal: "Sekali", status: "Menunggu persetujuan", petugas: "Citra", pemicu: "Short pick TSK-0913", lines: [{ sku: "SPR-BAT-006", lot: "BT-2608", sistem: 60, hitung: 52, hitung2: 52 }] },
  { id: "CC-2026-0070", lingkup: "Zona A (Pick)", lokasi: ["A-01-01-01", "A-01-02-01"], jenis: "Cycle count (ABC-A)", jadwal: "Mingguan", status: "Selesai", petugas: "Citra", lines: [{ sku: "TLK-RTR-001", lot: "-", sistem: 25, hitung: 25 }, { sku: "SPR-FAN-007", lot: "-", sistem: 18, hitung: 18 }] },
  { id: "CC-2026-0069", lingkup: "Zona B (Cadangan)", lokasi: ["B-01-01-03", "B-03-02-01"], jenis: "Stock opname penuh", jadwal: "Sekali", status: "Selesai", petugas: "Tim opname", lines: [{ sku: "TLK-CBL-004", lot: "UTP-2608", sistem: 74, hitung: 70 }, { sku: "TLK-RTR-001", lot: "-", sistem: 60, hitung: 60 }] },
]

export const seedAdjustments: Adjustment[] = [
  { id: "ADJ-2026-000052", sku: "TLK-ONT-002", lokasi: "A-01-02-01", lot: "-", sebelum: 130, sesudah: 100, selisih: -30, alasan: "Unit hilang ditemukan saat audit internal", pengaju: "Sari Wulandari", status: "Menunggu persetujuan", level: "Manajer", rowId: "s04", waktu: "2026-12-05T09:44:00" },
  { id: "ADJ-2026-000051", sku: "SPR-BAT-006", lokasi: "B-02-04-02", lot: "BT-2608", sebelum: 60, sesudah: 52, selisih: -8, alasan: "Selisih cycle count CC-2026-0071", pengaju: "Sari Wulandari", status: "Menunggu persetujuan", level: "Supervisor", ref: "CC-2026-0071", rowId: "s14", waktu: "2026-12-05T09:30:00" },
  { id: "ADJ-2026-000050", sku: "TLK-CBL-004", lokasi: "B-03-02-01", lot: "UTP-2608", sebelum: 68, sesudah: 70, selisih: 2, alasan: "Salah catat saat penerimaan", pengaju: "Sari Wulandari", status: "Disetujui", level: "Supervisor", waktu: "2026-12-04T16:50:00" },
  { id: "ADJ-2026-000049", sku: "SPR-GEL-008", lokasi: "DMG-01", lot: "GL-2601", sebelum: 15, sesudah: 12, selisih: -3, alasan: "Botol bocor", pengaju: "Sari Wulandari", status: "Ditolak", level: "Supervisor", waktu: "2026-12-03T11:00:00" },
]
export const seedReturns: Rma[] = [
  { id: "RMA-2026-0014", ref: SO(117), pelanggan: MJU, sku: "TLK-CBL-004", qty: 2, alasan: "Kemasan rusak", status: "Menunggu", keputusan: "-" },
  { id: "RMA-2026-0013", ref: SO(110), pelanggan: BDG, sku: "TLK-RTR-001", qty: 1, alasan: "Tidak menyala (DOA)", status: "Karantina", keputusan: "Menunggu pemeriksaan", rowId: "s22" },
  { id: "RMA-2026-0012", ref: SO(104), pelanggan: MDN, sku: "SPR-SFP-009", qty: 3, alasan: "Salah kirim", status: "Selesai", keputusan: "Kembali ke stok" },
]

const msg = (id: string, arah: Msg["arah"], endpoint: string, ref: string, waktu: string, status: Msg["status"], percobaan: number, pesan: string, payload: object, efek?: Msg["efek"]): Msg => ({ id, arah, endpoint, ref, waktu, status, percobaan, pesan, key: `7c1b2e4a-0d3f-4a58-9f1e-${id.slice(4).padStart(12, "0")}`, payload: JSON.stringify(payload, null, 2), efek })
export const seedMsgs: Msg[] = [
  msg("MSG-88231", "Masuk", "POST /v1/outbound-orders", "SO-ERP-0123", "2026-12-05T09:41:07", "Berhasil", 1, "201 Created", { ref_erp: "SO-ERP-0123", customer: "CUST-0045", lines: [{ sku: "TLK-RTR-001", qty: 24, uom: "PCS" }, { sku: "TLK-CBL-004", qty: 2, uom: "BOX" }] }),
  msg("MSG-88230", "Keluar", "shipment.confirmed", SO(118), "2026-12-05T09:30:12", "Gagal", 5, "503 Service Unavailable — ERP tidak dapat dihubungi", { event: "shipment.confirmed", order: SO(118), sj: "SJ-2026-000086", kurir: "KUR-01", resi: "JNE-8801", lines: [{ sku: "SPR-FAN-007", qty: 20 }] }, { jenis: "outbound-selesai", id: SO(118) }),
  msg("MSG-88229", "Keluar", "receipt.confirmed", ASN(38), "2026-12-05T09:12:44", "Mencoba ulang", 2, "504 Gateway Timeout — percobaan berikut 15 menit", { event: "receipt.confirmed", grn: "GRN-2026-000010", po: "PO-2026-001851", lines: [{ sku: "SPR-GEL-008", qty: 160, lot: "GL-2609" }] }),
  msg("MSG-88228", "Masuk", "POST /v1/inbound-orders", "PO-2026-001882", "2026-12-05T08:55:30", "Berhasil", 1, "201 Created", { ref_erp: "PO-2026-001882", supplier: "SUP-001", lines: [{ sku: "TLK-RTR-001", qty: 120 }, { sku: "TLK-SWT-003", qty: 30 }] }),
  msg("MSG-88227", "Masuk", "POST /v1/outbound-orders", "SO-ERP-0124", "2026-12-05T08:20:01", "Gagal", 1, "400 Bad Request — SKU 'TLK-XXX-999' tidak dikenal (lines[1].sku)", { ref_erp: "SO-ERP-0124", lines: [{ sku: "TLK-XXX-999", qty: 5 }] }),
  msg("MSG-88226", "Keluar", "stock.snapshot", "Harian 00:30", "2026-12-05T00:30:00", "Berhasil", 1, "200 OK", { event: "stock.snapshot", total_sku: 10 }),
]

export const seedAudit: Audit[] = [
  { waktu: "2026-12-05T09:44:10", user: "Sari Wulandari", perangkat: "Web · Chrome", entitas: "Penyesuaian ADJ-2026-000052", aksi: "Ajukan", sebelum: "-", sesudah: "TLK-ONT-002 @A-01-02-01: 130 → 100" },
  { waktu: "2026-12-05T09:12:44", user: "Sistem", perangkat: "Server", entitas: "Stok SPR-GEL-008 / GL-2601", aksi: "Status otomatis", sebelum: "Tersedia", sesudah: "Kedaluwarsa" },
  { waktu: "2026-12-05T08:12:03", user: "Budi Santoso", perangkat: "Handheld HH-07", entitas: "GRN-2026-000012", aksi: "Terima", sebelum: "0", sesudah: "180 PCS TLK-ONT-002; 500 PCS TLK-PCH-005" },
  { waktu: "2026-12-04T17:02:19", user: "Rudi Hartono", perangkat: "Web · Edge", entitas: "Penyesuaian ADJ-2026-000050", aksi: "Setujui", sebelum: "Menunggu persetujuan", sesudah: "Disetujui" },
  { waktu: "2026-12-04T14:30:55", user: "Joko Widodo", perangkat: "Web · Chrome", entitas: "Peran Operator", aksi: "Ubah hak akses", sebelum: "Putaway: -", sesudah: "Putaway: T" },
  { waktu: "2026-12-04T11:10:41", user: "Sari Wulandari", perangkat: "Web · Chrome", entitas: "Item TLK-ANT-010", aksi: "Nonaktifkan", sebelum: "Aktif", sesudah: "Nonaktif" },
]
const n = (id: string, teks: string, waktu: string, tone: Notif["tone"], kanal: string, peran: string[]): Notif => ({ id, teks, waktu, tone, kanal, peran, baca: false })
export const seedNotifs: Notif[] = [
  n("N-08", "Penyesuaian ADJ-2026-000052 (−30 unit) menunggu persetujuan manajer", "2026-12-05T09:44:00", "amber", "Aplikasi, email", ["Manajer"]),
  n("N-08", "Penyesuaian ADJ-2026-000051 (−8 unit) menunggu persetujuan supervisor", "2026-12-05T09:30:00", "amber", "Aplikasi, email", ["Supervisor", "Manajer"]),
  n("N-07", "Tugas TSK-0913 berstatus Exception (short pick SPR-BAT-006)", "2026-12-05T09:22:00", "red", "Aplikasi", ["Supervisor"]),
  n("N-12", "Pesan shipment.confirmed SO-2026-000118 gagal setelah 5 percobaan", "2026-12-05T09:05:00", "red", "Aplikasi, email", ["Admin sistem / IT"]),
  n("N-05", "Order SO-2026-000122 berstatus Backorder (kurang 300 PCS ONT)", "2026-12-05T08:30:00", "amber", "Aplikasi, email ringkasan harian", ["Admin gudang"]),
  n("N-10", "Stok mendekati kedaluwarsa: GL-2610 (30 hari)", "2026-12-05T06:00:00", "gray", "Aplikasi, email mingguan", ["Admin gudang", "Manajer"]),
  n("N-09", "Stok di bawah minimum: SPR-FAN-007, TLK-ONT-002", "2026-12-05T06:00:00", "gray", "Aplikasi, email harian", ["Admin gudang"]),
]

const u = (nama: string, email: string, peran: string, gudang = "WH-JKT", extra: Partial<User> = {}): User => ({ nama, email: `${email}@garuda.test`, peran, gudang, status: "Aktif", mfa: false, gagal: 0, ...extra })
export const seedUsers: User[] = [
  u("Budi Santoso", "budi", "Operator"), u("Andi Pratama", "andi", "Operator"), u("Citra Dewi", "citra", "Operator"), u("Dewi Lestari", "dewi", "Operator"),
  u("Eko Prasetyo", "eko", "Operator", "WH-JKT", { status: "Terkunci", gagal: 5 }),
  u("Sari Wulandari", "sari", "Admin gudang"), u("Rudi Hartono", "rudi", "Supervisor", "WH-JKT, WH-SBY", { mfa: true }),
  u("Maya Kusuma", "maya", "Manajer", "WH-JKT, WH-SBY", { mfa: true }), u("Joko Widodo", "joko", "Admin sistem / IT", "Semua", { mfa: true }), u("Lina Marlina", "lina", "Auditor", "Semua", { mfa: true }),
]
export const seedSettings: Settings = {
  toleransi: 0, ambangUnit: 10, ambangPct: 1, recountPct: 2, recountUnit: 5, cutoff: "15:00", kedaluwarsaHari: [30, 60, 90],
  fmtAsn: "ASN-{YYYY}-{000000}", fmtSo: "SO-{YYYY}-{000000}", fmtGrn: "GRN-{YYYY}-{000000}", fmtSj: "SJ-{YYYY}-{000000}", mfaAdmin: true,
  divisorVol: 6000, cutoffMenit: 180, riskMenit: 60, freeJam: 24, tarifSimpanKgHari: 500,
}
