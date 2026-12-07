"use client"
/* eslint-disable @next/next/no-img-element -- foto bukti memakai object URL lokal */
import { useEffect, useState } from "react"
import { Camera, FileText, Plus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { DataTable, type Col } from "@/components/wms/data-table"
import { Field, FormDialog, Pick } from "@/components/wms/form"
import { PageHeader } from "@/components/wms/page-header"
import { PrintDialog } from "@/components/wms/print-dialog"
import { StatusBadge } from "@/components/wms/status-badge"
import type { CargoException, ExceptionKind } from "@/lib/cargo-types"
import { fmtDT } from "@/lib/clock"
import { useNow } from "@/hooks/use-now"
import { useAccess } from "@/lib/role"
import { useWms } from "@/lib/store"

const KINDS: ExceptionKind[] = ["Rusak", "Kurang", "Basah", "Segel rusak", "Lainnya"]

function NewForm({ onClose }: { onClose: () => void }) {
  const awbs = useWms((s) => s.awbs)
  const [f, setF] = useState({ awb: "", piece: "", jenis: "Rusak" as ExceptionKind, sebab: "", sla: "4" }); const [foto, setFoto] = useState<string[]>([]); const [hold, setHold] = useState(true)
  const pieces = awbs.find((a) => a.no === f.awb)?.pieces ?? []
  return (
    <FormDialog title="Catat kejadian" desc="Foto bukti wajib. Kejadian yang menahan kargo memblokir serah terima sampai ditutup." submitLabel="Catat" onClose={onClose}
      onSubmit={() => { if (useWms.getState().openException({ awb: f.awb, piece: f.piece || undefined, jenis: f.jenis, sebab: f.sebab, foto, slaJam: Number(f.sla) || 4, hold })) onClose() }}>
      <Field label="AWB"><Pick value={f.awb} onChange={(v) => setF({ ...f, awb: v, piece: "" })} options={awbs.map((a) => ({ value: a.no, label: `${a.no} · ${a.flight}` }))} placeholder="Pilih AWB" /></Field>
      <Field label="Koli (opsional)"><Pick value={f.piece} onChange={(v) => setF({ ...f, piece: v })} options={[{ value: "", label: "Seluruh AWB" }, ...pieces.map((p) => ({ value: p.id, label: p.id }))]} /></Field>
      <Field label="Jenis"><Pick value={f.jenis} onChange={(v) => setF({ ...f, jenis: v as ExceptionKind })} options={KINDS.map((k) => ({ value: k, label: k }))} /></Field>
      <Field label="Penyebab / uraian"><Input value={f.sebab} onChange={(e) => setF({ ...f, sebab: e.target.value })} /></Field>
      <Field label="Foto bukti"><span className="flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-muted-foreground focus-within:ring-2 focus-within:ring-ring"><Camera className="size-4" />{foto.length ? `${foto.length} foto` : "Ambil / pilih foto"}<input type="file" accept="image/*" capture="environment" multiple className="sr-only" onChange={(e) => setFoto([...e.target.files ?? []].map((x) => URL.createObjectURL(x)))} /></span></Field>
      <Field label="Batas waktu penyelesaian (SLA, jam)"><Input type="number" min={1} value={f.sla} onChange={(e) => setF({ ...f, sla: e.target.value })} /></Field>
      <label className="flex items-center gap-2 text-sm"><Checkbox checked={hold} onCheckedChange={(v) => setHold(!!v)} />Tahan kargo (blok serah terima)</label>
    </FormDialog>
  )
}

function Dossier({ e }: { e: CargoException }) {
  const awb = useWms((s) => s.awbs.find((a) => a.no === e.awb)); const audit = useWms((s) => s.audit).filter((a) => a.entitas === `AWB ${e.awb}`).reverse()
  return (
    <div className="space-y-3">
      <h3 className="text-base font-semibold">Berkas klaim {e.id}</h3>
      <div>AWB <b>{e.awb}</b>{e.piece && <> · koli <b>{e.piece}</b></>} · {awb?.flight} {awb?.asal}→{awb?.tujuan} · {awb?.pieces.length}/{awb?.koliTotal} koli · {awb?.beratDeklarasi} kg</div>
      <div>Jenis: <b>{e.jenis}</b> · dibuka {fmtDT(e.dibuka)} oleh {e.oleh} · status {e.status}</div>
      <div>Uraian: {e.sebab}</div>{e.tindakan && <div>Tindakan: {e.tindakan}</div>}
      <div className="flex flex-wrap gap-2">{e.foto.map((u) => <img key={u} src={u} alt="Foto bukti" className="h-28 rounded border object-cover" />)}{!e.foto.length && <span className="text-muted-foreground">Tidak ada foto terlampir (data contoh).</span>}</div>
      <div><div className="mb-1 font-medium">Riwayat</div>{audit.map((a, i) => <div key={i} className="text-xs">{fmtDT(a.waktu)} · {a.user} · {a.aksi}: {a.sesudah}</div>)}</div>
    </div>
  )
}

export default function KejadianPage() {
  const exc = useWms((s) => s.exceptions); const a = useWms.getState; const acc = useAccess("Catat dan tutup kejadian kargo"); const now = useNow()
  const [form, setForm] = useState(false); const [doc, setDoc] = useState<CargoException | null>(null); const [close, setClose] = useState<CargoException | null>(null); const [act, setAct] = useState("")
  useEffect(() => { a().escalateOverdue() }, [a])
  const cols: Col<CargoException>[] = [
    { id: "id", header: "ID", sort: (r) => r.id, cell: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { id: "awb", header: "AWB", sort: (r) => r.awb, cell: (r) => <span className="font-mono text-xs">{r.awb}</span> },
    { id: "j", header: "Jenis", sort: (r) => r.jenis, cell: (r) => r.jenis },
    { id: "u", header: "Uraian", cell: (r) => <span className="text-xs">{r.sebab}</span> },
    { id: "h", header: "Tahan", cell: (r) => (r.hold && r.status !== "Selesai" ? "Ya" : "-") },
    { id: "sla", header: "SLA", cell: (r) => { if (r.status === "Selesai") return "-"; const left = r.slaJam - (now ? (now - Date.parse(r.dibuka)) / 3600000 : 0); return <span className={left < 0 ? "font-semibold text-red-700" : ""}>{left < 0 ? `Lewat ${Math.abs(left).toFixed(1)} jam` : `${left.toFixed(1)} jam lagi`}</span> }, csv: (r) => r.slaJam },
    { id: "s", header: "Status", sort: (r) => r.status, cell: (r) => <StatusBadge status={r.status} />, csv: (r) => r.status },
    { id: "ac", header: "", cell: (r) => <span className="flex gap-1">{r.status !== "Selesai" && <Button size="sm" disabled={!acc.canDo} onClick={() => { setClose(r); setAct("") }}>Tutup</Button>}<Button size="sm" variant="ghost" aria-label="Berkas klaim" onClick={() => setDoc(r)}><FileText /></Button></span> },
  ]
  return (
    <>
      <PageHeader title="Kejadian dan kerusakan" desc="Catat kerusakan, kekurangan, kemasan basah, atau segel rusak lengkap dengan foto. Kejadian yang melewati SLA dieskalasi otomatis dan berkas klaim tersusun dari catatan lapangan." ref_="Usulan fitur 5">
        <Button disabled={!acc.canDo} onClick={() => setForm(true)}><Plus />Catat kejadian</Button>
      </PageHeader>
      <DataTable rows={exc} cols={cols} search={(r) => `${r.id} ${r.awb} ${r.jenis} ${r.sebab}`} exportName="kejadian-kargo" />
      {form && <NewForm onClose={() => setForm(false)} />}
      {doc && <PrintDialog title="Berkas klaim" docNo={doc.id} onClose={() => setDoc(null)} wide><Dossier e={doc} /></PrintDialog>}
      {close && <FormDialog title={`Tutup ${close.id}`} submitLabel="Tutup kejadian" onClose={() => setClose(null)} onSubmit={() => { if (a().closeException(close.id, act)) setClose(null) }}><Field label="Tindakan penyelesaian"><Input value={act} onChange={(e) => setAct(e.target.value)} /></Field></FormDialog>}
    </>
  )
}
