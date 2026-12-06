"use client"
import { useState } from "react"
import { FileText, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DataTable, type Col } from "@/components/wms/data-table"
import { PackingListDoc, PickListDoc, SuratJalanDoc } from "@/components/wms/docs"
import { Field, FormDialog } from "@/components/wms/form"
import { OrderForm } from "@/components/wms/forms"
import { PageHeader } from "@/components/wms/page-header"
import { PrintDialog } from "@/components/wms/print-dialog"
import { StatusBadge } from "@/components/wms/status-badge"
import { Stepper } from "@/components/wms/stepper"
import { TODAY, fmtDT, fmtDate } from "@/lib/clock"
import { OUTBOUND_FLOW } from "@/lib/mock"
import { useAccess, useRole } from "@/lib/role"
import { useWms } from "@/lib/store"
import { partnerRule } from "@/lib/seed"
import type { Outbound } from "@/lib/types"

const FINAL = ["Dikirim", "Selesai", "Dibatalkan"]
const late = (o: Outbound) => o.butuh < TODAY && !FINAL.includes(o.status)

export default function OutboundPage() {
  const orders = useWms((s) => s.outbound); const items = useWms((s) => s.items); const partners = useWms((s) => s.partners); const tasks = useWms((s) => s.tasks); const a = useWms.getState
  const { user } = useRole()
  const [st, setSt] = useState("all"); const [sel, setSel] = useState<string | null>(null); const [form, setForm] = useState(false)
  const [doc, setDoc] = useState<null | "pick" | "pack" | "sj">(null); const [cancel, setCancel] = useState(false); const [why, setWhy] = useState("")
  const edit = useAccess("Buat dan ubah order masuk dan keluar"); const cx = useAccess("Batalkan order")
  const o = orders.find((x) => x.id === sel)
  const nm = (sku: string) => items.find((i) => i.sku === sku)?.nama ?? sku
  const cust = partners.find((p) => p.nama === o?.pelanggan)

  const cols: Col<Outbound>[] = [
    { id: "id", header: "Nomor", sort: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { id: "cust", header: "Pelanggan", sort: (r) => r.pelanggan, cell: (r) => r.pelanggan },
    { id: "prio", header: "Prioritas", sort: (r) => (r.prioritas === "Tinggi" ? 0 : 1), csv: (r) => r.prioritas, cell: (r) => (r.prioritas === "Tinggi" ? <Badge variant="destructive">Tinggi</Badge> : r.prioritas) },
    { id: "butuh", header: "Butuh", sort: (r) => r.butuh, csv: (r) => fmtDate(r.butuh), cell: (r) => <span className={late(r) ? "font-medium text-red-600" : ""}>{fmtDate(r.butuh)}{late(r) ? " · terlambat" : ""}</span> },
    { id: "cut", header: "Cut-off", cell: (r) => r.cutoff, csv: (r) => r.cutoff },
    { id: "st", header: "Status", sort: (r) => r.status, cell: (r) => <><StatusBadge status={r.status} />{r.sebagian && <Badge variant="outline" className="ml-1">sebagian</Badge>}{r.batalDiajukan && <Badge variant="outline" className="ml-1">batal diajukan</Badge>}</> },
  ]
  const shortage = (x: Outbound) => x.baris.reduce((s, b) => s + b.qty - b.teralokasi, 0)
  const picks = tasks.filter((t) => t.ref === o?.id && t.tipe === "Picking")

  return (
    <>
      <PageHeader title="Order keluar" desc="Alokasi FEFO/FIFO/LIFO per SKU dengan aturan pelanggan; stok baru berkurang saat status Dikirim. Picking, packing, dan muat dikerjakan di aplikasi mobile." ref_="W-04, FR-OUT-01…16">
        <Button variant="outline" disabled={!edit.can} onClick={() => a().receiveFromErp("outbound", true)}>Simulasi kiriman ERP</Button>
        <Button disabled={!edit.canDo} onClick={() => setForm(true)}><Plus />Order manual</Button>
      </PageHeader>
      <DataTable rows={orders.filter((x) => st === "all" || x.status === st)} cols={cols} search={(r) => `${r.id} ${r.ref} ${r.pelanggan}`} exportName="order-keluar" onRow={(r) => setSel(r.id)}
        toolbar={<Select value={st} onValueChange={(v) => setSt(String(v))} items={[{ value: "all", label: "Semua status" }, ...[...OUTBOUND_FLOW, "Backorder", "Ditahan", "Dibatalkan"].map((s) => ({ value: s, label: s }))]}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Semua status</SelectItem>{[...OUTBOUND_FLOW, "Backorder", "Ditahan", "Dibatalkan"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>} />
      {form && <OrderForm onClose={() => setForm(false)} />}
      {doc && o && (doc === "pick" ? <PrintDialog title="Pick list" docNo={`PL-${o.id}`} onClose={() => setDoc(null)} wide><PickListDoc o={o} /></PrintDialog> : doc === "pack" ? <PrintDialog title="Packing list" docNo={`PK-${o.id}`} onClose={() => setDoc(null)} wide><PackingListDoc o={o} /></PrintDialog> : <PrintDialog title="Surat jalan" docNo={o.sj?.no ?? `SJ-${o.id}`} onClose={() => setDoc(null)} wide><SuratJalanDoc o={o} /></PrintDialog>)}
      {cancel && o && <FormDialog title={`Batalkan ${o.id}`} desc={cx.canApprove ? "Stok yang terkunci dilepas kembali Tersedia (BR-18)." : "Pengajuan dikirim ke supervisor (BR-12)."} submitLabel={cx.canApprove ? "Batalkan order" : "Ajukan pembatalan"} onClose={() => setCancel(false)} onSubmit={() => { if (a().cancelOrder(o.id, why)) { setCancel(false); setWhy("") } }}><Field label="Alasan"><Input value={why} onChange={(e) => setWhy(e.target.value)} /></Field></FormDialog>}

      <Sheet open={!!o} onOpenChange={(v) => !v && setSel(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-3xl">
          {o && <>
            <SheetHeader><SheetTitle className="flex items-center gap-2">{o.id} <StatusBadge status={o.status} /></SheetTitle><SheetDescription>{o.pelanggan} · Butuh {fmtDate(o.butuh)} · Prioritas {o.prioritas} · Cut-off {o.cutoff} · Ref {o.ref}</SheetDescription></SheetHeader>
            <div className="space-y-5 px-4 pb-6">
              <Stepper steps={OUTBOUND_FLOW} current={["Backorder", "Ditahan", "Dibatalkan"].includes(o.status) ? "Baru" : o.status} />
              {(() => { const pk = tasks.filter((t) => t.ref === o.id && t.tipe === "Picking" && t.status !== "Dibatalkan"); const open = pk.filter((t) => t.status !== "Selesai"); return pk.length > 0 && o.status !== "Dikirim" && o.status !== "Selesai" ? (
                <div className="rounded-md border bg-muted/40 p-3 text-sm"><b>Progres picking: {pk.length - open.length} dari {pk.length} task selesai.</b>{open.length > 0 ? <> Order baru masuk packing setelah semua selesai. Yang tersisa: {open.map((t) => <span key={t.id} className="mr-2 inline-block font-mono text-xs">{t.id} ({t.status}{t.petugas !== "-" ? `, ${t.petugas}` : ""})</span>)}</> : " Semua selesai."}</div>) : null })()}
              {cust && partnerRule(cust) !== "-" && <p className="rounded-md bg-muted px-3 py-2 text-xs">Aturan pelanggan: {partnerRule(cust)}{o.tungguLengkap ? " · order ini: tunggu lengkap" : ""}</p>}
              {o.batalDiajukan && <div className="flex flex-wrap items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm">Pembatalan diajukan {o.batalDiajukan.oleh}: “{o.batalDiajukan.alasan}”
                <Button size="sm" disabled={!cx.canApprove || o.batalDiajukan.oleh === user} onClick={() => a().cancelOrder(o.id, o.batalDiajukan!.alasan)}>Setujui</Button><Button size="sm" variant="outline" disabled={!cx.canApprove} onClick={() => a().rejectCancel(o.id)}>Tolak</Button></div>}
              <Table><TableHeader><TableRow><TableHead>SKU</TableHead><TableHead className="text-right">Pesan</TableHead><TableHead className="text-right">Teralokasi</TableHead><TableHead className="text-right">Kurang</TableHead><TableHead>Alokasi (lot · lokasi)</TableHead></TableRow></TableHeader>
                <TableBody>{o.baris.map((b) => (
                  <TableRow key={b.sku}><TableCell><div className="font-mono text-xs">{b.sku}</div><div className="text-xs text-muted-foreground">{nm(b.sku)}</div></TableCell>
                    <TableCell className="text-right tabular-nums">{b.qty} {b.uom}</TableCell><TableCell className="text-right tabular-nums">{b.teralokasi}</TableCell>
                    <TableCell className={`text-right tabular-nums ${b.qty > b.teralokasi && !FINAL.includes(o.status) ? "text-red-600" : ""}`}>{FINAL.includes(o.status) ? "-" : b.qty - b.teralokasi}</TableCell>
                    <TableCell className="text-xs">{b.alloc.map((x, i) => <div key={i}>{x.qty} × {x.lot}{x.exp ? ` (exp ${fmtDate(x.exp)})` : ""} @ {x.lokasi}</div>)}{!b.alloc.length && "-"}</TableCell></TableRow>
                ))}</TableBody></Table>
              <div className="flex flex-wrap gap-2">
                {["Baru", "Backorder"].includes(o.status) && <Button disabled={!edit.canDo} onClick={() => a().allocate(o.id)}>{o.status === "Backorder" ? "Alokasi ulang" : "Alokasikan"}</Button>}
                {o.status === "Dialokasikan" && <Button disabled={!edit.canDo} onClick={() => a().releaseOrder(o.id)}>Rilis picking</Button>}
                {o.status === "Ditahan" && <Button disabled={!edit.canDo} onClick={() => a().holdOrder(o.id)}>Lepas tahan</Button>}
                {!FINAL.includes(o.status) && o.status !== "Ditahan" && <Button variant="outline" disabled={!edit.can || edit.code === "B"} onClick={() => a().holdOrder(o.id)}>Tahan</Button>}
                {!FINAL.includes(o.status) && !o.batalDiajukan && <Button variant="destructive" disabled={!cx.can || cx.code === "B"} onClick={() => setCancel(true)}>{cx.canApprove ? "Batalkan" : "Ajukan pembatalan"}</Button>}
                <Button variant="outline" onClick={() => setDoc("pick")}><FileText />Pick list</Button>
                {o.pkgs.length > 0 && <Button variant="outline" onClick={() => setDoc("pack")}><FileText />Packing list</Button>}
                {o.sj && <Button variant="outline" onClick={() => setDoc("sj")}><FileText />Surat jalan</Button>}
              </div>
              {picks.length > 0 && <section className="space-y-1"><h3 className="text-sm font-semibold">Tugas picking (urut rute rak)</h3>{[...picks].sort((x, y) => x.urutan - y.urutan).map((t) => <div key={t.id} className="flex items-center justify-between rounded border px-3 py-1.5 text-xs"><span className="font-mono">{t.id}</span><span>{t.dari} → {t.sku} × {t.qty} {t.lot !== "-" ? `(${t.lot})` : ""}</span><span>{t.petugas}</span><StatusBadge status={t.status} /></div>)}</section>}
              {o.pkgs.length > 0 && <section className="space-y-1"><h3 className="text-sm font-semibold">Kemasan</h3>{o.pkgs.map((p) => <div key={p.id} className="flex items-center justify-between rounded border px-3 py-1.5 text-xs"><span className="font-mono">{p.id}</span><span>{p.isi.map((i) => `${i.qty} × ${i.sku}`).join(", ")}</span><span>{p.jenis || "-"} · {p.berat} kg</span><StatusBadge status={p.dimuat ? "Dimuat" : p.ditutup ? "Ditutup" : "Dibuka"} tone={p.dimuat ? "green" : p.ditutup ? "blue" : "amber"} /></div>)}</section>}
              {o.sj && <section className="space-y-1 text-sm"><h3 className="text-sm font-semibold">Pengiriman</h3><div>SJ {o.sj.no}{o.sj.kendaraan ? ` · ${o.sj.kendaraan}` : ""}{o.sj.resi ? ` · resi ${o.sj.resi}` : ""}{o.sj.bukti ? ` · bukti: ${o.sj.bukti}` : ""}{o.sj.waktu ? ` · ${fmtDT(o.sj.waktu)}` : ""}</div></section>}
              {o.status === "Dikirim" && <p className="text-xs text-amber-700">Menunggu konfirmasi ERP — lihat Log integrasi. Status Selesai setelah ERP menerima shipment.confirmed.</p>}
              {shortage(o) > 0 && !FINAL.includes(o.status) && <p className="text-xs text-muted-foreground">Kekurangan total {shortage(o)} unit.</p>}
            </div>
          </>}
        </SheetContent>
      </Sheet>
    </>
  )
}
