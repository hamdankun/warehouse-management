"use client"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { DataTable, type Col } from "@/components/wms/data-table"
import { PageHeader } from "@/components/wms/page-header"
import { dwell, inWarehouse } from "@/lib/cargo-board"
import { ZONES, type Piece } from "@/lib/cargo-types"
import { fmtDT } from "@/lib/clock"
import { useNow } from "@/hooks/use-now"
import { useWms } from "@/lib/store"
import { cn } from "@/lib/utils"

type Row = Piece & { flight: string; komoditas: string; freeLeft: number; hold: boolean }
export default function ZonesPage() {
  const awbs = useWms((s) => s.awbs); const exc = useWms((s) => s.exceptions); const st = useWms((s) => s.settings); const now = useNow(); const [zona, setZona] = useState("")
  const held = new Set(exc.filter((e) => e.hold && e.status !== "Selesai").map((e) => e.awb))
  const rows: Row[] = awbs.filter(inWarehouse).flatMap((a) => { const free = dwell(a, now, st.freeJam, st.tarifSimpanKgHari).freeLeft; return a.pieces.map((p) => ({ ...p, flight: a.flight, komoditas: a.komoditas, freeLeft: free, hold: held.has(a.no) })) })
  const sum = ZONES.map((z) => { const r = rows.filter((x) => x.zona === z); return { z, koli: r.length, awb: new Set(r.map((x) => x.awb)).size, kg: r.reduce((n, x) => n + x.kg, 0), lewat: r.filter((x) => x.freeLeft < 0).length, tahan: r.filter((x) => x.hold).length } })
  const cols: Col<Row>[] = [
    { id: "id", header: "Koli", sort: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { id: "z", header: "Zona", sort: (r) => r.zona, cell: (r) => r.zona },
    { id: "f", header: "Penerbangan", sort: (r) => r.flight, cell: (r) => r.flight },
    { id: "k", header: "Komoditas", sort: (r) => r.komoditas, cell: (r) => <Badge variant="outline">{r.komoditas}</Badge>, csv: (r) => r.komoditas },
    { id: "w", header: "Berat (kg)", sort: (r) => r.kg, cell: (r) => r.kg },
    { id: "t", header: "Diterima", sort: (r) => r.waktu, cell: (r) => fmtDT(r.waktu), csv: (r) => r.waktu },
    { id: "g", header: "Sisa masa gratis", sort: (r) => r.freeLeft, cell: (r) => <span className={r.freeLeft < 0 ? "font-semibold text-red-700" : r.freeLeft < 4 ? "text-amber-700" : ""}>{r.freeLeft < 0 ? "Lewat" : `${r.freeLeft.toFixed(1)} jam`}</span>, csv: (r) => r.freeLeft.toFixed(1) },
    { id: "h", header: "Ditahan", sort: (r) => Number(r.hold), cell: (r) => (r.hold ? <Badge variant="outline" className="border-red-300 bg-red-50 text-red-800">Ditahan</Badge> : "-"), csv: (r) => (r.hold ? "Ya" : "") },
  ]
  return (
    <>
      <PageHeader title="Zona penyimpanan" desc="Ringkasan isi tiap zona di terminal. Pilih zona untuk melihat koli yang disimpan di dalamnya." />
      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {sum.map((s) => (
          <button key={s.z} type="button" aria-pressed={zona === s.z} onClick={() => setZona(zona === s.z ? "" : s.z)}
            className={cn("rounded-lg border p-3 text-left transition-colors hover:bg-muted/50", zona === s.z && "border-primary bg-primary/5", s.koli === 0 && "text-muted-foreground")}>
            <p className="font-medium">{s.z}</p>
            <p className="mt-1 text-2xl font-semibold">{s.koli}<span className="ml-1 text-sm font-normal text-muted-foreground">koli</span></p>
            <p className="text-xs text-muted-foreground">{s.awb} AWB · {s.kg} kg</p>
            {(s.lewat > 0 || s.tahan > 0) && <p className="mt-1 flex flex-wrap gap-x-3 text-xs">{s.lewat > 0 && <span className="text-red-700">{s.lewat} lewat masa gratis</span>}{s.tahan > 0 && <span className="text-amber-700">{s.tahan} ditahan</span>}</p>}
          </button>
        ))}
      </div>
      <h2 className="mb-2 text-sm font-medium">{zona ? `Isi zona ${zona}` : "Semua zona"}{zona && <button type="button" onClick={() => setZona("")} className="ml-2 text-xs font-normal text-primary hover:underline">tampilkan semua</button>}</h2>
      <DataTable rows={zona ? rows.filter((r) => r.zona === zona) : rows} cols={cols} search={(r) => `${r.id} ${r.flight} ${r.zona} ${r.komoditas}`} exportName={zona ? `zona-${zona}` : "zona-semua"} />
    </>
  )
}
