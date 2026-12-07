import { cutoffState, storageCharge, type CutoffState } from "@/lib/cargo"
import type { Awb, Flight } from "@/lib/cargo-types"

export const isReady = (a: Awb) => ["Diterima", "Dibangun", "Dimuat"].includes(a.status)
const RANK: Record<CutoffState, number> = { Tertinggal: 0, Terlewat: 1, Berisiko: 2, Aman: 3, Siap: 4, Berangkat: 5 }

/** Papan per penerbangan keluar dari CGK: status cut-off setiap AWB, AWB berisiko lebih dulu */
export function flightBoard(flights: Flight[], awbs: Awb[], now: number, riskMin: number) {
  return flights.filter((f) => f.asal === "CGK").map((f) => {
    const rows = awbs.filter((a) => a.flight === f.kode && a.asal === "CGK" && a.status !== "Ditolak")
      .map((awb) => ({ awb, state: cutoffState(now, Date.parse(f.cutoff), Date.parse(f.berangkat), isReady(awb), riskMin) }))
      .sort((x, y) => RANK[x.state] - RANK[y.state])
    return { flight: f, rows, atRisk: rows.filter((r) => r.state === "Tertinggal" || r.state === "Terlewat" || r.state === "Berisiko").length }
  })
}

/** Teks hitung mundur menuju cut-off; tidak pernah negatif */
export function countdown(now: number, f: Flight) {
  if (now >= Date.parse(f.berangkat)) return "Sudah berangkat"
  const m = Math.floor((Date.parse(f.cutoff) - now) / 60000)
  if (m < 0) return "Cut-off terlewat"
  return `Cut-off ${Math.floor(m / 60)}j ${m % 60}m lagi`
}

/** Lama simpan, sisa masa gratis, dan biaya simpan berjalan untuk AWB yang masih di gudang */
export function dwell(a: Awb, now: number, freeJam: number, tarif: number) {
  const hours = Math.max(0, (now - Date.parse(a.diterimaPada ?? "")) / 3600000)
  const kg = a.pieces.reduce((n, p) => n + p.kg, 0) || a.beratDeklarasi
  return { hours, freeLeft: freeJam - hours, charge: storageCharge(hours, freeJam, tarif, kg) }
}
export const inWarehouse = (a: Awb) => !!a.diterimaPada && !["Dirilis", "Ditolak", "Dimuat"].includes(a.status)
