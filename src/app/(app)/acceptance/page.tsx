"use client"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DataTable, type Col } from "@/components/wms/data-table"
import { AcceptancePanel } from "@/components/wms/acceptance-panel"
import { Pick } from "@/components/wms/form"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import type { Awb } from "@/lib/cargo-types"
import { fmtDT } from "@/lib/clock"
import { useWms } from "@/lib/store"

export default function PenerimaanPage() {
  const awbs = useWms((s) => s.awbs).filter((a) => a.asal === "CGK"); const [sel, setSel] = useState<string | null>(null); const [fl, setFl] = useState("")
  const flights = [...new Set(awbs.map((a) => a.flight))]
  const cols: Col<Awb>[] = [
    { id: "no", header: "AWB", sort: (r) => r.no, cell: (r) => <span className="font-mono text-xs">{r.no}</span> },
    { id: "f", header: "Penerbangan", sort: (r) => r.flight, cell: (r) => `${r.flight} ${r.asal}→${r.tujuan}` },
    { id: "k", header: "Komoditas", sort: (r) => r.komoditas, cell: (r) => <Badge variant="outline">{r.komoditas}</Badge>, csv: (r) => r.komoditas },
    { id: "ag", header: "Agen", sort: (r) => r.agen, cell: (r) => r.agen },
    { id: "kl", header: "Koli", sort: (r) => r.pieces.length, cell: (r) => `${r.pieces.length}/${r.koliTotal}`, csv: (r) => `${r.pieces.length}/${r.koliTotal}` },
    { id: "w", header: "Waktu terima", cell: (r) => (r.diterimaPada ? fmtDT(r.diterimaPada) : "-"), csv: (r) => r.diterimaPada ?? "" },
    { id: "s", header: "Status", sort: (r) => r.status, cell: (r) => <StatusBadge status={r.status} />, csv: (r) => r.status },
  ]
  const open = awbs.find((a) => a.no === sel)
  return (
    <>
      <PageHeader title="Penerimaan kargo" desc="Pindai setiap koli terhadap AWB dari CargoFlash. Catat berat, dimensi, foto, dan lengkapi dokumen wajib sesuai komoditas. Selesaikan hanya bila semua koli lengkap." ref_="Usulan fitur 1">
        <Pick value={fl} onChange={setFl} options={[{ value: "", label: "Semua penerbangan" }, ...flights.map((f) => ({ value: f, label: f }))]} />
      </PageHeader>
      <DataTable rows={fl ? awbs.filter((a) => a.flight === fl) : awbs} cols={cols} search={(r) => `${r.no} ${r.agen} ${r.konsignee} ${r.flight}`} exportName="penerimaan-kargo" onRow={(r) => setSel(r.no)} />
      <Dialog open={!!open} onOpenChange={(o) => !o && setSel(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle>AWB {open?.no}</DialogTitle><DialogDescription>Penerimaan di terminal kargo</DialogDescription></DialogHeader>
          {open && <AcceptancePanel key={open.no + open.pieces.length} no={open.no} />}
        </DialogContent>
      </Dialog>
    </>
  )
}
