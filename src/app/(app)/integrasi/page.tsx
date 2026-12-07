"use client"
import { useState } from "react"
import { Play, RefreshCw } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { DataTable, type Col } from "@/components/wms/data-table"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { fmtDT } from "@/lib/clock"
import { useAccess } from "@/lib/role"
import { useWms } from "@/lib/store"
import type { Msg } from "@/lib/types"

export default function IntegrasiPage() {
  const msgs = useWms((s) => s.msgs); const erp = useWms((s) => s.cfOnline); const a = useWms.getState
  const acc = useAccess("Log integrasi dan kirim ulang"); const [sel, setSel] = useState<Msg | null>(null)
  const failed = msgs.filter((r) => r.status === "Gagal").length; const queued = msgs.filter((r) => r.status === "Mencoba ulang").length
  const cols: Col<Msg>[] = [
    { id: "id", header: "ID", sort: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { id: "ar", header: "Arah", sort: (r) => r.arah, cell: (r) => <Badge variant="outline">{r.arah}</Badge>, csv: (r) => r.arah },
    { id: "ep", header: "Endpoint / event", sort: (r) => r.endpoint, cell: (r) => <span className="font-mono text-xs">{r.endpoint}</span> },
    { id: "rf", header: "Rujukan", sort: (r) => r.ref, cell: (r) => <span className="text-xs">{r.ref}</span> },
    { id: "w", header: "Waktu", sort: (r) => r.waktu, cell: (r) => <span className="text-xs">{fmtDT(r.waktu)}</span>, csv: (r) => r.waktu },
    { id: "p", header: "Percobaan", sort: (r) => r.percobaan, cell: (r) => r.percobaan },
    { id: "s", header: "Status", sort: (r) => r.status, cell: (r) => <StatusBadge status={r.status} />, csv: (r) => r.status },
    { id: "m", header: "Pesan", cell: (r) => <span className="text-xs text-muted-foreground">{r.pesan}</span>, csv: (r) => r.pesan },
    { id: "ac", header: "", cell: (r) => r.arah === "Keluar" && r.status !== "Berhasil" && <Button size="sm" variant="outline" disabled={!acc.canDo} onClick={(e) => { e.stopPropagation(); a().resend(r.id) }}><RefreshCw />Kirim ulang</Button> },
  ]
  return (
    <>
      <PageHeader title="Integrasi CargoFlash" desc={`Pesan CargoFlash ↔ WMS. ${queued} antre, ${failed} gagal. Retry otomatis: 1m, 5m, 15m, 1j, 6j; setelah 5 kali → Gagal dan notifikasi N-12. Pesan bersifat idempoten (BR-22).`} ref_="W-11, FR-SYS-05, bagian 16">
        <label className="flex items-center gap-2 text-sm"><Switch checked={erp} onCheckedChange={(v) => a().setCf(!!v)} disabled={!acc.canDo} />CargoFlash {erp ? "online" : "offline"} (simulasi)</label>
        <Button variant="outline" disabled={!acc.canDo} onClick={() => a().tickIntegration()}><Play />Proses antrean</Button>
        <Button variant="outline" disabled={!acc.canDo} onClick={() => a().receiveFromCargoFlash(true)}>Tarik AWB baru (simulasi)</Button>
        <Button variant="outline" disabled={!acc.canDo} onClick={() => a().receiveFromCargoFlash(false)}>Simulasi AWB tidak ditemukan</Button>
      </PageHeader>
      <DataTable rows={msgs} cols={cols} search={(r) => `${r.id} ${r.endpoint} ${r.ref} ${r.pesan}`} exportName="log-integrasi" onRow={setSel} />
      <Dialog open={!!sel} onOpenChange={(o) => !o && setSel(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader><DialogTitle>{sel?.id} · {sel?.endpoint}</DialogTitle></DialogHeader>
          {sel && <div className="space-y-2 text-sm"><div>Idempotency-Key: <span className="font-mono text-xs">{sel.key}</span></div><div className="text-muted-foreground">{sel.pesan}</div><pre className="max-h-72 overflow-auto rounded-md bg-muted p-3 text-xs">{sel.payload}</pre></div>}
        </DialogContent>
      </Dialog>
    </>
  )
}
