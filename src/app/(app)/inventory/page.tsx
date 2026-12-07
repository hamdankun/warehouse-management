"use client"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { DataTable, type Col } from "@/components/wms/data-table"
import { Pick } from "@/components/wms/form"
import { PageHeader } from "@/components/wms/page-header"
import { dwell } from "@/lib/cargo-board"
import { ZONES, type Piece } from "@/lib/cargo-types"
import { fmtDT } from "@/lib/clock"
import { useNow } from "@/hooks/use-now"
import { useWms } from "@/lib/store"

type Row = Piece & { flight: string; komoditas: string; freeLeft: number }
export default function StokKargoPage() {
  const awbs = useWms((s) => s.awbs); const st = useWms((s) => s.settings); const now = useNow(); const [zona, setZona] = useState("")
  const rows: Row[] = awbs.filter((a) => !["Dirilis", "Ditolak"].includes(a.status)).flatMap((a) => a.pieces.map((p) => ({ ...p, flight: a.flight, komoditas: a.komoditas, freeLeft: dwell(a, now, st.freeJam, st.tarifSimpanKgHari).freeLeft })))
  const cols: Col<Row>[] = [
    { id: "id", header: "Koli", sort: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { id: "f", header: "Penerbangan", sort: (r) => r.flight, cell: (r) => r.flight },
    { id: "k", header: "Komoditas", sort: (r) => r.komoditas, cell: (r) => <Badge variant="outline">{r.komoditas}</Badge>, csv: (r) => r.komoditas },
    { id: "z", header: "Zona", sort: (r) => r.zona, cell: (r) => r.zona },
    { id: "w", header: "Berat (kg)", sort: (r) => r.kg, cell: (r) => r.kg },
    { id: "d", header: "Dimensi (cm)", cell: (r) => (r.p && r.l && r.t ? `${r.p}×${r.l}×${r.t}` : "belum diisi"), csv: (r) => `${r.p}x${r.l}x${r.t}` },
    { id: "t", header: "Diterima", sort: (r) => r.waktu, cell: (r) => fmtDT(r.waktu), csv: (r) => r.waktu },
    { id: "g", header: "Sisa masa gratis", sort: (r) => r.freeLeft, cell: (r) => <span className={r.freeLeft < 0 ? "font-semibold text-red-700" : r.freeLeft < 4 ? "text-amber-700" : ""}>{r.freeLeft < 0 ? "Lewat" : `${r.freeLeft.toFixed(1)} jam`}</span>, csv: (r) => r.freeLeft.toFixed(1) },
  ]
  return (
    <>
      <PageHeader title="Stok kargo" desc="Koli yang saat ini berada di terminal, per zona penyimpanan. Dibuat dari hasil scan penerimaan." />
      <DataTable rows={zona ? rows.filter((r) => r.zona === zona) : rows} cols={cols} search={(r) => `${r.id} ${r.flight} ${r.zona}`} exportName="stok-kargo"
        toolbar={<Pick value={zona} onChange={setZona} options={[{ value: "", label: "Semua zona" }, ...ZONES.map((z) => ({ value: z, label: z }))]} />} />
    </>
  )
}
