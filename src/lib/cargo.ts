// Logika domain kargo udara — murni (tanpa import) supaya bisa diuji langsung dengan `node --test`.
export type PieceDims = { kg: number; p: number; l: number; t: number }

const validDims = (x: PieceDims) => x.p > 0 && x.l > 0 && x.t > 0
const roundUpHalf = (x: number) => Math.ceil(x * 2) / 2

/** Berat volume (kg) = Σ p·l·t / pembagi; koli tanpa dimensi lengkap dihitung 0 */
export const volumetricKg = (pieces: PieceDims[], divisor = 6000) => {
  const d = divisor > 0 ? divisor : 6000 // pembagi 0/negatif tidak valid → pakai standar IATA
  return pieces.reduce((a, x) => a + (validDims(x) ? (x.p * x.l * x.t) / d : 0), 0)
}

/** Berat tertagih = terbesar antara berat aktual dan berat volume, dibulatkan ke atas per 0,5 kg */
export const chargeableKg = (pieces: PieceDims[], divisor = 6000) =>
  roundUpHalf(Math.max(pieces.reduce((a, x) => a + x.kg, 0), volumetricKg(pieces, divisor)))

export function weightDelta(declaredKg: number, pieces: PieceDims[], divisor = 6000) {
  const actualKg = pieces.reduce((a, x) => a + x.kg, 0)
  const volKg = volumetricKg(pieces, divisor)
  const charge = chargeableKg(pieces, divisor)
  return { actualKg, volKg, chargeableKg: charge, deltaKg: charge - declaredKg, missingDims: pieces.some((x) => !validDims(x)) }
}

export type CutoffState = "Berangkat" | "Tertinggal" | "Siap" | "Terlewat" | "Berisiko" | "Aman"
export function cutoffState(nowMs: number, cutoffMs: number, depMs: number, ready: boolean, riskMin = 60): CutoffState {
  if (nowMs >= depMs) return ready ? "Berangkat" : "Tertinggal" // belum siap saat berangkat = tertinggal pesawat
  if (ready) return "Siap"
  if (nowMs > cutoffMs) return "Terlewat"
  return cutoffMs - nowMs <= riskMin * 60_000 ? "Berisiko" : "Aman"
}

/** Biaya simpan: hari yang sudah dimulai setelah masa gratis × tarif per kg per hari × kg */
export const storageCharge = (hoursStored: number, freeHours: number, ratePerKgDay: number, kg: number) =>
  hoursStored <= freeHours ? 0 : Math.ceil((hoursStored - freeHours) / 24) * ratePerKgDay * kg

/** Dokumen wajib per komoditas (dari aturan situs Garuda Cargo) */
export function commodityDocs(kode: string): string[] {
  switch (kode) {
    case "DGR": return ["Shipper's Declaration", "MSDS"]
    case "AVI": return ["Shipper's Certification for Live Animal", "Live Animal Acceptance Checklist"]
    case "VAL": return ["Catatan khusus valuables pada AWB"]
    case "PER": return ["Dokumen lengkap sebelum penanganan"]
    default: return []
  }
}

export function releaseBlockers(a: { piecesAccepted: number; piecesTotal: number; holdExceptions: number; docsHave: string[]; docsNeed: string[] }): string[] {
  const out: string[] = []
  if (a.piecesAccepted < a.piecesTotal) out.push(`Koli belum lengkap (${a.piecesAccepted}/${a.piecesTotal})`)
  if (a.holdExceptions > 0) out.push(`Ada ${a.holdExceptions} kejadian yang menahan kargo`)
  const miss = a.docsNeed.filter((d) => !a.docsHave.includes(d))
  if (miss.length) out.push(`Dokumen belum lengkap: ${miss.join(", ")}`)
  return out
}

/** Nomor AWB Garuda: prefiks 126 + 7 digit serial + digit periksa (serial mod 7) */
export const awbNo = (serial: number) => `126-${serial}${serial % 7}`

/** Nomor koli sah: persis `${awb}-P01`…`-P<total>` (menolak teks ganda dari scanner dan nomor di luar jumlah koli) */
export function pieceIdOk(awb: string, id: string, total: number) {
  const m = id.startsWith(`${awb}-P`) ? /^P(\d{2})$/.exec(id.slice(awb.length + 1)) : null
  return !!m && Number(m[1]) >= 1 && Number(m[1]) <= total
}
