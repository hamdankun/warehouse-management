"use client"
import { useState } from "react"
import { FileText, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AsnForm } from "@/components/wms/forms"
import { DataTable, type Col } from "@/components/wms/data-table"
import { GrnDoc, VarianceDoc } from "@/components/wms/docs"
import { FormDialog, Field } from "@/components/wms/form"
import { PageHeader } from "@/components/wms/page-header"
import { PrintDialog } from "@/components/wms/print-dialog"
import { ReceiveDialog } from "@/components/wms/receive-dialog"
import { StatusBadge } from "@/components/wms/status-badge"
import { Stepper } from "@/components/wms/stepper"
import { fmtDT, fmtDate } from "@/lib/clock"
import { serialStr } from "@/lib/domain"
import { INBOUND_FLOW } from "@/lib/mock"
import { useAccess } from "@/lib/role"
import { useWms } from "@/lib/store"
import type { Inbound, Receipt } from "@/lib/types"

const sum = (d: Inbound, k: "qty" | "diterima") => d.baris.reduce((a, b) => a + b[k], 0)

export default function InboundPage() {
  const docs = useWms((s) => s.inbound); const items = useWms((s) => s.items); const a = useWms.getState
  const [st, setSt] = useState("all"); const [sel, setSel] = useState<string | null>(null)
  const [form, setForm] = useState(false); const [rcv, setRcv] = useState(false); const [print, setPrint] = useState<{ d: Inbound; r?: Receipt } | null>(null)
  const [dlg, setDlg] = useState<null | { t: "tutup" | "batal"; rid?: string }>(null); const [reason, setReason] = useState(""); const [ci, setCi] = useState({ plat: "", supir: "" })
  const edit = useAccess("Buat dan ubah order masuk dan keluar"); const rc = useAccess("Terima barang dengan scan"); const tol = useAccess("Terima di luar toleransi")
  const d = docs.find((x) => x.id === sel)
  const nm = (sku: string) => items.find((i) => i.sku === sku)?.nama ?? sku

  const cols: Col<Inbound>[] = [
    { id: "id", header: "Nomor", sort: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { id: "ref", header: "Ref ERP", sort: (r) => r.ref, cell: (r) => <span className="font-mono text-xs">{r.ref}</span> },
    { id: "sup", header: "Supplier", sort: (r) => r.supplier, cell: (r) => r.supplier },
    { id: "eta", header: "Tiba", sort: (r) => r.eta, csv: (r) => fmtDate(r.eta), cell: (r) => fmtDate(r.eta) },
    { id: "src", header: "Sumber", sort: (r) => r.sumber, cell: (r) => r.sumber },
    { id: "prog", header: "Progres", sort: (r) => sum(r, "diterima") / (sum(r, "qty") || 1), csv: (r) => `${sum(r, "diterima")}/${sum(r, "qty")}`, cell: (r) => <span className="tabular-nums">{sum(r, "diterima")}/{sum(r, "qty")}</span> },
    { id: "st", header: "Status", sort: (r) => r.status, cell: (r) => <StatusBadge status={r.status} /> },
  ]
  const canRcv = d && ["Menunggu", "Sedang diterima", "Diterima sebagian"].includes(d.status)

  return (
    <>
      <PageHeader title="Dokumen masuk (ASN/PO)" desc="Dari ERP atau manual. Klik baris untuk detail, check-in, penerimaan, QC, selisih, dan GRN." ref_="W-03, FR-IN-01…12">
        <Button variant="outline" onClick={() => a().receiveFromErp("inbound", true)} disabled={!edit.can}>Simulasi kiriman ERP</Button>
        <Button disabled={!edit.canDo} onClick={() => setForm(true)}><Plus />ASN manual</Button>
      </PageHeader>
      <DataTable rows={docs.filter((x) => st === "all" || x.status === st)} cols={cols} search={(r) => `${r.id} ${r.ref} ${r.supplier}`} exportName="dokumen-masuk" onRow={(r) => setSel(r.id)}
        toolbar={<Select value={st} onValueChange={(v) => setSt(String(v))} items={[{ value: "all", label: "Semua status" }, ...[...INBOUND_FLOW, "Ditutup", "Dibatalkan"].map((s) => ({ value: s, label: s }))]}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Semua status</SelectItem>{[...INBOUND_FLOW, "Ditutup", "Dibatalkan"].map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>} />

      {form && <AsnForm onClose={() => setForm(false)} />}
      {rcv && d && <ReceiveDialog d={d} onClose={() => setRcv(false)} />}
      {print && (print.r ? <PrintDialog title="GRN" docNo={print.r.id} onClose={() => setPrint(null)} wide><GrnDoc d={print.d} r={print.r} /></PrintDialog> : <PrintDialog title="Laporan selisih" docNo={`SEL-${print.d.id}`} onClose={() => setPrint(null)} wide><VarianceDoc d={print.d} /></PrintDialog>)}
      {dlg && d && <FormDialog title={dlg.t === "tutup" ? "Tutup dokumen dengan selisih" : `Batalkan penerimaan ${dlg.rid}`} desc="Alasan wajib dan tercatat di audit trail." submitLabel="Konfirmasi" onClose={() => setDlg(null)} onSubmit={() => { if ((dlg.t === "tutup" ? a().inboundStatus(d.id, "Ditutup", reason) : a().cancelReceipt(d.id, dlg.rid!, reason))) { setDlg(null); setReason("") } }}><Field label="Alasan"><Input value={reason} onChange={(e) => setReason(e.target.value)} /></Field></FormDialog>}

      <Sheet open={!!d} onOpenChange={(o) => !o && setSel(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-3xl">
          {d && <>
            <SheetHeader><SheetTitle className="flex items-center gap-2">{d.id} <StatusBadge status={d.status} /></SheetTitle><SheetDescription>{d.supplier} · Ref {d.ref} · Tiba {fmtDate(d.eta)} · {d.sumber}</SheetDescription></SheetHeader>
            <div className="space-y-5 px-4 pb-6">
              <Stepper steps={INBOUND_FLOW.filter((x) => x !== "Sedang diterima" && (x !== "Diterima sebagian" || d.receipts.length > 1 || d.status === "Diterima sebagian"))} current={d.status === "Ditutup" ? "Diterima sebagian" : d.status} />
              <div className="flex flex-wrap gap-2">
                {d.status === "Draft" && <Button disabled={!edit.canDo} onClick={() => a().inboundStatus(d.id, "Menunggu")}>Konfirmasi dokumen</Button>}
                {canRcv && <Button disabled={!rc.canDo} onClick={() => setRcv(true)}>Terima barang</Button>}
                {d.status === "Diterima sebagian" && <Button variant="outline" disabled={!tol.canApprove} onClick={() => setDlg({ t: "tutup" })}>Tutup dengan selisih</Button>}
                {["Draft", "Menunggu"].includes(d.status) && <Button variant="destructive" disabled={!edit.can || edit.code === "B"} onClick={() => a().inboundStatus(d.id, "Dibatalkan")}>Batalkan</Button>}
                <Button variant="outline" onClick={() => setPrint({ d })}><FileText />Laporan selisih</Button>
              </div>
              {d.status === "Draft" && <p className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">Dokumen masih Draft. Klik <b>Konfirmasi dokumen</b> dulu, baru tombol <b>Terima barang</b> muncul.</p>}
              <Table><TableHeader><TableRow><TableHead>SKU</TableHead><TableHead className="text-right">Diminta</TableHead><TableHead className="text-right">Diterima</TableHead><TableHead className="text-right">Sisa</TableHead></TableRow></TableHeader>
                <TableBody>{d.baris.map((b) => <TableRow key={b.sku}><TableCell><div className="font-mono text-xs">{b.sku}</div><div className="text-xs text-muted-foreground">{nm(b.sku)}</div></TableCell><TableCell className="text-right tabular-nums">{b.qty} {b.uom}</TableCell><TableCell className="text-right tabular-nums">{b.diterima}</TableCell><TableCell className={`text-right tabular-nums ${b.qty > b.diterima ? "text-amber-700" : ""}`}>{Math.max(0, b.qty - b.diterima)}</TableCell></TableRow>)}</TableBody></Table>

              <section className="space-y-2"><h3 className="text-sm font-semibold">Check-in kendaraan (FR-IN-09)</h3>
                {d.checkin ? <div className="flex flex-wrap items-center gap-3 text-sm"><span>{d.checkin.plat} · {d.checkin.supir}</span><span>Tiba {fmtDT(d.checkin.tiba)}</span><span>{d.checkin.selesai ? `Selesai bongkar ${fmtDT(d.checkin.selesai)} (tunggu ${Math.max(0, Math.round((Date.parse(d.checkin.selesai) - Date.parse(d.checkin.tiba)) / 60000))} menit)` : <Button size="sm" variant="outline" disabled={!rc.canDo} onClick={() => a().checkOut(d.id)}>Selesai bongkar</Button>}</span></div>
                  : <div className="flex flex-wrap gap-2"><Input className="w-36" placeholder="Plat nomor" value={ci.plat} onChange={(e) => setCi({ ...ci, plat: e.target.value })} /><Input className="w-36" placeholder="Supir" value={ci.supir} onChange={(e) => setCi({ ...ci, supir: e.target.value })} /><Button size="sm" disabled={!rc.canDo || !ci.plat || !ci.supir || d.status === "Draft"} onClick={() => { a().checkIn(d.id, ci.plat, ci.supir); setCi({ plat: "", supir: "" }) }}>Check-in</Button></div>}
              </section>

              <section className="space-y-2"><h3 className="text-sm font-semibold">Penerimaan (GRN)</h3>
                {d.receipts.length === 0 && <p className="text-sm text-muted-foreground">Belum ada penerimaan.</p>}
                {d.receipts.map((r) => (
                  <div key={r.id} className="space-y-2 rounded-lg border p-3 text-sm">
                    <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-xs">{r.id}</span><StatusBadge status={r.status} tone={r.status === "Diposting" ? "green" : r.status === "Menunggu persetujuan" ? "amber" : "red"} /><StatusBadge status={`QC: ${r.qc}`} tone={r.qc === "Lulus" ? "green" : r.qc === "Karantina" ? "amber" : "red"} /><span className="text-xs text-muted-foreground">{fmtDT(r.waktu)} · {r.user}{r.blind ? " · blind" : ""}</span></div>
                    <ul className="space-y-0.5 text-xs">{r.lines.map((l, i) => <li key={i}>{l.qty} × {l.sku} · lot {l.lot}{l.exp ? ` · exp ${fmtDate(l.exp)}` : ""}{l.serial ? ` · ${serialStr(l.serial)}` : ""}{l.lpn ? ` · LPN ${l.lpn}` : ""}</li>)}</ul>
                    {r.selisih.length > 0 && <p className="text-xs text-amber-700">Selisih: {r.selisih.map((x) => `${x.jenis} ${x.qty} ${x.sku} (${x.alasan})`).join("; ")}</p>}
                    {r.catatan && <p className="text-xs text-amber-700">⚠ {r.catatan}</p>}
                    <div className="flex flex-wrap gap-2">
                      {r.status === "Menunggu persetujuan" && <><Button size="sm" disabled={!tol.canApprove} onClick={() => a().decideReceipt(d.id, r.id, true)}>Setujui kelebihan</Button><Button size="sm" variant="outline" disabled={!tol.canApprove} onClick={() => a().decideReceipt(d.id, r.id, false)}>Tolak</Button></>}
                      {r.status === "Diposting" && <Button size="sm" variant="outline" disabled={!tol.canApprove} onClick={() => setDlg({ t: "batal", rid: r.id })}>Batalkan penerimaan</Button>}
                      <Button size="sm" variant="outline" onClick={() => setPrint({ d, r })}><FileText />Cetak GRN</Button>
                    </div>
                  </div>
                ))}
              </section>
              {d.tutup && <p className="text-xs text-muted-foreground">Ditutup oleh {d.tutup.oleh}: {d.tutup.alasan}</p>}
            </div>
          </>}
        </SheetContent>
      </Sheet>
    </>
  )
}
