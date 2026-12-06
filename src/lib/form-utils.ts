export const isoToId = (iso: string) => (iso ? iso.split("-").reverse().join("/") : "-")
export const today = () => "2026-12-05" // tanggal demo tetap (lihat clock.ts)

/** Nomor dokumen berikutnya, unik dan berurutan (BR-20): ambil angka terbesar + 1 */
export function nextNo(prefix: string, ids: string[]) {
  const max = Math.max(0, ...ids.map((i) => Number(i.split("-").pop()) || 0))
  return `${prefix}-2026-${String(max + 1).padStart(6, "0")}`
}

export function downloadCsv(name: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`
  const blob = new Blob([rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv;charset=utf-8" })
  const a = document.createElement("a")
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}
