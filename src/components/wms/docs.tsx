"use client"
import type { ReactNode } from "react"
import { Barcode } from "@/components/wms/barcode"
import { fmtDate, fmtDT } from "@/lib/clock"
import { serialStr } from "@/lib/domain"
import { useWms } from "@/lib/store"
import type * as T from "@/lib/types"

const nm = (items: T.Item[], sku: string) => items.find((i) => i.sku === sku)?.nama ?? sku
function Head({ title, no, children }: { title: string; no: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between border-b pb-3">
      <div><div className="text-xs font-semibold tracking-wide text-neutral-500">PT GARUDA TELEKOMUNIKASI · GUDANG JAKARTA (CIKARANG)</div><h2 className="text-xl font-bold">{title}</h2><div className="font-mono">{no}</div>{children}</div>
      <Barcode value={no} height={36} text={false} />
    </div>
  )
}
const Th = ({ children, r }: { children: ReactNode; r?: boolean }) => <th className={`border-b px-2 py-1 text-left text-xs font-semibold ${r ? "text-right" : ""}`}>{children}</th>
const Td = ({ children, r }: { children: ReactNode; r?: boolean }) => <td className={`border-b px-2 py-1 align-top text-xs ${r ? "text-right tabular-nums" : ""}`}>{children}</td>
const Sign = ({ labels }: { labels: string[] }) => <div className="mt-8 grid grid-cols-3 gap-4 text-center text-xs">{labels.map((l) => <div key={l}><div className="h-14 border-b" />{l}</div>)}</div>

