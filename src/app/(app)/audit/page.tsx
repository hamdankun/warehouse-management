"use client"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { DataTable, type Col } from "@/components/wms/data-table"
import { PageHeader } from "@/components/wms/page-header"
import { fmtDT } from "@/lib/clock"
import { useWms } from "@/lib/store"
import type { Audit } from "@/lib/types"

export default function AuditPage() {
  const logs = useWms((s) => s.audit); const [from, setFrom] = useState(""); const [user, setUser] = useState("")
  const rows = logs.filter((l) => (!from || l.waktu.slice(0, 10) >= from) && (!user || l.user.toLowerCase().includes(user.toLowerCase())))
  const cols: Col<Audit>[] = [
    { id: "w", header: "Waktu", sort: (r) => r.waktu, cell: (r) => <span className="text-xs">{fmtDT(r.waktu)}</span>, csv: (r) => r.waktu },
    { id: "u", header: "Pengguna", sort: (r) => r.user, cell: (r) => r.user },
    { id: "p", header: "Perangkat", cell: (r) => <span className="text-xs">{r.perangkat}</span>, csv: (r) => r.perangkat },
    { id: "e", header: "Entitas", sort: (r) => r.entitas, cell: (r) => r.entitas },
    { id: "a", header: "Aksi", sort: (r) => r.aksi, cell: (r) => r.aksi },
    { id: "b", header: "Sebelum", cell: (r) => <span className="text-xs text-muted-foreground">{r.sebelum}</span>, csv: (r) => r.sebelum },
    { id: "c", header: "Sesudah", cell: (r) => <span className="text-xs">{r.sesudah}</span>, csv: (r) => r.sesudah },
  ]
  return (
    <>
      <PageHeader title="Audit trail" desc="Pengguna, waktu, perangkat, aksi, serta nilai sebelum dan sesudah. Hanya-tambah: tidak dapat diubah atau dihapus; disimpan minimal 5 tahun." ref_="W-13, FR-SYS-01" />
      <DataTable rows={rows} cols={cols} search={(r) => Object.values(r).join(" ")} exportName="audit-trail" pageSize={15}
        toolbar={<><Input type="date" className="w-40" aria-label="Sejak tanggal" value={from} onChange={(e) => setFrom(e.target.value)} /><Input className="w-44" placeholder="Filter pengguna" value={user} onChange={(e) => setUser(e.target.value)} /></>} />
    </>
  )
}
