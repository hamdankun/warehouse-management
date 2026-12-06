"use client"
import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Field, FormDialog, Pick } from "@/components/wms/form"
import { useWms } from "@/lib/store"
import { useAccess } from "@/lib/role"
import type { Inbound, Selisih } from "@/lib/types"

type L = { sku: string; qty: string; lot: string; prod: string; exp: string; serialStart: string }
const JENIS = ["Kurang", "Lebih", "Rusak", "Salah barang"]

/** Penerimaan (FR-IN-02…06): atribut wajib sesuai SKU, toleransi, selisih, QC, blind receiving */
export function ReceiveDialog({ d, onClose }: { d: Inbound; onClose: () => void }) {
  const items = useWms((s) => s.items); const settings = useWms((s) => s.settings)
  const sup = useAccess("Terima di luar toleransi").canApprove
  const [blind, setBlind] = useState(false)
  const [qc, setQc] = useState<"Lulus" | "Karantina" | "Ditolak">("Lulus")
  const [lines, setLines] = useState<L[]>(d.baris.map((b) => ({ sku: b.sku, qty: String(Math.max(0, b.qty - b.diterima)), lot: "", prod: "", exp: "", serialStart: "" })))
  const [sel, setSel] = useState<(Omit<Selisih, "qty"> & { qty: string })[]>([])
  const [catatan, setCatatan] = useState("")
  const set = (i: number, p: Partial<L>) => setLines(lines.map((l, k) => (k === i ? { ...l, ...p } : l)))
  const info = (l: L) => {
    const it = items.find((x) => x.sku === l.sku); const b = d.baris.find((x) => x.sku === l.sku); if (!it) return null
    const tol = it.toleransi || settings.toleransi; const total = (b?.diterima ?? 0) + Number(l.qty || 0)
    return { it, b, over: !!b && total > b.qty * (1 + tol / 100), tol }
  }
  const anyOver = lines.some((l) => info(l)?.over)
  return (
    <FormDialog wide title={`Terima barang — ${d.id}`} desc={`${d.supplier} · Ref ${d.ref}`} submitLabel={anyOver && !sup ? "Kirim untuk persetujuan" : "Posting GRN"} onClose={onClose}
      onSubmit={() => {
        const ok = useWms.getState().receive(d.id, { blind, qc, catatan, lines: lines.map((l) => ({ ...l, qty: Number(l.qty) || 0, prod: l.prod || undefined, exp: l.exp || undefined })), selisih: sel.map((x) => ({ ...x, qty: Number(x.qty) || 0 })) })
        if (ok) onClose()
      }}>
      <div className="space-y-3">
        {lines.map((l, i) => {
          const f = info(l)
          return (
            <div key={i} className="space-y-2 rounded-lg border p-3">
              <div className="flex items-center justify-between gap-2">
                {blind && !d.baris.some((b) => b.sku === l.sku) ? <div className="flex-1"><Pick value={l.sku} onChange={(v) => set(i, { sku: v })} options={items.filter((x) => x.aktif).map((x) => ({ value: x.sku, label: `${x.sku} — ${x.nama}` }))} placeholder="SKU (blind)" /></div> : <div><div className="font-mono text-xs">{l.sku}</div><div className="text-sm">{f?.it.nama}</div></div>}
                <div className="text-right text-xs text-muted-foreground">{f?.b ? <>Diminta {f.b.qty} · sudah {f.b.diterima}</> : "Tanpa dokumen"}<br />{f?.it.lot && "Wajib lot "}{f?.it.exp && "· kedaluwarsa "}{f?.it.serial && "· serial"}</div>
                {blind && <Button type="button" size="icon" variant="ghost" aria-label="Hapus" onClick={() => setLines(lines.filter((_, k) => k !== i))}><Trash2 className="size-4" /></Button>}
              </div>
              <div className="grid gap-2 sm:grid-cols-5">
                <Field label="Jumlah"><Input type="number" min={0} value={l.qty} onChange={(e) => set(i, { qty: e.target.value })} /></Field>
                {f?.it.lot && <Field label="Lot"><Input value={l.lot} onChange={(e) => set(i, { lot: e.target.value })} placeholder="LOT-…" /></Field>}
                {f?.it.exp && <><Field label="Tgl produksi"><Input type="date" value={l.prod} onChange={(e) => set(i, { prod: e.target.value })} /></Field><Field label="Kedaluwarsa"><Input type="date" value={l.exp} onChange={(e) => set(i, { exp: e.target.value })} /></Field></>}
                {f?.it.serial && <Field label="Serial awal" hint={`s/d +${Math.max(0, Number(l.qty) - 1)}`}><Input value={l.serialStart} onChange={(e) => set(i, { serialStart: e.target.value })} placeholder="SN-X-0001" /></Field>}
              </div>
              {f?.over && <p className="text-xs text-amber-700">Di luar toleransi {f.tol}% — {sup ? "Anda dapat menyetujui langsung." : "menunggu persetujuan supervisor; stok belum masuk (BR-06)."}</p>}
            </div>
          )
        })}
        {sup && <div className="flex items-center gap-3"><label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={blind} onChange={(e) => { setBlind(e.target.checked) }} />Blind receiving (izin supervisor)</label>{blind && <Button type="button" size="sm" variant="outline" onClick={() => setLines([...lines, { sku: "", qty: "", lot: "", prod: "", exp: "", serialStart: "" }])}><Plus />Tambah SKU</Button>}</div>}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Hasil QC" hint="Karantina/Ditolak: stok tidak dapat dialokasikan (BR-05)"><Pick value={qc} onChange={(v) => setQc(v as typeof qc)} options={["Lulus", "Karantina", "Ditolak"].map((x) => ({ value: x, label: x }))} /></Field>
        <Field label="Catatan"><Input value={catatan} onChange={(e) => setCatatan(e.target.value)} /></Field>
      </div>
      <div className="space-y-2">
        <div className="flex items-center justify-between"><span className="text-sm font-medium">Selisih (opsional)</span><Button type="button" size="sm" variant="outline" onClick={() => setSel([...sel, { sku: d.baris[0]?.sku ?? "", jenis: "Rusak", qty: "", alasan: "" }])}><Plus />Tambah selisih</Button></div>
        {sel.map((x, i) => (
          <div key={i} className="grid grid-cols-[1fr_7rem_5rem_1fr_2.25rem] gap-2">
            <Pick value={x.sku} onChange={(v) => setSel(sel.map((y, k) => (k === i ? { ...y, sku: v } : y)))} options={d.baris.map((b) => ({ value: b.sku, label: b.sku }))} />
            <Pick value={x.jenis} onChange={(v) => setSel(sel.map((y, k) => (k === i ? { ...y, jenis: v as Selisih["jenis"] } : y)))} options={JENIS.map((j) => ({ value: j, label: j }))} />
            <Input type="number" min={1} placeholder="Qty" value={x.qty} onChange={(e) => setSel(sel.map((y, k) => (k === i ? { ...y, qty: e.target.value } : y)))} />
            <Input placeholder="Alasan (wajib)" value={x.alasan} onChange={(e) => setSel(sel.map((y, k) => (k === i ? { ...y, alasan: e.target.value } : y)))} />
            <Button type="button" size="icon" variant="ghost" aria-label="Hapus selisih" onClick={() => setSel(sel.filter((_, k) => k !== i))}><Trash2 className="size-4" /></Button>
          </div>
        ))}
      </div>
    </FormDialog>
  )
}
