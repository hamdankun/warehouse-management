// ponytail: tanggal demo tetap (sesuai tanggal PRD) agar seed deterministik dan bisa di-prerender
export const TODAY = "2026-12-05"
export const nowIso = () => `${TODAY}T${new Date().toTimeString().slice(0, 8)}`
export const fmtDate = (iso?: string) => (iso ? iso.slice(0, 10).split("-").reverse().join("/") : "-")
export const fmtDT = (iso: string) => `${fmtDate(iso)} ${iso.slice(11, 16)}`
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 86400000)
export const addDays = (iso: string, n: number) => new Date(Date.parse(iso.slice(0, 10)) + n * 86400000).toISOString().slice(0, 10)
