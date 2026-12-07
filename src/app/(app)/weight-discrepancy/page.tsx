"use client"
import { Send } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DataTable, type Col } from "@/components/wms/data-table"
import { PageHeader } from "@/components/wms/page-header"
import { weightDelta } from "@/lib/cargo"
import type { Awb } from "@/lib/cargo-types"
import { useAccess } from "@/lib/role"
import { useWms } from "@/lib/store"

type Row = Awb & ReturnType<typeof weightDelta>
export default function SelisihBeratPage() {
  const awbs = useWms((s) => s.awbs); const div = useWms((s) => s.settings.divisorVol); const a = useWms.getState; const acc = useAccess("Kirim selisih berat ke CargoFlash")
  const rows: Row[] = awbs.filter((x) => x.pieces.length > 0).map((x) => ({ ...x, ...weightDelta(x.beratDeklarasi, x.pieces, div) }))
  const recovered = awbs.reduce((n, x) => n + (x.selisihTerkirim ?? 0), 0); const pending = rows.filter((r) => r.deltaKg > 0 && r.selisihTerkirim === undefined && !r.missingDims)
  const cols: Col<Row>[] = [
    { id: "no", header: "AWB", sort: (r) => r.no, cell: (r) => <span className="font-mono text-xs">{r.no}</span> },
    { id: "f", header: "Penerbangan", sort: (r) => r.flight, cell: (r) => r.flight },
    { id: "d", header: "Deklarasi (kg)", sort: (r) => r.beratDeklarasi, cell: (r) => r.beratDeklarasi },
    { id: "a", header: "Aktual (kg)", sort: (r) => r.actualKg, cell: (r) => r.actualKg },
    { id: "v", header: "Volumetrik (kg)", sort: (r) => r.volKg, cell: (r) => r.volKg.toFixed(1), csv: (r) => r.volKg.toFixed(1) },
    { id: "c", header: "Tertagih (kg)", sort: (r) => r.chargeableKg, cell: (r) => <b>{r.chargeableKg}</b> },
    { id: "s", header: "Selisih (kg)", sort: (r) => r.deltaKg, cell: (r) => <span className={r.deltaKg > 0 ? "font-semibold text-red-700" : ""}>{r.deltaKg > 0 ? "+" : ""}{r.deltaKg}</span>, csv: (r) => r.deltaKg },
    { id: "st", header: "Status", cell: (r) => r.missingDims ? <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-900">Dimensi belum diisi</Badge> : r.selisihTerkirim !== undefined ? <Badge variant="outline">Terkirim +{r.selisihTerkirim} kg</Badge> : r.deltaKg > 0 ? <Badge variant="outline" className="border-red-300 bg-red-50 text-red-800">{r.status === "Diterima" ? "Perlu dikirim" : "Menunggu penerimaan selesai"}</Badge> : "-", csv: (r) => (r.missingDims ? "Dimensi belum diisi" : r.selisihTerkirim ?? "") },
    { id: "ac", header: "", cell: (r) => r.deltaKg > 0 && r.selisihTerkirim === undefined && r.status === "Diterima" && <Button size="sm" disabled={!acc.canDo} onClick={(e) => { e.stopPropagation(); a().sendWeightDelta(r.no) }}><Send />Kirim ke CargoFlash</Button> },
  ]
  return (
    <>
      <PageHeader title="Selisih berat" desc={`Bandingkan berat deklarasi dengan berat aktual dan volumetrik (pembagi ${div}). Berat tertagih = yang terbesar, dibulatkan ke atas per 0,5 kg. Selisih dikirim ke modul pendapatan CargoFlash.`} ref_="Usulan fitur 2" />
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border p-4"><div className="text-xs text-muted-foreground">Berat tertagih dipulihkan</div><div className="text-2xl font-semibold">{recovered} kg</div></div>
        <div className="rounded-lg border p-4"><div className="text-xs text-muted-foreground">AWB menunggu dikirim</div><div className="text-2xl font-semibold">{pending.length}</div></div>
        <div className="rounded-lg border p-4"><div className="text-xs text-muted-foreground">Potensi selisih belum terkirim</div><div className="text-2xl font-semibold">{pending.reduce((n, r) => n + r.deltaKg, 0)} kg</div></div>
      </div>
      <DataTable rows={rows} cols={cols} search={(r) => `${r.no} ${r.flight} ${r.agen}`} exportName="selisih-berat" />
    </>
  )
}
