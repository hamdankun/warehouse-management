"use client"
import { useState } from "react"
import { Smartphone } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DataTable, type Col } from "@/components/wms/data-table"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { fmtDT } from "@/lib/clock"
import { useAccess } from "@/lib/role"
import { useWms } from "@/lib/store"
import type { Task } from "@/lib/types"

const TYPES = ["Putaway", "Picking", "Pindah", "Hitung", "Replenishment"]
export default function TugasPage() {
  const { tasks, users } = useWms(); const a = useWms.getState
  const [tp, setTp] = useState("all"); const [st, setSt] = useState("open")
  const asg = useAccess("Hold dan lepas hold stok"); const doit = useAccess("Putaway dan pindah barang")
  const staff = users.filter((u) => u.peran === "Operator" && u.status === "Aktif").map((u) => u.nama.split(" ")[0])
  const per = staff.map((n) => ({ n, open: tasks.filter((t) => t.petugas === n && !["Selesai", "Dibatalkan"].includes(t.status)).length, done: tasks.filter((t) => t.petugas === n && t.status === "Selesai").length }))
  const rows = tasks.filter((t) => (tp === "all" || t.tipe === tp) && (st === "all" || (st === "open" ? !["Selesai", "Dibatalkan"].includes(t.status) : t.status === st)))
  const cols: Col<Task>[] = [
    { id: "id", header: "Tugas", sort: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { id: "tp", header: "Tipe", sort: (r) => r.tipe, cell: (r) => r.tipe },
    { id: "ref", header: "Referensi", sort: (r) => r.ref, cell: (r) => <span className="font-mono text-xs">{r.ref}</span> },
    { id: "rt", header: "Dari → Ke", cell: (r) => `${r.dari} → ${r.ke}`, csv: (r) => `${r.dari}->${r.ke}` },
    { id: "it", header: "Barang", cell: (r) => `${r.qty} × ${r.sku}${r.lot !== "-" ? ` (${r.lot})` : ""}`, csv: (r) => `${r.qty} ${r.sku}` },
    { id: "pr", header: "Prioritas", sort: (r) => r.prio, cell: (r) => (r.prio === 1 ? <span className="font-medium text-red-600">Tinggi</span> : "Normal"), csv: (r) => r.prio },
    { id: "pt", header: "Petugas", sort: (r) => r.petugas, cell: (r) => (["Selesai", "Dibatalkan"].includes(r.status) ? r.petugas : <Select value={r.petugas} onValueChange={(v) => a().assignTask(r.id, String(v))} disabled={!asg.canApprove} items={[{ value: "-", label: "Belum ditugaskan" }, ...staff.map((s) => ({ value: s, label: s }))]}><SelectTrigger className="w-40" size="sm"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="-">Belum ditugaskan</SelectItem>{staff.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent></Select>), csv: (r) => r.petugas },
    { id: "st", header: "Status", sort: (r) => r.status, cell: (r) => <><StatusBadge status={r.status} />{r.catatan && <div className="mt-0.5 text-[11px] text-muted-foreground">{r.catatan}</div>}</>, csv: (r) => r.status },
    { id: "w", header: "Selesai", cell: (r) => (r.selesai ? fmtDT(r.selesai) : "-"), csv: (r) => r.selesai ?? "" },
    { id: "ac", header: "", cell: (r) => (
      <span className="flex gap-1">
        {r.status === "Exception" && <Button size="sm" disabled={!asg.canApprove} onClick={() => a().resolveException(r.id)}>Tutup exception</Button>}
        {["Pindah", "Replenishment"].includes(r.tipe) && !["Selesai", "Dibatalkan"].includes(r.status) && <Button size="sm" variant="outline" disabled={!doit.canDo} onClick={() => a().completeMoveTask(r.id)}>Selesaikan</Button>}
      </span>) },
  ]
  return (
    <>
      <PageHeader title="Tugas gudang" desc="Putaway, picking, pindah, hitung, dan replenishment. Petugas mengerjakannya di aplikasi mobile; supervisor menugaskan dan menutup exception." ref_="W-06, FR-OUT-06, BR-17">
        <Button variant="outline" nativeButton={false} render={<Link href="/mobile" />}><Smartphone />Buka aplikasi mobile</Button>
      </PageHeader>
      <div className="mb-4 grid gap-2 sm:grid-cols-3 lg:grid-cols-6">{per.map((p) => <div key={p.n} className="rounded-lg border p-3 text-sm"><div className="font-medium">{p.n}</div><div className="text-xs text-muted-foreground">{p.open} berjalan · {p.done} selesai</div></div>)}</div>
      <DataTable rows={rows} cols={cols} search={(r) => `${r.id} ${r.ref} ${r.sku} ${r.petugas}`} exportName="tugas" rowClass={(r) => (r.status === "Exception" ? "bg-red-50" : undefined)}
        toolbar={<>
          <Select value={tp} onValueChange={(v) => setTp(String(v))} items={[{ value: "all", label: "Semua tipe" }, ...TYPES.map((t) => ({ value: t, label: t }))]}><SelectTrigger className="w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Semua tipe</SelectItem>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent></Select>
          <Select value={st} onValueChange={(v) => setSt(String(v))} items={[{ value: "open", label: "Belum selesai" }, { value: "all", label: "Semua" }, { value: "Selesai", label: "Selesai" }, { value: "Exception", label: "Exception" }]}><SelectTrigger className="w-40"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="open">Belum selesai</SelectItem><SelectItem value="all">Semua</SelectItem><SelectItem value="Selesai">Selesai</SelectItem><SelectItem value="Exception">Exception</SelectItem></SelectContent></Select></>} />
    </>
  )
}
