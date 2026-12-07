import { seedAwbs, seedFlights } from "@/lib/cargo-seed"
import type { Awb, Flight } from "@/lib/cargo-types"

/**
 * Kontrak integrasi WMS ↔ CargoFlash (nGen). Semua pesan keluar lewat antrean `enqueue` di store (idempoten, retry).
 * ponytail: endpoint di bawah ASUMSI — ganti saat dokumentasi API CargoFlash diterima. Implementasi nyata cukup
 * menggantikan `mockCargoFlash` (baca) dan builder pesan (tulis); halaman dan store tidak berubah.
 */
export type CfMsg = { endpoint: string; ref: string; payload: object }

export const cf = {
  acceptance: (a: { awb: string; pieces: number; kg: number; chargeableKg: number }): CfMsg => ({ endpoint: "POST /v1/awb/{no}/acceptance", ref: a.awb, payload: { event: "awb.accepted", ...a } }),
  weightDelta: (a: { awb: string; deltaKg: number }): CfMsg => ({ endpoint: "POST /v1/awb/{no}/weight-delta", ref: a.awb, payload: { event: "awb.weight_delta", ...a } }),
  release: (a: { awb: string; penerima: string; biayaSimpan: number }): CfMsg => ({ endpoint: "POST /v1/awb/{no}/release", ref: a.awb, payload: { event: "awb.released", ...a } }),
  exception: (a: { id: string; awb: string; jenis: string }): CfMsg => ({ endpoint: "POST /v1/exceptions", ref: a.id, payload: { event: "exception.opened", ...a } }),
}

export type CargoFlashPort = { pullAwb(no: string): Awb | null; pullFlights(): Flight[] }
export const mockCargoFlash: CargoFlashPort = {
  pullAwb: (no) => seedAwbs.find((a) => a.no === no) ?? null,
  pullFlights: () => seedFlights,
}
