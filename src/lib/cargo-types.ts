// Model data kargo udara A2A (Garuda Logistics). Sumber kebenaran AWB/penerbangan/tarif tetap CargoFlash;
// WMS menyimpan keadaan fisik: koli, zona, berat/dimensi aktual, kejadian, dan serah terima.
export type Commodity = "GEN" | "DGR" | "PER" | "AVI" | "VAL" | "PIL" | "HUM"
export const COMMODITY_LABEL: Record<Commodity, string> = {
  GEN: "Kargo umum", DGR: "Barang berbahaya", PER: "Mudah rusak", AVI: "Hewan hidup", VAL: "Barang berharga", PIL: "Farmasi", HUM: "Jenazah",
}
export const ZONES = ["Gudang Umum", "Cool Room", "Cold Room", "Strong Room", "Area DG", "Area Hewan", "Staging ULD"] as const
export const defaultZone = (k: Commodity) => (k === "PER" ? "Cool Room" : k === "PIL" ? "Cold Room" : k === "VAL" ? "Strong Room" : k === "DGR" ? "Area DG" : k === "AVI" ? "Area Hewan" : "Gudang Umum")

export type Piece = { id: string; awb: string; kg: number; p: number; l: number; t: number; foto: string[]; zona: string; waktu: string }
export type Release = { oleh: string; waktu: string; penerima: string; idDok: string; dokumen: string[]; ttd: boolean; biayaSimpan: number }
export type AwbStatus = "Menunggu" | "Diterima sebagian" | "Diterima" | "Ditolak" | "Dibangun" | "Dimuat" | "Tiba" | "Dirilis"
export type Awb = {
  no: string; asal: string; tujuan: string; flight: string; komoditas: Commodity; agen: string; konsignee: string
  koliTotal: number; beratDeklarasi: number; status: AwbStatus
  dokumen: string[] // dokumen wajib yang sudah ada/dicentang (lihat commodityDocs)
  pieces: Piece[]; tolak?: { alasan: string }
  diterimaPada?: string // awal masa simpan (untuk lama simpan dan biaya simpan)
  selisihTerkirim?: number // kg selisih berat yang sudah dikirim ke CargoFlash CRA
  rilis?: Release
}
export type Flight = { kode: string; asal: string; tujuan: string; berangkat: string; cutoff: string; status: "Terjadwal" | "Berangkat" | "Tertunda" }
export type Uld = { no: string; flight: string; awbs: string[]; kg: number }
export type ExceptionKind = "Rusak" | "Kurang" | "Basah" | "Segel rusak" | "Lainnya"
export type CargoException = {
  id: string; awb: string; piece?: string; jenis: ExceptionKind; sebab: string; foto: string[]
  status: "Terbuka" | "Eskalasi" | "Selesai"; dibuka: string; slaJam: number; oleh: string; hold: boolean; tindakan?: string
}

/** Dokumen yang harus ditunjukkan saat serah terima kargo ke penerima/agen */
export const RELEASE_DOCS = ["Delivery Order", "Dokumen izin kepabeanan"]
