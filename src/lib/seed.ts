import type { Audit, Msg, Notif, Settings, User } from "@/lib/types"

const msg = (id: string, arah: Msg["arah"], endpoint: string, ref: string, waktu: string, status: Msg["status"], percobaan: number, pesan: string, payload: object): Msg => ({ id, arah, endpoint, ref, waktu, status, percobaan, pesan, key: `7c1b2e4a-0d3f-4a58-9f1e-${id.slice(4).padStart(12, "0")}`, payload: JSON.stringify(payload, null, 2) })
// Endpoint CargoFlash di bawah ASUMSI sampai dokumentasi API diterima
export const seedMsgs: Msg[] = [
  msg("MSG-88231", "Masuk", "GET /v1/awb/{no}", "126-12345675", "2026-12-05T09:41:07", "Berhasil", 1, "200 OK", { awb: "126-12345675", flight: "GA 402", koli: 10, berat: 100 }),
  msg("MSG-88230", "Keluar", "POST /v1/awb/{no}/release", "126-56789014", "2026-12-05T09:30:12", "Gagal", 5, "503 Service Unavailable — CargoFlash tidak dapat dihubungi", { event: "awb.released", awb: "126-56789014", penerima: "Toko Emas Medan", biayaSimpan: 0 }),
  msg("MSG-88229", "Keluar", "POST /v1/awb/{no}/acceptance", "126-34567890", "2026-12-05T09:12:44", "Mencoba ulang", 2, "504 Gateway Timeout — percobaan berikut 15 menit", { event: "awb.accepted", awb: "126-34567890", pieces: 6, kg: 60, chargeableKg: 120 }),
  msg("MSG-88228", "Masuk", "GET /v1/awb/{no}", "126-45678905", "2026-12-05T08:55:30", "Berhasil", 1, "200 OK", { awb: "126-45678905", flight: "GA 307", komoditas: "DGR", koli: 4 }),
  msg("MSG-88227", "Masuk", "GET /v1/awb/{no}", "126-00000000", "2026-12-05T08:20:01", "Gagal", 1, "404 Not Found — AWB 126-00000000 tidak ditemukan di CargoFlash", { awb: "126-00000000" }),
]

export const seedAudit: Audit[] = [
  { waktu: "2026-12-05T09:44:10", user: "Sari Wulandari", perangkat: "Web · Chrome", entitas: "AWB 126-34567890", aksi: "Selesai diterima", sebelum: "Diterima sebagian", sesudah: "Diterima (6 koli, tertagih 120 kg)" },
  { waktu: "2026-12-05T08:40:00", user: "Andi Pratama", perangkat: "Handheld HH-07", entitas: "AWB 126-23456786", aksi: "Kejadian dibuka", sebelum: "-", sesudah: "EXC-0001 · Kurang" },
  { waktu: "2026-12-05T06:55:00", user: "Budi Santoso", perangkat: "Handheld HH-03", entitas: "AWB 126-90123456", aksi: "Kejadian dibuka", sebelum: "-", sesudah: "EXC-0002 · Rusak · menahan kargo" },
  { waktu: "2026-12-04T14:30:55", user: "Joko Widodo", perangkat: "Web · Chrome", entitas: "Peran Operator", aksi: "Ubah hak akses", sebelum: "Serah terima: -", sesudah: "Serah terima: T" },
]
const n = (id: string, teks: string, waktu: string, tone: Notif["tone"], kanal: string, peran: string[]): Notif => ({ id, teks, waktu, tone, kanal, peran, baca: false })
export const seedNotifs: Notif[] = [
  n("N-03", "AWB 126-45678905 (DGR) belum diterima menjelang cut-off GA 307", "2026-12-05T12:30:00", "amber", "Aplikasi", ["Supervisor", "Manajer"]),
  n("N-07", "Kejadian EXC-0002 (Rusak, AWB 126-90123456) menahan kargo", "2026-12-05T06:55:00", "red", "Aplikasi", ["Supervisor", "Manajer"]),
  n("N-12", "Pesan release 126-56789014 ke CargoFlash gagal setelah 5 percobaan", "2026-12-05T09:35:00", "red", "Aplikasi, email", ["Admin sistem / IT"]),
  n("N-05", "Selisih berat AWB 126-34567890: +60 kg menunggu dikirim ke CargoFlash", "2026-12-05T09:15:00", "amber", "Aplikasi", ["Admin gudang", "Supervisor"]),
]

const u = (nama: string, email: string, peran: string, gudang = "CGK", extra: Partial<User> = {}): User => ({ nama, email: `${email}@garuda.test`, peran, gudang, status: "Aktif", mfa: false, gagal: 0, ...extra })
export const seedUsers: User[] = [
  u("Budi Santoso", "budi", "Operator"), u("Andi Pratama", "andi", "Operator"), u("Citra Dewi", "citra", "Operator"), u("Dewi Lestari", "dewi", "Operator"),
  u("Eko Prasetyo", "eko", "Operator", "CGK", { status: "Terkunci", gagal: 5 }),
  u("Sari Wulandari", "sari", "Admin gudang"), u("Rudi Hartono", "rudi", "Supervisor", "CGK", { mfa: true }),
  u("Maya Kusuma", "maya", "Manajer", "CGK", { mfa: true }), u("Joko Widodo", "joko", "Admin sistem / IT", "Semua", { mfa: true }), u("Lina Marlina", "lina", "Auditor", "Semua", { mfa: true }),
]
export const seedSettings: Settings = { divisorVol: 6000, riskMenit: 60, freeJam: 24, tarifSimpanKgHari: 500, mfaAdmin: true }
