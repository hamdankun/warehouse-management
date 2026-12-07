import { TODAY, addDays } from "@/lib/clock"
import { defaultZone, type Awb, type CargoException, type Commodity, type Flight, type Piece, type Uld } from "@/lib/cargo-types"

const at = (hhmm: string, dayOffset = 0) => `${addDays(TODAY, dayOffset)}T${hhmm}:00`
const pcs = (awb: string, n: number, kg: number, p: number, l: number, t: number, k: Commodity, when: string, nPieces = n): Piece[] =>
  Array.from({ length: nPieces }, (_, i) => ({ id: `${awb}-P${String(i + 1).padStart(2, "0")}`, awb, kg, p, l, t, foto: [], zona: defaultZone(k), waktu: when }))

// Penerbangan keluar dari CGK: cut-off = berangkat − 180 menit (asumsi, dapat diatur di Pengaturan)
export const seedFlights: Flight[] = [
  { kode: "GA 880", asal: "CGK", tujuan: "SIN", berangkat: at("12:30"), cutoff: at("09:30"), status: "Terjadwal" },
  { kode: "GA 402", asal: "CGK", tujuan: "DPS", berangkat: at("14:00"), cutoff: at("11:00"), status: "Terjadwal" },
  { kode: "GA 307", asal: "CGK", tujuan: "UPG", berangkat: at("16:15"), cutoff: at("13:15"), status: "Terjadwal" },
  { kode: "GA 150", asal: "CGK", tujuan: "KNO", berangkat: at("19:40"), cutoff: at("16:40"), status: "Terjadwal" },
  { kode: "GA 401", asal: "DPS", tujuan: "CGK", berangkat: at("05:10"), cutoff: at("02:10"), status: "Berangkat" },
  { kode: "GA 881", asal: "SIN", tujuan: "CGK", berangkat: at("05:45"), cutoff: at("02:45"), status: "Berangkat" },
]

const A = { a1: "126-12345675", a2: "126-23456786", a3: "126-34567890", a4: "126-45678905", a5: "126-56789014", a6: "126-67890126", a7: "126-78901233", a8: "126-89012346", a9: "126-90123456" }
const base = (no: string, o: Partial<Awb> & Pick<Awb, "asal" | "tujuan" | "flight" | "komoditas" | "agen" | "konsignee" | "koliTotal" | "beratDeklarasi" | "status">): Awb => ({ no, dokumen: [], pieces: [], ...o })

export const seedAwbs: Awb[] = [
  base(A.a1, { asal: "CGK", tujuan: "DPS", flight: "GA 402", komoditas: "GEN", agen: "PT Cargo Prima", konsignee: "CV Bali Mart", koliTotal: 10, beratDeklarasi: 100, status: "Menunggu" }),
  base(A.a2, { asal: "CGK", tujuan: "DPS", flight: "GA 402", komoditas: "GEN", agen: "PT Cargo Prima", konsignee: "PT Dewata Retail", koliTotal: 10, beratDeklarasi: 150, status: "Diterima sebagian", diterimaPada: at("08:15"), pieces: pcs(A.a2, 10, 15, 40, 30, 30, "GEN", at("08:15"), 9) }),
  // selisih berat: deklarasi 60 kg, aktual 60 kg tetapi volumetrik 120 kg → tertagih 120 kg
  base(A.a3, { asal: "CGK", tujuan: "SIN", flight: "GA 880", komoditas: "PER", agen: "PT Fresh Logistik", konsignee: "SG Fresh Pte", koliTotal: 6, beratDeklarasi: 60, status: "Diterima", dokumen: ["Dokumen lengkap sebelum penanganan"], diterimaPada: at("07:00", -1), pieces: pcs(A.a3, 6, 10, 60, 50, 40, "PER", at("07:00", -1)) }),
  base(A.a4, { asal: "CGK", tujuan: "UPG", flight: "GA 307", komoditas: "DGR", agen: "PT Kimia Nusantara", konsignee: "PT Makassar Kimia", koliTotal: 4, beratDeklarasi: 40, status: "Menunggu", dokumen: ["Shipper's Declaration"] }),
  base(A.a5, { asal: "CGK", tujuan: "KNO", flight: "GA 150", komoditas: "VAL", agen: "PT Aman Kargo", konsignee: "Toko Emas Medan", koliTotal: 2, beratDeklarasi: 5, status: "Diterima", dokumen: ["Catatan khusus valuables pada AWB"], diterimaPada: at("10:20"), pieces: pcs(A.a5, 2, 2.5, 20, 15, 10, "VAL", at("10:20")) }),
  base(A.a6, { asal: "CGK", tujuan: "SIN", flight: "GA 880", komoditas: "AVI", agen: "PT Satwa Cargo", konsignee: "SG Pet Care", koliTotal: 1, beratDeklarasi: 12, status: "Menunggu" }),
  base(A.a7, { asal: "DPS", tujuan: "CGK", flight: "GA 401", komoditas: "GEN", agen: "PT Cargo Prima", konsignee: "PT Jaya Mandiri", koliTotal: 5, beratDeklarasi: 50, status: "Tiba", diterimaPada: at("06:30"), pieces: pcs(A.a7, 5, 10, 40, 30, 20, "GEN", at("06:30")) }),
  // dimensi belum diisi pada satu koli → lencana "Dimensi belum diisi"
  base(A.a8, { asal: "CGK", tujuan: "DPS", flight: "GA 402", komoditas: "GEN", agen: "PT Cargo Prima", konsignee: "CV Bali Mart", koliTotal: 3, beratDeklarasi: 30, status: "Diterima", diterimaPada: at("09:05"), pieces: [...pcs(A.a8, 2, 10, 40, 30, 20, "GEN", at("09:05")), { id: `${A.a8}-P03`, awb: A.a8, kg: 10, p: 0, l: 0, t: 0, foto: [], zona: "Gudang Umum", waktu: at("09:05") }] }),
  base(A.a9, { asal: "SIN", tujuan: "CGK", flight: "GA 881", komoditas: "GEN", agen: "SG Express", konsignee: "PT Nusa Elektronik", koliTotal: 4, beratDeklarasi: 80, status: "Tiba", diterimaPada: at("06:50"), pieces: pcs(A.a9, 4, 20, 50, 40, 30, "GEN", at("06:50")) }),
]

export const seedUlds: Uld[] = [
  { no: "AKE 12345 GA", flight: "GA 402", awbs: [A.a8], kg: 30 },
  { no: "PMC 22331 GA", flight: "GA 880", awbs: [A.a3], kg: 120 },
]

export const seedExceptions: CargoException[] = [
  { id: "EXC-0002", awb: A.a9, piece: `${A.a9}-P02`, jenis: "Rusak", sebab: "Dus penyok dan isi pecah saat bongkar dari pesawat", foto: [], status: "Terbuka", dibuka: at("06:55"), slaJam: 4, oleh: "Budi Santoso", hold: true },
  { id: "EXC-0001", awb: A.a2, jenis: "Kurang", sebab: "Satu koli belum tiba dari truk pengirim", foto: [], status: "Terbuka", dibuka: at("08:40"), slaJam: 8, oleh: "Andi Pratama", hold: false },
]
