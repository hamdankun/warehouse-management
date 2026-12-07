"use client"
import { useState } from "react"
import { ShieldAlert } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { DataTable, type Col } from "@/components/wms/data-table"
import { Field, FormDialog } from "@/components/wms/form"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { releaseBlockers, storageCharge } from "@/lib/cargo"
import { RELEASE_DOCS, type Awb } from "@/lib/cargo-types"
import { fmtDT } from "@/lib/clock"
import { useNow } from "@/hooks/use-now"
import { useAccess } from "@/lib/role"
import { useWms } from "@/lib/store"

function ReleaseForm({ awb, onClose }: { awb: Awb; onClose: () => void }) {
  const exc = useWms((s) => s.exceptions); const st = useWms((s) => s.settings); const now = useNow()
  const [penerima, setPenerima] = useState(""); const [idDok, setIdDok] = useState(""); const [docs, setDocs] = useState<string[]>([]); const [ttd, setTtd] = useState(false)
  const hold = exc.filter((e) => e.awb === awb.no && e.hold && e.status !== "Selesai").length
  const why = releaseBlockers({ piecesAccepted: awb.pieces.length, piecesTotal: awb.koliTotal, holdExceptions: hold, docsHave: docs, docsNeed: RELEASE_DOCS })
  const hours = now ? Math.max(0, (now - Date.parse(awb.diterimaPada ?? "")) / 3600000) : 0
  const charge = storageCharge(hours, st.freeJam, st.tarifSimpanKgHari, awb.pieces.reduce((n, p) => n + p.kg, 0))
  return (
    <FormDialog title={`Serah terima ${awb.no}`} desc={`${awb.konsignee} · ${awb.pieces.length}/${awb.koliTotal} koli`} submitLabel="Rilis kargo" onClose={onClose} onSubmit={() => { if (useWms.getState().releaseAwb(awb.no, { penerima, idDok, dokumen: docs, ttd })) onClose() }}>
      <Field label="Nama penerima / agen"><Input value={penerima} onChange={(e) => setPenerima(e.target.value)} /></Field>
      <Field label="Nomor identitas (KTP/SIM/ID agen)"><Input value={idDok} onChange={(e) => setIdDok(e.target.value)} /></Field>
      <div className="space-y-1.5 text-sm"><div className="font-medium">Dokumen yang ditunjukkan</div>
        {RELEASE_DOCS.map((d) => <label key={d} className="flex items-center gap-2"><Checkbox checked={docs.includes(d)} onCheckedChange={() => setDocs(docs.includes(d) ? docs.filter((x) => x !== d) : [...docs, d])} />{d}</label>)}
        <label className="flex items-center gap-2 pt-1"><Checkbox checked={ttd} onCheckedChange={(v) => setTtd(!!v)} />Penerima sudah menandatangani (stand-in tanda tangan)</label>
      </div>
      <div className="rounded-md bg-muted p-2 text-sm">Biaya simpan berjalan: <b>Rp {charge.toLocaleString("id-ID")}</b> <span className="text-xs text-muted-foreground">({hours.toFixed(1)} jam, gratis {st.freeJam} jam)</span></div>
      {why.length > 0 && <div className="rounded-md border border-red-200 bg-red-50 p-2 text-sm text-red-800"><div className="mb-1 flex items-center gap-1 font-medium"><ShieldAlert className="size-4" />Serah terima tertahan</div><ul className="list-disc pl-5">{why.map((w) => <li key={w}>{w}</li>)}</ul></div>}
    </FormDialog>
  )
}

export default function PengeluaranPage() {
  const awbs = useWms((s) => s.awbs).filter((a) => a.status === "Tiba" || a.status === "Dirilis"); const [sel, setSel] = useState<Awb | null>(null); const acc = useAccess("Serah terima dan pengeluaran kargo")
  const cols: Col<Awb>[] = [
    { id: "no", header: "AWB", sort: (r) => r.no, cell: (r) => <span className="font-mono text-xs">{r.no}</span> },
    { id: "f", header: "Penerbangan", sort: (r) => r.flight, cell: (r) => `${r.flight} ${r.asal}→${r.tujuan}` },
    { id: "k", header: "Penerima", sort: (r) => r.konsignee, cell: (r) => r.konsignee },
    { id: "kl", header: "Koli", cell: (r) => `${r.pieces.length}/${r.koliTotal}` },
    { id: "s", header: "Status", sort: (r) => r.status, cell: (r) => <StatusBadge status={r.status} />, csv: (r) => r.status },
    { id: "r", header: "Dirilis", cell: (r) => (r.rilis ? `${r.rilis.penerima} · ${fmtDT(r.rilis.waktu)} · Rp ${r.rilis.biayaSimpan.toLocaleString("id-ID")}` : "-"), csv: (r) => r.rilis?.penerima ?? "" },
  ]
  return (
    <>
      <PageHeader title="Pengeluaran dan serah terima" desc="Kargo hanya dilepas setelah koli lengkap, tidak ada kejadian yang menahan, dokumen wajib ditunjukkan, dan penerima menandatangani. Biaya simpan dihitung saat rilis." ref_="Usulan fitur 4" />
      <DataTable rows={awbs} cols={cols} search={(r) => `${r.no} ${r.konsignee} ${r.flight}`} exportName="pengeluaran-kargo" onRow={(r) => acc.canDo && r.status === "Tiba" && setSel(r)} />
      {sel && <ReleaseForm awb={sel} onClose={() => setSel(null)} />}
    </>
  )
}
