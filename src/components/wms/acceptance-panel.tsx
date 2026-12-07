"use client"
import { useState } from "react"
import { Camera, PackageCheck, ScanLine, XCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Field, Pick } from "@/components/wms/form"
import { commodityDocs, weightDelta } from "@/lib/cargo"
import { COMMODITY_LABEL, ZONES, defaultZone } from "@/lib/cargo-types"
import { useAccess } from "@/lib/role"
import { useWms } from "@/lib/store"

const num = (v: string) => (v.trim() === "" ? 0 : Number(v))

export function AcceptancePanel({ no }: { no: string }) {
  const a = useWms((s) => s.awbs.find((x) => x.no === no))!; const div = useWms((s) => s.settings.divisorVol); const st = useWms.getState
  const acc = useAccess("Penerimaan kargo per koli")
  const next = `${a.no}-P${String(a.pieces.length + 1).padStart(2, "0")}`
  const [id, setId] = useState(next); const [f, setF] = useState({ kg: "", p: "", l: "", t: "" }); const [zona, setZona] = useState(defaultZone(a.komoditas)); const [foto, setFoto] = useState<string[]>([]); const [why, setWhy] = useState("")
  const docs = commodityDocs(a.komoditas); const w = weightDelta(a.beratDeklarasi, a.pieces, div)
  const closed = ["Diterima", "Ditolak", "Dirilis"].includes(a.status)
  const scan = () => {
    if (st().scanPiece(a.no, id.trim(), { kg: num(f.kg), p: num(f.p), l: num(f.l), t: num(f.t), foto, zona })) { setId(`${a.no}-P${String(a.pieces.length + 2).padStart(2, "0")}`); setF({ kg: "", p: "", l: "", t: "" }); setFoto([]) }
  }
  return (
    <div className="space-y-4 text-sm">
      <div className="grid grid-cols-2 gap-x-6 gap-y-1">
        <div>Penerbangan: <b>{a.flight}</b> ({a.asal}→{a.tujuan})</div><div>Komoditas: <b>{COMMODITY_LABEL[a.komoditas]}</b></div>
        <div>Agen: {a.agen}</div><div>Penerima: {a.konsignee}</div>
        <div>Koli: <b>{a.pieces.length}/{a.koliTotal}</b></div><div>Berat deklarasi: {a.beratDeklarasi} kg</div>
      </div>
      {a.tolak && <div className="rounded-md border border-red-200 bg-red-50 p-2 text-red-800">Ditolak dan dikembalikan: {a.tolak.alasan}</div>}
      {docs.length > 0 && (
        <div className="space-y-1.5">
          <div className="font-medium">Checklist dokumen wajib ({COMMODITY_LABEL[a.komoditas]})</div>
          {docs.map((d) => <label key={d} className="flex items-center gap-2"><Checkbox checked={a.dokumen.includes(d)} disabled={closed || !acc.canDo} onCheckedChange={() => st().toggleChecklist(a.no, d)} />{d}</label>)}
        </div>
      )}
      {!closed && (
        <div className="space-y-2 rounded-lg border p-3">
          <div className="flex items-center gap-2 font-medium"><ScanLine className="size-4" />Pindai koli</div>
          <Field label="Nomor koli (barcode)"><Input value={id} onChange={(e) => setId(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (acc.canDo) scan() } }} className="font-mono" autoFocus /></Field>
          <div className="grid grid-cols-4 gap-2">
            {(["kg", "p", "l", "t"] as const).map((k) => <Field key={k} label={k === "kg" ? "Berat (kg)" : k === "p" ? "P (cm)" : k === "l" ? "L (cm)" : "T (cm)"}><Input type="number" min={0} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} /></Field>)}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Zona penyimpanan"><Pick value={zona} onChange={setZona} options={ZONES.map((z) => ({ value: z, label: z }))} /></Field>
            <Field label="Foto kondisi (opsional)"><span className="flex h-9 cursor-pointer items-center gap-2 rounded-md border px-3 text-muted-foreground focus-within:ring-2 focus-within:ring-ring"><Camera className="size-4" />{foto.length ? `${foto.length} foto` : "Ambil foto"}<input type="file" accept="image/*" capture="environment" multiple className="sr-only" onChange={(e) => setFoto([...e.target.files ?? []].map((x) => URL.createObjectURL(x)))} /></span></Field>
          </div>
          <Button type="button" disabled={!acc.canDo} onClick={scan}>Pindai koli</Button>
        </div>
      )}
      {a.pieces.length > 0 && (
        <div className="space-y-1">
          <div className="font-medium">Koli diterima</div>
          <div className="max-h-40 overflow-auto rounded-md border">
            {a.pieces.map((p) => <div key={p.id} className="flex justify-between gap-2 border-b px-2 py-1 last:border-0"><span className="font-mono text-xs">{p.id}</span><span className="text-xs text-muted-foreground">{p.kg} kg · {p.p}×{p.l}×{p.t} cm · {p.zona}{p.foto.length ? ` · ${p.foto.length} foto` : ""}</span></div>)}
          </div>
        </div>
      )}
      <div className="rounded-lg border p-3">
        <div className="mb-1 font-medium">Berat (deklarasi vs aktual)</div>
        <div className="grid grid-cols-4 gap-2 text-xs"><div>Deklarasi<br /><b className="text-sm">{a.beratDeklarasi} kg</b></div><div>Aktual<br /><b className="text-sm">{w.actualKg} kg</b></div><div>Volumetrik<br /><b className="text-sm">{w.volKg.toFixed(1)} kg</b></div><div>Tertagih<br /><b className="text-sm">{w.chargeableKg} kg</b></div></div>
        {w.missingDims && <Badge variant="outline" className="mt-2 border-amber-300 bg-amber-50 text-amber-900">Dimensi belum diisi</Badge>}
        {w.deltaKg > 0 && <div className="mt-2 text-xs text-red-700">Selisih +{w.deltaKg} kg dari deklarasi — lihat menu Selisih berat.</div>}
      </div>
      {!closed && (
        <div className="flex flex-wrap items-end gap-2">
          <Button disabled={!acc.canDo} onClick={() => st().finishAcceptance(a.no)}><PackageCheck />Selesaikan penerimaan</Button>
          <Input className="w-56" aria-label="Alasan tolak dan kembalikan" placeholder="Alasan tolak dan kembalikan" value={why} onChange={(e) => setWhy(e.target.value)} />
          <Button variant="outline" disabled={!acc.canDo} onClick={() => st().rejectAwb(a.no, why)}><XCircle />Tolak</Button>
        </div>
      )}
    </div>
  )
}

