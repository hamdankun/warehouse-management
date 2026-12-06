"use client"
import { useState } from "react"
import { Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DataTable, type Col } from "@/components/wms/data-table"
import { AdjustForm } from "@/components/wms/forms"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { fmtDT } from "@/lib/clock"
import { useAccess, useRole } from "@/lib/role"
import { useWms } from "@/lib/store"
import type { Adjustment } from "@/lib/types"

export default function PenyesuaianPage() {
  const adjs = useWms((s) => s.adjustments); const st = useWms((s) => s.settings); const a = useWms.getState; const { user } = useRole()
  const [form, setForm] = useState(false); const acc = useAccess("Penyesuaian stok")
  const mgr = useAccess("Penyesuaian stok").code.startsWith("S (semua)")
  const can = (r: Adjustment) => acc.canApprove && (r.level === "Supervisor" || mgr) && r.pengaju !== user
  const cols: Col<Adjustment>[] = [
    { id: "id", header: "Nomor", sort: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { id: "w", header: "Waktu", sort: (r) => r.waktu, cell: (r) => fmtDT(r.waktu), csv: (r) => r.waktu },
    { id: "sku", header: "SKU / lokasi / lot", sort: (r) => r.sku, cell: (r) => <><div className="font-mono text-xs">{r.sku}</div><div className="text-xs text-muted-foreground">{r.lokasi} · {r.lot}</div></>, csv: (r) => `${r.sku} ${r.lokasi} ${r.lot}` },
    { id: "sb", header: "Sistem → Hasil", cell: (r) => `${r.sebelum} → ${r.sesudah}`, csv: (r) => `${r.sebelum}->${r.sesudah}` },
    { id: "d", header: "Selisih", sort: (r) => r.selisih, className: "tabular-nums", cell: (r) => <b className={r.selisih < 0 ? "text-red-600" : "text-emerald-700"}>{r.selisih > 0 ? "+" : ""}{r.selisih}</b>, csv: (r) => r.selisih },
    { id: "al", header: "Alasan", cell: (r) => <>{r.alasan}{r.ref && <div className="text-[11px] text-muted-foreground">Ref {r.ref}</div>}</>, csv: (r) => r.alasan },
    { id: "p", header: "Pengaju", sort: (r) => r.pengaju, cell: (r) => r.pengaju },
    { id: "lv", header: "Perlu", sort: (r) => r.level, cell: (r) => r.level },
    { id: "s", header: "Status", sort: (r) => r.status, cell: (r) => <StatusBadge status={r.status} />, csv: (r) => r.status },
    { id: "ac", header: "", cell: (r) => r.status === "Menunggu persetujuan" ? <span className="flex gap-1"><Button size="sm" disabled={!can(r)} title={r.pengaju === user ? "Pemisahan tugas: pengaju tidak boleh menyetujui" : undefined} onClick={() => a().decideAdjustment(r.id, true)}>Setujui</Button><Button size="sm" variant="outline" disabled={!acc.canApprove} onClick={() => a().decideAdjustment(r.id, false)}>Tolak</Button></span> : null },
  ]
  return (
    <>
      <PageHeader title="Penyesuaian stok & persetujuan" desc={`Selisih ≤ ${st.ambangUnit} unit atau ≤ ${st.ambangPct}% disetujui Supervisor; di atasnya Manajer. Pengaju tidak boleh menyetujui sendiri (BR-11/12). Stok baru berubah setelah disetujui.`} ref_="W-07, FR-INV-05…07">
        <Button disabled={!acc.canDo && !acc.canRequest} onClick={() => setForm(true)}><Plus />Ajukan penyesuaian</Button>
      </PageHeader>
      <DataTable rows={adjs} cols={cols} search={(r) => `${r.id} ${r.sku} ${r.alasan} ${r.pengaju}`} exportName="penyesuaian" />
      {form && <AdjustForm onClose={() => setForm(false)} />}
    </>
  )
}
