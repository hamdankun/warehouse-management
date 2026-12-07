"use client"
import { Button } from "@/components/ui/button"
import { DataTable, type Col } from "@/components/wms/data-table"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { fmtDT } from "@/lib/clock"
import { useRole } from "@/lib/role"
import { useWms } from "@/lib/store"
import type { Notif } from "@/lib/types"

export default function NotifPage() {
  const { role } = useRole(); const rows = useWms((s) => s.notifs).filter((n) => n.peran.includes(role))
  const cols: Col<Notif>[] = [
    { id: "id", header: "Kode", sort: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { id: "t", header: "Pesan", cell: (r) => <span className={r.baca ? "text-muted-foreground" : "font-medium"}>{r.teks}</span>, csv: (r) => r.teks },
    { id: "w", header: "Waktu", sort: (r) => r.waktu, cell: (r) => fmtDT(r.waktu), csv: (r) => r.waktu },
    { id: "k", header: "Kanal", cell: (r) => r.kanal },
    { id: "s", header: "", cell: (r) => (r.baca ? "" : <StatusBadge status="Baru" tone={r.tone === "red" ? "red" : "blue"} />) },
  ]
  return (
    <>
      <PageHeader title="Notifikasi" desc={`Pemberitahuan N-01…N-13 untuk peran ${role}. Kanal: aplikasi, email, dan push mobile (disimulasikan).`} ref_="FR-SYS-06, bagian 13">
        <Button variant="outline" onClick={() => useWms.getState().markNotifsRead()}>Tandai semua dibaca</Button>
      </PageHeader>
      <DataTable rows={rows} cols={cols} search={(r) => `${r.id} ${r.teks}`} exportName="notifikasi" />
    </>
  )
}
