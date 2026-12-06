"use client"
import { useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DataTable, type Col } from "@/components/wms/data-table"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { PRD_FR } from "@/lib/prd-fr"

type R = (typeof PRD_FR)[number]
const TONE = { Prototype: "green", Sebagian: "amber", "Fase lanjut": "gray" } as const
const PRIO = { M: "Wajib", S: "Seharusnya", C: "Opsional" }

export default function CakupanPage() {
  const [st, setSt] = useState("all")
  const n = (s: string) => PRD_FR.filter((r) => r.status === s).length
  const must = PRD_FR.filter((r) => r.prio === "M"); const mustDone = must.filter((r) => r.status !== "Fase lanjut").length
  const cols: Col<R>[] = [
    { id: "id", header: "ID", sort: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { id: "t", header: "Kebutuhan", cell: (r) => r.teks, csv: (r) => r.teks },
    { id: "p", header: "Prioritas", sort: (r) => r.prio, cell: (r) => PRIO[r.prio], csv: (r) => r.prio },
    { id: "s", header: "Di prototype", sort: (r) => r.status, cell: (r) => <StatusBadge status={r.status} tone={TONE[r.status]} />, csv: (r) => r.status },
    { id: "c", header: "Catatan", cell: (r) => <span className="text-xs text-muted-foreground">{r.catatan}</span>, csv: (r) => r.catatan },
  ]
  const opts = ["all", "Prototype", "Sebagian", "Fase lanjut"].map((v) => ({ value: v, label: v === "all" ? "Semua" : v }))
  return (
    <>
      <PageHeader title="Cakupan PRD" desc={`Peta kebutuhan fungsional PRD bagian 9 terhadap prototype ini (frontend saja, data tersimpan di browser). ${n("Prototype")} berjalan penuh, ${n("Sebagian")} sebagian, ${n("Fase lanjut")} dijadwalkan di fase berikutnya. Kebutuhan Wajib: ${mustDone}/${must.length} tercakup.`} ref_="Bagian 9, 19" />
      <DataTable rows={PRD_FR.filter((r) => st === "all" || r.status === st)} cols={cols} search={(r) => `${r.id} ${r.teks}`} exportName="cakupan-prd" pageSize={15}
        toolbar={<Select value={st} onValueChange={(v) => setSt(String(v))} items={opts}><SelectTrigger className="w-40"><SelectValue /></SelectTrigger><SelectContent>{opts.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select>} />
    </>
  )
}
