// Tipe umum prototype (kargo udara ada di cargo-types.ts)
export type Msg = {
  id: string; arah: "Masuk" | "Keluar"; endpoint: string; ref: string; waktu: string
  status: "Berhasil" | "Mencoba ulang" | "Gagal"; percobaan: number; pesan: string; key: string; payload: string
}
export type Audit = { waktu: string; user: string; perangkat: string; entitas: string; aksi: string; sebelum: string; sesudah: string }
export type Notif = { id: string; teks: string; waktu: string; tone: "gray" | "amber" | "red" | "blue"; kanal: string; peran: string[]; baca: boolean }
export type User = { nama: string; email: string; peran: string; gudang: string; status: "Aktif" | "Terkunci" | "Nonaktif"; mfa: boolean; gagal: number }
export type Settings = {
  // asumsi awal — ganti setelah Garuda memberi angka resmi
  divisorVol: number; riskMenit: number; freeJam: number; tarifSimpanKgHari: number; mfaAdmin: boolean
}