export function GrnDoc({ d, r }: { d: T.Inbound; r: T.Receipt }) {
  const items = useWms((s) => s.items)
  return (
    <div>
      <Head title="Goods Receipt Note (GRN)" no={r.id}><div className="text-xs">Dok. masuk {d.id} · Ref {d.ref} · {d.supplier}<br />Diterima {fmtDT(r.waktu)} oleh {r.user} · QC: {r.qc}</div></Head>
      <table className="w-full"><thead><tr><Th>SKU</Th><Th>Lot / Kedaluwarsa</Th><Th>Nomor seri</Th><Th>LPN (SSCC)</Th><Th r>Qty</Th></tr></thead>
        <tbody>{r.lines.map((l, i) => <tr key={i}><Td><b>{l.sku}</b><br />{nm(items, l.sku)}</Td><Td>{l.lot}{l.exp ? ` · ${fmtDate(l.exp)}` : ""}</Td><Td>{serialStr(l.serial)}</Td><Td>{l.lpn ?? "-"}</Td><Td r>{l.qty}</Td></tr>)}</tbody></table>
      {r.selisih.length > 0 && <div className="mt-3 text-xs"><b>Selisih:</b> {r.selisih.map((x) => `${x.jenis} ${x.qty} ${x.sku} (${x.alasan})`).join("; ")}</div>}
      {r.catatan && <div className="mt-1 text-xs"><b>Catatan:</b> {r.catatan}</div>}
      <Sign labels={["Penerima", "Supir", "Supervisor"]} />
    </div>
  )
}
export function VarianceDoc({ d }: { d: T.Inbound }) {
  const rows = d.receipts.flatMap((r) => r.selisih.map((x) => ({ ...x, grn: r.id })))
  const short = d.baris.filter((b) => b.diterima < b.qty)
  return (
    <div><Head title="Laporan Selisih Penerimaan" no={`SEL-${d.id}`}><div className="text-xs">{d.supplier} · Ref {d.ref}</div></Head>
      <table className="w-full"><thead><tr><Th>GRN</Th><Th>SKU</Th><Th>Jenis</Th><Th r>Qty</Th><Th>Alasan</Th></tr></thead><tbody>{rows.map((x, i) => <tr key={i}><Td>{x.grn}</Td><Td>{x.sku}</Td><Td>{x.jenis}</Td><Td r>{x.qty}</Td><Td>{x.alasan}</Td></tr>)}
        {short.map((b) => <tr key={b.sku}><Td>-</Td><Td>{b.sku}</Td><Td>Belum lengkap</Td><Td r>{b.qty - b.diterima}</Td><Td>Diminta {b.qty}, diterima {b.diterima}</Td></tr>)}</tbody></table>
      {!rows.length && !short.length && <p className="text-xs">Tidak ada selisih.</p>}<Sign labels={["Penerima", "Supervisor", "Manajer"]} /></div>
  )
}
export function PickListDoc({ o }: { o: T.Outbound }) {
  const tasks = useWms((s) => s.tasks).filter((t) => t.ref === o.id && t.tipe === "Picking" && t.status !== "Dibatalkan").sort((a, b) => a.urutan - b.urutan)
  const items = useWms((s) => s.items)
  return (
    <div><Head title="Pick List" no={`PL-${o.id}`}><div className="text-xs">{o.pelanggan} · Butuh {fmtDate(o.butuh)} · Prioritas {o.prioritas}<br />Urutan mengikuti rute rak</div></Head>
      <table className="w-full"><thead><tr><Th>#</Th><Th>Lokasi</Th><Th>SKU</Th><Th>Lot</Th><Th r>Qty</Th><Th>Tugas</Th></tr></thead><tbody>{tasks.map((t, i) => <tr key={t.id}><Td>{i + 1}</Td><Td><b>{t.dari}</b></Td><Td>{t.sku}<br />{nm(items, t.sku)}</Td><Td>{t.lot}</Td><Td r>{t.qty}</Td><Td>{t.id}</Td></tr>)}</tbody></table>
      {!tasks.length && <p className="mt-2 text-xs">Belum ada tugas picking — rilis order terlebih dahulu.</p>}</div>
  )
}
export function PackingListDoc({ o }: { o: T.Outbound }) {
  const items = useWms((s) => s.items)
  return (
    <div><Head title="Packing List" no={`PK-${o.id}`}><div className="text-xs">{o.pelanggan} · SJ {o.sj?.no ?? "-"}</div></Head>
      {o.pkgs.map((p) => <div key={p.id} className="mb-3"><div className="flex items-center justify-between text-xs font-semibold"><span>{p.id} · {p.jenis || "-"} · {p.berat} kg</span><Barcode value={p.id} height={28} text={false} /></div>
        <table className="w-full"><tbody>{p.isi.map((i) => <tr key={i.sku}><Td>{i.sku} — {nm(items, i.sku)}</Td><Td r>{i.qty}</Td></tr>)}</tbody></table></div>)}
      {!o.pkgs.length && <p className="text-xs">Belum ada kemasan.</p>}</div>
  )
}
export function SuratJalanDoc({ o }: { o: T.Outbound }) {
  const items = useWms((s) => s.items); const partners = useWms((s) => s.partners)
  const cust = partners.find((p) => p.nama === o.pelanggan)
  return (
    <div><Head title="Surat Jalan" no={o.sj?.no ?? `(draf) ${o.id}`}><div className="text-xs">Kepada: {o.pelanggan}{cust ? `, ${cust.kota}` : ""}<br />Order {o.id} · Ref ERP {o.ref}<br />Kurir {partners.find((p) => p.kode === o.sj?.kurir)?.nama ?? "-"} · Kendaraan {o.sj?.kendaraan || "-"} · Resi {o.sj?.resi || "-"}</div></Head>
      <table className="w-full"><thead><tr><Th>SKU</Th><Th>Lot</Th><Th r>Qty</Th></tr></thead><tbody>{o.baris.flatMap((b) => (b.alloc.length ? b.alloc.map((a, i) => <tr key={b.sku + i}><Td>{b.sku} — {nm(items, b.sku)}</Td><Td>{a.lot}</Td><Td r>{a.qty} {b.uom}</Td></tr>) : [<tr key={b.sku}><Td>{b.sku} — {nm(items, b.sku)}</Td><Td>-</Td><Td r>{b.dikirim || b.qty} {b.uom}</Td></tr>]))}</tbody></table>
      <div className="mt-2 text-xs">Jumlah kemasan: {o.pkgs.length} · Bukti serah terima: {o.sj?.bukti || "-"}</div><Sign labels={["Gudang", "Supir", "Penerima"]} /></div>
  )
}
export function RmaDoc({ m }: { m: T.Rma }) {
  const items = useWms((s) => s.items)
  return <div><Head title="Dokumen Retur (RMA)" no={m.id}><div className="text-xs">{m.pelanggan} · Order asal {m.ref}</div></Head><table className="w-full"><tbody><tr><Td>{m.sku} — {nm(items, m.sku)}</Td><Td r>{m.qty}</Td></tr></tbody></table><div className="mt-2 text-xs">Alasan: {m.alasan} · Keputusan: {m.keputusan}</div><Sign labels={["Admin", "Pemeriksa", "Supervisor"]} /></div>
}

/** Label barcode: SKU, lokasi, LPN (FR-DOC-01) */
export function Label({ kind, code, title, sub }: { kind: string; code: string; title: string; sub?: string }) {
  return <div className="flex w-64 flex-col items-center gap-1 rounded border border-dashed p-3 text-center"><div className="text-[10px] uppercase text-neutral-500">{kind}</div><div className="text-sm font-bold">{title}</div>{sub && <div className="text-xs">{sub}</div>}<Barcode value={code} /></div>
}
