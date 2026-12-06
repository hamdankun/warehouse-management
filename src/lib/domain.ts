import { TODAY, daysBetween } from "@/lib/clock"
import type { Item, Location, Serial, StockRow } from "@/lib/types"

export const serialStr = (s?: Serial) => (s ? (s.a === s.b ? `${s.p}${String(s.a).padStart(s.w, "0")}` : `${s.p}${String(s.a).padStart(s.w, "0")}…${String(s.b).padStart(s.w, "0")}`) : "-")
export const serialHas = (s: Serial | undefined, v: string) => {
  if (!s || !v.startsWith(s.p)) return false
  const n = Number(v.slice(s.p.length)); return Number.isInteger(n) && n >= s.a && n <= s.b
}
export const serialOf = (v: string): Serial | undefined => {
  const m = v.match(/^(.*?)(\d+)$/); return m ? { p: m[1], a: Number(m[2]), b: Number(m[2]), w: m[2].length } : undefined
}
/** Ambil n nomor seri pertama dari rentang → [diambil, sisa] */
export function splitSerial(s: Serial | undefined, n: number): [Serial | undefined, Serial | undefined] {
  if (!s) return [undefined, undefined]
  const cut = s.a + n - 1
  return [{ ...s, b: Math.min(cut, s.b) }, cut < s.b ? { ...s, a: cut + 1 } : undefined]
}

/** Sisa umur simpan (%) berdasarkan tanggal produksi dan kedaluwarsa (BR-04) */
export function sisaUmurPct(r: Pick<StockRow, "prod" | "exp">) {
  if (!r.exp) return 100
  if (!r.prod) return Math.max(0, Math.min(100, (daysBetween(TODAY, r.exp) / 365) * 100))
  const total = daysBetween(r.prod, r.exp) || 1
  return Math.max(0, Math.min(100, (daysBetween(TODAY, r.exp) / total) * 100))
}
export const expired = (r: Pick<StockRow, "exp">) => !!r.exp && r.exp < TODAY

export const used = (stock: StockRow[], lokasi: string) => stock.filter((s) => s.lokasi === lokasi).reduce((a, s) => a + s.qty, 0)

/** Saran lokasi putaway sesuai urutan BR-09 */
export function suggestPutaway(stock: StockRow[], locs: Location[], item: Item, lot: string, qty: number, exclude?: string) {
  const ok = locs.filter((l) => l.aktif && !l.terkunci && ["Pick face", "Simpan"].includes(l.tipe) && l.kode !== exclude)
  const free = (l: Location) => l.kapUnit - used(stock, l.kode)
  const atLoc = (l: Location) => stock.filter((s) => s.lokasi === l.kode && s.sku === item.sku && s.status === "Tersedia").reduce((a, s) => a + s.qty, 0)
  const allowed = (l: Location) => !item.zonaIzin.length || item.zonaIzin.includes(l.zona)
  const pf = ok.filter((l) => l.tipe === "Pick face" && allowed(l) && free(l) >= qty && stock.some((s) => s.lokasi === l.kode && s.sku === item.sku) && atLoc(l) < item.min)
  if (pf[0]) return { kode: pf[0].kode, alasan: "Pick face di bawah minimum" }
  const same = ok.filter((l) => allowed(l) && free(l) >= qty && stock.some((s) => s.lokasi === l.kode && s.sku === item.sku && s.lot === lot))
  if (same[0]) return { kode: same[0].kode, alasan: "Lokasi dengan SKU dan lot sama, masih muat" }
  const zone = ok.filter((l) => l.tipe === "Simpan" && allowed(l) && free(l) >= qty).sort((a, b) => a.urutan - b.urutan)
  if (zone[0]) return { kode: zone[0].kode, alasan: "Zona diizinkan, kapasitas cukup, terdekat dari area terima" }
  return { kode: "", alasan: "Tidak ada lokasi yang memenuhi syarat — pilih manual" }
}

/** SSCC 18 digit dengan digit pemeriksa GS1 (FR-DOC-06) */
export function sscc(n: number) {
  const body = `0${"8991234"}${String(n).padStart(9, "0")}` // ekstensi + prefiks perusahaan + serial
  const sum = [...body].reverse().reduce((a, d, i) => a + Number(d) * (i % 2 === 0 ? 3 : 1), 0)
  return body + ((10 - (sum % 10)) % 10)
}

/** Urai label GS1-128 format "(01)…(10)…(17)YYMMDD(21)…" (FR-MOB-03) */
export function parseGs1(raw: string) {
  const out: { gtin?: string; lot?: string; exp?: string; serial?: string; sscc?: string } = {}
  for (const m of raw.matchAll(/\((\d{2})\)([^(]+)/g)) {
    const [, ai, v] = m
    if (ai === "01") out.gtin = v.replace(/^0/, "")
    if (ai === "10") out.lot = v
    if (ai === "21") out.serial = v
    if (ai === "00") out.sscc = v
    if (ai === "17" && v.length === 6) out.exp = `20${v.slice(0, 2)}-${v.slice(2, 4)}-${v.slice(4, 6)}`
  }
  return out
}
export const findByBarcode = (items: Item[], code: string) => items.find((i) => i.uoms.some((u) => u.barcode === code) || i.sku === code)
