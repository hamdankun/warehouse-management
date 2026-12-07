// Mock data untuk prototype demo (tanpa backend). Istilah & status mengikuti PRD bagian 8.

export type Tone = "gray" | "blue" | "green" | "amber" | "red" | "purple" | "teal"

export const STATUS_TONE: Record<string, Tone> = {
  Menunggu: "amber", "Diterima sebagian": "purple", Selesai: "green", Dibatalkan: "red", Baru: "gray", Dirilis: "purple",
  // kargo udara
  Diterima: "green", Tiba: "blue", Dibangun: "teal", Dimuat: "teal", Terbuka: "amber", Eskalasi: "red",
  Aman: "green", Berisiko: "amber", Terlewat: "red", Tertinggal: "red", Siap: "teal", Berangkat: "gray", Terjadwal: "gray", Tertunda: "amber",
  // integrasi
  Berhasil: "green", Gagal: "red", "Mencoba ulang": "amber",
  // persetujuan
  "Menunggu persetujuan": "amber", Disetujui: "green", Ditolak: "red",
}

export const warehouses = [{ kode: "CGK", nama: "Terminal Kargo CGK (Soekarno-Hatta)", zona: "WIB" }]

// Matriks hak akses PRD bagian 14. B=lihat, T=kerjakan, A=ajukan, S=setujui, -=tidak ada
export const ROLES = ["Operator", "Admin gudang", "Supervisor", "Manajer", "Admin sistem / IT", "Auditor"] as const
export type Role = (typeof ROLES)[number]
export const accessMatrix: { aksi: string; v: string[] }[] = [
  { aksi: "Penerimaan kargo per koli", v: ["T", "T", "T", "B", "-", "B"] },
  { aksi: "Kirim selisih berat ke CargoFlash", v: ["-", "T", "T", "B", "-", "B"] },
  { aksi: "Serah terima dan pengeluaran kargo", v: ["T", "T", "T", "B", "-", "B"] },
  { aksi: "Catat dan tutup kejadian kargo", v: ["T", "T", "T", "B", "-", "B"] },
  { aksi: "Kelola master data", v: ["-", "T", "B", "B", "B", "B"] },
  { aksi: "Lihat stok dan kartu stok", v: ["B", "B", "B", "B", "B", "B"] },
  { aksi: "Dashboard dan laporan", v: ["-", "B", "B", "B", "-", "B"] },
  { aksi: "Log integrasi dan kirim ulang", v: ["-", "B", "B", "-", "T", "B"] },
  { aksi: "Pengaturan sistem dan penomoran", v: ["-", "-", "-", "-", "T", "B"] },
  { aksi: "Kelola pengguna dan peran", v: ["-", "-", "-", "-", "T", "B"] },
  { aksi: "Audit trail", v: ["-", "-", "-", "B", "B", "B"] },
]
