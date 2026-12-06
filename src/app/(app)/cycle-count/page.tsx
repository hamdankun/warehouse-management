"use client"
import { useState } from "react"
import { Plus } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DataTable, type Col } from "@/components/wms/data-table"
import { CountForm } from "@/components/wms/forms"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { useAccess } from "@/lib/role"
import { useWms } from "@/lib/store"
import type { Count } from "@/lib/types"

export default function CountPage() {
  const counts = useWms((s) => s.counts); const locs = useWms((s) => s.locations); const a = useWms.getState
  const [form, setForm] = useState(false); const [sel, setSel] = useState<string | null>(null); const [vals, setVals] = useState<Record<string, string>>({})
  const doit = useAccess("Kerjakan cycle count"); const appr = useAccess("Setujui selisih cycle count")
  const c = counts.find((x) => x.id === sel)
  const fin = (l: Count["lines"][number]) => l.hitung2 ?? l.hitung
  const cols: Col<Count>[] = [
    { id: "id", header: "Nomor", sort: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { id: "l", header: "Lingkup", sort: (r) => r.lingkup, cell: (r) => <>{r.lingkup}{r.pemicu && <div className="text-[11px] text-muted-foreground">Pemicu: {r.pemicu}</div>}</>, csv: (r) => r.lingkup },
    { id: "j", header: "Jenis", cell: (r) => r.jenis }, { id: "jd", header: "Jadwal", cell: (r) => r.jadwal },
    { id: "p", header: "Petugas", cell: (r) => r.petugas + (r.petugas2 ? ` / ${r.petugas2}` : "") },
    { id: "s", header: "Status", sort: (r) => r.status, cell: (r) => <StatusBadge status={r.status} />, csv: (r) => r.status },
  ]
  return (
    <>
      <PageHeader title="Cycle count & opname" desc="Hitung buta: jumlah sistem disembunyikan dari petugas. Lokasi terkunci saat dihitung; selisih di atas ambang → hitung ulang oleh petugas lain; penyesuaian dibuat setelah disetujui." ref_="W-08, FR-CC-01…07, BR-19">
        <Button disabled={!appr.canApprove && !doit.canDo} onClick={() => setForm(true)}><Plus />Buat tugas hitung</Button>
      </PageHeader>
      <DataTable rows={counts} cols={cols} search={(r) => `${r.id} ${r.lingkup} ${r.petugas}`} exportName="cycle-count" onRow={(r) => { setSel(r.id); setVals({}) }} />
      {form && <CountForm onClose={() => setForm(false)} />}
      <Sheet open={!!c} onOpenChange={(o) => !o && setSel(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          {c && <>
            <SheetHeader><SheetTitle className="flex items-center gap-2">{c.id} <StatusBadge status={c.status} /></SheetTitle><SheetDescription>{c.lingkup} · {c.lokasi.map((k) => locs.find((l) => l.kode === k)?.terkunci ? `${k} 🔒` : k).join(", ")}</SheetDescription></SheetHeader>
            <div className="space-y-4 px-4 pb-6">
              <div className="flex flex-wrap gap-2">
                {["Menunggu", "Menunggu hitung ulang"].includes(c.status) && <Button disabled={!doit.canDo} onClick={() => a().startCount(c.id)}>{c.status === "Menunggu" ? "Mulai hitung (kunci lokasi)" : "Mulai hitung ulang"}</Button>}
                {c.status === "Menunggu persetujuan" && <Button disabled={!appr.canApprove} onClick={() => a().approveCount(c.id)}>Setujui selisih</Button>}
                <Button variant="outline" nativeButton={false} render={<Link href="/mobile" />}>Hitung di mobile</Button>
              </div>
              {c.status === "Berjalan" || c.status === "Menunggu hitung ulang" ? (
                c.lines.length > 0 && <div className="space-y-2"><p className="text-xs text-muted-foreground">Jumlah sistem disembunyikan (hitung buta). Isi hasil hitung fisik.</p>
                  {c.lines.map((l) => { const k = `${l.sku}|${l.lot}`; return <div key={k} className="flex items-center justify-between gap-2 rounded border px-3 py-2 text-sm"><span>{l.sku} <span className="text-xs text-muted-foreground">{l.lot}</span></span><Input className="w-28" type="number" min={0} placeholder="Hitung" value={vals[k] ?? ""} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} /></div> })}
                  <Button disabled={!doit.canDo} onClick={() => { if (a().submitCount(c.id, Object.fromEntries(Object.entries(vals).map(([k, v]) => [k, Number(v)])))) setVals({}) }}>Kirim hasil</Button></div>
              ) : c.lines.length > 0 && (
                <Table><TableHeader><TableRow><TableHead>SKU</TableHead><TableHead>Lot</TableHead><TableHead className="text-right">Sistem</TableHead><TableHead className="text-right">Hitung 1</TableHead><TableHead className="text-right">Hitung 2</TableHead><TableHead className="text-right">Selisih</TableHead></TableRow></TableHeader>
                  <TableBody>{c.lines.map((l) => { const d = (fin(l) ?? l.sistem) - l.sistem; return <TableRow key={l.sku + l.lot}><TableCell>{l.sku}</TableCell><TableCell>{l.lot}</TableCell><TableCell className="text-right">{l.sistem}</TableCell><TableCell className="text-right">{l.hitung ?? "-"}</TableCell><TableCell className="text-right">{l.hitung2 ?? "-"}</TableCell><TableCell className={`text-right font-medium ${d ? "text-red-600" : ""}`}>{d > 0 ? "+" : ""}{d}</TableCell></TableRow> })}</TableBody></Table>
              )}
            </div>
          </>}
        </SheetContent>
      </Sheet>
    </>
  )
}
