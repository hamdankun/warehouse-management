"use client"
import { useState } from "react"
import { FileText, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DataTable, type Col } from "@/components/wms/data-table"
import { RmaDoc } from "@/components/wms/docs"
import { Field, FormDialog, Pick } from "@/components/wms/form"
import { RmaForm } from "@/components/wms/forms"
import { PageHeader } from "@/components/wms/page-header"
import { PrintDialog } from "@/components/wms/print-dialog"
import { StatusBadge } from "@/components/wms/status-badge"
import { useAccess } from "@/lib/role"
import { useWms } from "@/lib/store"
import type { Rma } from "@/lib/types"

const COND = ["Kemasan rusak", "Segel utuh, barang baik", "Barang cacat"]
export default function ReturPage() {
  const rmas = useWms((s) => s.returns); const a = useWms.getState
  const [form, setForm] = useState(false); const [rc, setRc] = useState<Rma | null>(null); const [cond, setCond] = useState(""); const [doc, setDoc] = useState<Rma | null>(null)
  const w = useAccess("Terima barang dengan scan"); const mk = useAccess("Buat dan ubah order masuk dan keluar"); const dec = useAccess("Hold dan lepas hold stok")
  const cols: Col<Rma>[] = [
    { id: "id", header: "RMA", sort: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { id: "ref", header: "Order asal", sort: (r) => r.ref, cell: (r) => <span className="font-mono text-xs">{r.ref}</span> },
    { id: "c", header: "Pelanggan", sort: (r) => r.pelanggan, cell: (r) => r.pelanggan },
    { id: "i", header: "Barang", cell: (r) => `${r.qty} × ${r.sku}`, csv: (r) => `${r.qty} ${r.sku}` },
    { id: "al", header: "Alasan", cell: (r) => r.alasan }, { id: "kd", header: "Kondisi", cell: (r) => r.kondisi ?? "-" },
    { id: "s", header: "Status", sort: (r) => r.status, cell: (r) => <StatusBadge status={r.status} />, csv: (r) => r.status },
    { id: "k", header: "Keputusan", cell: (r) => r.keputusan },
    { id: "ac", header: "", cell: (r) => (
      <span className="flex gap-1">
        {r.status === "Menunggu" && <Button size="sm" disabled={!w.canDo} onClick={() => { setRc(r); setCond("") }}>Terima fisik</Button>}
        {r.status === "Karantina" && (["Kembali ke stok", "Rusak", "Kembalikan ke supplier"] as const).map((k) => <Button key={k} size="sm" variant="outline" disabled={!dec.canApprove} onClick={() => a().decideRma(r.id, k)}>{k}</Button>)}
        <Button size="sm" variant="ghost" aria-label="Dokumen" onClick={() => setDoc(r)}><FileText /></Button>
      </span>) },
  ]
  return (
    <>
      <PageHeader title="Retur (RMA)" desc="Barang retur masuk Karantina sampai diperiksa. Hanya yang lulus kembali ke stok melalui putaway; yang rusak dipindah ke area rusak." ref_="W-09, FR-RET-01…05, BR-21">
        <Button disabled={!mk.canDo} onClick={() => setForm(true)}><Plus />Buat RMA</Button>
      </PageHeader>
      <DataTable rows={rmas} cols={cols} search={(r) => `${r.id} ${r.ref} ${r.pelanggan} ${r.sku}`} exportName="retur" />
      {form && <RmaForm onClose={() => setForm(false)} />}
      {doc && <PrintDialog title="Dokumen retur" docNo={doc.id} onClose={() => setDoc(null)}><RmaDoc m={doc} /></PrintDialog>}
      {rc && <FormDialog title={`Terima fisik ${rc.id}`} desc="Barang masuk lokasi retur RT-01 berstatus Karantina." submitLabel="Terima" onClose={() => setRc(null)} onSubmit={() => { if (!cond) return; if (a().receiveRma(rc.id, cond)) setRc(null) }}><Field label="Kondisi saat diterima"><Pick value={cond} onChange={setCond} options={COND.map((c) => ({ value: c, label: c }))} placeholder="Pilih kondisi" /></Field></FormDialog>}
    </>
  )
}
