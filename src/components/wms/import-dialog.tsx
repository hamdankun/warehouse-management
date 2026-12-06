"use client"
import { useState } from "react"
import { Download, FileUp } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { downloadCsv } from "@/lib/form-utils"
import { useWms } from "@/lib/store"
import type { Item } from "@/lib/types"

const HEADER = ["sku", "nama", "kategori", "uom", "barcode"]
const UOMS = ["PCS", "BOX", "BOTOL", "ROLL", "SET"]
const SAMPLE = `${HEADER.join(",")}
TLK-NEW-011,Kabel Fiber Drop 2 Core,Kabel,ROLL,8991234500110
TLK-NEW-012,Konektor SC/APC,Kabel,PCS,8991234500127
TLK-RTR-001,Router duplikat,Perangkat Jaringan,PCS,8991234500134
TLK-NEW-014,,Kabel,PCS,8991234500141
TLK-NEW-015,Splitter 1:8,Perangkat Jaringan,LUSIN,8991234500158
TLK-NEW-016,Splitter 1:16,Perangkat Jaringan,PCS,8991234500011`

type Result = { valid: Item[]; errors: { baris: number; alasan: string }[]; total: number }

// ponytail: CSV sederhana (tanpa tanda kutip/koma di dalam sel); pakai parser CSV/xlsx saat backend ada
function validate(items: Item[], text: string): Result | string {
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  const head = lines[0]?.split(",").map((h) => h.trim().toLowerCase())
  if (!head || HEADER.some((h) => !head.includes(h))) return `Kolom wajib: ${HEADER.join(", ")}. Unduh template.`
  const seenSku = new Set(items.map((i) => i.sku)), seenBar = new Set(items.flatMap((i) => i.uoms.map((u) => u.barcode)))
  const valid: Item[] = [], errors: Result["errors"] = []
  lines.slice(1).forEach((ln, i) => {
    const c = ln.split(",").map((x) => x.trim())
    const g = (k: string) => c[head.indexOf(k)] ?? ""
    const sku = g("sku").toUpperCase(), why: string[] = []
    if (!sku) why.push("SKU kosong")
    else if (seenSku.has(sku)) why.push(`SKU ${sku} sudah ada`)
    if (!g("nama")) why.push("nama kosong")
    if (!g("kategori")) why.push("kategori kosong")
    if (!UOMS.includes(g("uom").toUpperCase())) why.push(`UOM '${g("uom")}' tidak dikenal`)
    if (g("barcode") && seenBar.has(g("barcode"))) why.push("barcode sudah dipakai SKU lain")
    if (why.length) return errors.push({ baris: i + 2, alasan: why.join("; ") })
    seenSku.add(sku); if (g("barcode")) seenBar.add(g("barcode"))
    valid.push({ sku, nama: g("nama"), kategori: g("kategori"), merek: "-", uom: g("uom").toUpperCase(), uoms: [{ uom: g("uom").toUpperCase(), faktor: 1, barcode: g("barcode") }], lot: false, exp: false, serial: false, minUmurPct: 0, aturan: "FIFO", min: 0, max: 0, toleransi: 0, abc: "B", zonaIzin: ["Zona A (Pick)", "Zona B (Cadangan)"], bahaya: false, berat: 1, panjang: 0, lebar: 0, tinggi: 0, aktif: true })
  })
  return { valid, errors, total: lines.length - 1 }
}

export function ImportDialog({ onClose }: { onClose: () => void }) {
  const items = useWms((s) => s.items)
  const [res, setRes] = useState<Result | null>(null)
  const [fileErr, setFileErr] = useState("")
  const run = (text: string) => { const r = validate(items, text); if (typeof r === "string") { setFileErr(r); setRes(null) } else { setFileErr(""); setRes(r) } }
  async function onFile(f?: File) {
    if (!f) return
    if (!f.name.toLowerCase().endsWith(".csv")) { setFileErr("Prototype ini membaca file .csv (Excel: simpan sebagai CSV)."); setRes(null); return }
    run(await f.text())
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>Impor barang dari CSV</DialogTitle><DialogDescription>Validasi per baris dengan laporan error. Anda memilih: batal semua atau terima baris yang valid (FR-MD-08).</DialogDescription></DialogHeader>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => downloadCsv("template-barang.csv", [HEADER, ["TLK-XXX-000", "Nama barang", "Kategori", "PCS", "8991234500000"]])}><Download />Unduh template</Button>
          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border bg-background px-2.5 text-sm hover:bg-muted"><FileUp className="size-4" />Pilih file .csv<input type="file" accept=".csv" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} /></label>
          <Button variant="ghost" onClick={() => run(SAMPLE)}>Pakai contoh data</Button>
        </div>
        {fileErr && <p className="text-sm text-destructive">{fileErr}</p>}
        {res && (
          <div className="space-y-3">
            <p className="text-sm"><b>{res.total}</b> baris dibaca · <b className="text-emerald-700">{res.valid.length} valid</b> · <b className="text-red-600">{res.errors.length} error</b></p>
            {res.errors.length > 0 && (
              <Table>
                <TableHeader><TableRow><TableHead className="w-20">Baris</TableHead><TableHead>Alasan</TableHead></TableRow></TableHeader>
                <TableBody>{res.errors.map((e) => <TableRow key={e.baris}><TableCell>{e.baris}</TableCell><TableCell className="text-sm">{e.alasan}</TableCell></TableRow>)}</TableBody>
              </Table>
            )}
          </div>
        )}
        <DialogFooter>
          <Button variant="outline" onClick={() => { toast.info("Impor dibatalkan — tidak ada data berubah"); onClose() }}>Batalkan semua</Button>
          <Button disabled={!res?.valid.length} onClick={() => { useWms.getState().addItems(res!.valid); toast.success(`${res!.valid.length} barang diimpor`, { description: `${res!.errors.length} baris dilewati.` }); onClose() }}>Terima {res?.valid.length ?? 0} baris valid</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
