"use client"
import { useState } from "react"
import { AlertTriangle, ArrowRightLeft, Clock, RefreshCcw, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DataTable, type Col } from "@/components/wms/data-table"
import { Field, FormDialog, Pick } from "@/components/wms/form"
import { AdjustForm } from "@/components/wms/forms"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { fmtDT, fmtDate } from "@/lib/clock"
import { expired, serialHas, serialStr, sisaUmurPct } from "@/lib/domain"
import { useAccess } from "@/lib/role"
import { useWms } from "@/lib/store"
import type { StockRow, StockStatus } from "@/lib/types"

const STATUSES: StockStatus[] = ["Tersedia", "Dialokasikan", "Dalam proses", "Karantina", "Ditahan", "Rusak", "Kedaluwarsa"]
const ST_OPTS = [{ value: "all", label: "Semua status" }, ...STATUSES.map((s) => ({ value: s, label: s }))]

export default function StokPage() {
  const { stock, items, tx, locations, tasks } = useWms(); const a = useWms.getState
  const [st, setSt] = useState("all"); const [sku, setSku] = useState<string | null>(null); const [sq, setSq] = useState("")
  const [mv, setMv] = useState<StockRow | null>(null); const [to, setTo] = useState(""); const [qty, setQty] = useState(""); const [why, setWhy] = useState("")
  const [hs, setHs] = useState<{ r: StockRow; status: StockStatus } | null>(null); const [adj, setAdj] = useState<string | null>(null)
  const hold = useAccess("Hold dan lepas hold stok"); const adjA = useAccess("Penyesuaian stok"); const mvA = useAccess("Putaway dan pindah barang")
  const nm = (s: string) => items.find((i) => i.sku === s)?.nama ?? s
  const belowMin = items.filter((i) => i.aktif && i.min > 0 && stock.filter((r) => r.sku === i.sku && r.status === "Tersedia").reduce((s, r) => s + r.qty, 0) < i.min)
  const near = stock.filter((r) => r.exp && !expired(r) && r.exp <= "2027-02-28" && ["Tersedia", "Dialokasikan"].includes(r.status))
  const serialHit = sq.trim() ? stock.filter((r) => serialHas(r.serial, sq.trim())) : []
  const serialTx = sq.trim() ? tx.filter((t) => serialHas(t.serial, sq.trim())) : []

  const cols: Col<StockRow>[] = [
    { id: "sku", header: "SKU", sort: (r) => r.sku, cell: (r) => <button className="text-left hover:underline" onClick={(e) => { e.stopPropagation(); setSku(r.sku) }}><div className="font-mono text-xs">{r.sku}</div><div className="text-xs text-muted-foreground">{nm(r.sku)}</div></button>, csv: (r) => r.sku },
    { id: "lok", header: "Lokasi", sort: (r) => r.lokasi, cell: (r) => r.lokasi },
    { id: "lot", header: "Lot", sort: (r) => r.lot, cell: (r) => r.lot },
    { id: "exp", header: "Kedaluwarsa", sort: (r) => r.exp ?? "9999", csv: (r) => r.exp ?? "", cell: (r) => (r.exp ? <span className={expired(r) ? "text-red-600" : ""}>{fmtDate(r.exp)} <span className="text-xs text-muted-foreground">({sisaUmurPct(r)}%)</span></span> : "-") },
    { id: "ser", header: "Serial", cell: (r) => <span className="text-xs">{serialStr(r.serial) || "-"}</span>, csv: (r) => serialStr(r.serial) },
    { id: "qty", header: "Qty", sort: (r) => r.qty, className: "text-right tabular-nums", cell: (r) => r.qty },
    { id: "st", header: "Status", sort: (r) => r.status, cell: (r) => <><StatusBadge status={r.status} />{r.alasan && <div className="mt-0.5 text-[11px] text-muted-foreground">{r.alasan}</div>}</>, csv: (r) => r.status },
    { id: "ac", header: "", cell: (r) => (
      <span className="flex gap-1" onClick={(e) => e.stopPropagation()}>
        <Button size="sm" variant="outline" disabled={!mvA.canDo || r.status !== "Tersedia"} onClick={() => { setMv(r); setQty(String(r.qty)); setTo(""); setWhy("") }}><ArrowRightLeft />Pindah</Button>
        {["Tersedia", "Karantina", "Ditahan"].includes(r.status) && <Button size="sm" variant="ghost" disabled={!hold.can || hold.code === "B"} onClick={() => setHs({ r, status: r.status === "Tersedia" ? "Ditahan" : "Tersedia" })}>{r.status === "Tersedia" ? "Tahan" : "Lepas"}</Button>}
        <Button size="sm" variant="ghost" disabled={!adjA.can} onClick={() => setAdj(r.id)}>Sesuaikan</Button>
      </span>) },
  ]
  // kartu stok dengan saldo berjalan
  const card = (() => { if (!sku) return []; let bal = 0; return tx.filter((t) => t.sku === sku).sort((x, y) => x.waktu.localeCompare(y.waktu)).map((t) => { bal += t.delta; return { ...t, bal } }).reverse() })()
  const rows = stock.filter((r) => st === "all" || r.status === st)
  const total = rows.reduce((s, r) => s + r.qty, 0)
  const replen = (s: string) => tasks.some((t) => t.tipe === "Replenishment" && t.sku === s && !["Selesai", "Dibatalkan"].includes(t.status))

  return (
    <>
      <PageHeader title="Stok" desc="Saldo per SKU/lokasi/lot/status, kartu stok dengan saldo berjalan, dan telusur nomor seri." ref_="W-05, FR-INV-01…12, US-13">
        <Button variant="outline" disabled={!hold.canDo} onClick={() => a().runExpiryJob()}><Clock />Jalankan job kedaluwarsa</Button>
      </PageHeader>
      {(belowMin.length > 0 || near.length > 0) && (
        <div className="mb-4 grid gap-3 md:grid-cols-2">
          {belowMin.length > 0 && <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm"><div className="mb-1 flex items-center gap-2 font-medium"><AlertTriangle className="size-4" />Di bawah stok minimum (N-05)</div>{belowMin.map((i) => <div key={i.sku} className="flex items-center justify-between py-0.5"><span>{i.sku} · min {i.min}</span><Button size="sm" variant="outline" disabled={!mvA.canDo || replen(i.sku)} onClick={() => a().createReplenishment(i.sku)}><RefreshCcw />{replen(i.sku) ? "Replenishment ada" : "Buat replenishment"}</Button></div>)}</div>}
          {near.length > 0 && <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm"><div className="mb-1 flex items-center gap-2 font-medium"><Clock className="size-4" />Mendekati kedaluwarsa (≤ 90 hari)</div>{near.map((r) => <div key={r.id} className="py-0.5">{r.sku} · {r.lot} · {r.qty} unit · exp {fmtDate(r.exp!)}</div>)}</div>}
        </div>
      )}
      <Tabs defaultValue="saldo">
        <TabsList><TabsTrigger value="saldo">Saldo stok</TabsTrigger><TabsTrigger value="serial">Telusur serial</TabsTrigger></TabsList>
        <TabsContent value="saldo">
          <DataTable rows={rows} cols={cols} search={(r) => `${r.sku} ${nm(r.sku)} ${r.lot} ${serialStr(r.serial)} ${r.lokasi}`} exportName="stok" onRow={(r) => setSku(r.sku)} pageSize={12}
            toolbar={<><Select value={st} onValueChange={(v) => setSt(String(v))} items={ST_OPTS}><SelectTrigger className="w-44"><SelectValue /></SelectTrigger><SelectContent>{ST_OPTS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent></Select><span className="text-sm text-muted-foreground">Total {total} unit</span></>} />
        </TabsContent>
        <TabsContent value="serial" className="space-y-3">
          <div className="relative w-96"><Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input className="pl-8" placeholder="Nomor seri, mis. SN-RT-0003" value={sq} onChange={(e) => setSq(e.target.value)} /></div>
          {sq.trim() && !serialHit.length && !serialTx.length && <p className="text-sm text-muted-foreground">Nomor seri tidak ditemukan.</p>}
          {serialHit.map((r) => <div key={r.id} className="rounded-lg border p-3 text-sm">Saat ini: <b>{r.sku}</b> di <b>{r.lokasi}</b> · lot {r.lot} · <StatusBadge status={r.status} /> {r.ref && `· ${r.ref}`}</div>)}
          {serialTx.length > 0 && <Table><TableHeader><TableRow><TableHead>Waktu</TableHead><TableHead>Jenis</TableHead><TableHead>Dari → Ke</TableHead><TableHead>Dokumen</TableHead><TableHead>User</TableHead></TableRow></TableHeader><TableBody>{serialTx.map((t) => <TableRow key={t.id}><TableCell>{fmtDT(t.waktu)}</TableCell><TableCell>{t.jenis}</TableCell><TableCell>{t.dari} → {t.ke}</TableCell><TableCell>{t.dok}</TableCell><TableCell>{t.user}</TableCell></TableRow>)}</TableBody></Table>}
        </TabsContent>
      </Tabs>

      {adj !== null && <AdjustForm presetRow={adj} onClose={() => setAdj(null)} />}
      {mv && <FormDialog title={`Pindah stok ${mv.sku}`} desc={`Dari ${mv.lokasi} · lot ${mv.lot} · saldo ${mv.qty}`} submitLabel="Pindahkan" onClose={() => setMv(null)} onSubmit={() => { if (a().moveStock(mv.id, Number(qty), to, why || undefined)) setMv(null) }}>
        <div className="grid gap-4 sm:grid-cols-2"><Field label="Lokasi tujuan"><Pick value={to} onChange={setTo} placeholder="Pilih lokasi" options={locations.filter((l) => l.aktif && l.kode !== mv.lokasi).map((l) => ({ value: l.kode, label: `${l.kode} (${l.tipe})${l.terkunci ? " 🔒" : ""}` }))} /></Field><Field label="Jumlah"><Input type="number" min={1} max={mv.qty} value={qty} onChange={(e) => setQty(e.target.value)} /></Field></div>
        <Field label="Alasan (opsional)"><Input value={why} onChange={(e) => setWhy(e.target.value)} /></Field></FormDialog>}
      {hs && <FormDialog title={`${hs.status === "Ditahan" ? "Tahan" : "Lepas tahan"} stok ${hs.r.sku}`} desc="Alasan wajib dan tercatat sebagai transaksi baru." onClose={() => setHs(null)} onSubmit={() => { if (a().setStockStatus(hs.r.id, hs.status, why)) { setHs(null); setWhy("") } }}><Field label="Alasan"><Input value={why} onChange={(e) => setWhy(e.target.value)} /></Field></FormDialog>}

      <Sheet open={!!sku} onOpenChange={(o) => !o && setSku(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-3xl">
          <SheetHeader><SheetTitle>Kartu stok · {sku}</SheetTitle><SheetDescription>{sku && nm(sku)} · saldo berjalan dari seluruh transaksi (hanya-tambah, tidak dapat diubah)</SheetDescription></SheetHeader>
          <div className="px-4 pb-6"><Table><TableHeader><TableRow><TableHead>Waktu</TableHead><TableHead>Jenis</TableHead><TableHead>Dari → Ke</TableHead><TableHead>Lot</TableHead><TableHead className="text-right">Δ</TableHead><TableHead className="text-right">Saldo</TableHead><TableHead>Dokumen</TableHead><TableHead>User</TableHead></TableRow></TableHeader>
            <TableBody>{card.map((t) => <TableRow key={t.id}><TableCell className="text-xs">{fmtDT(t.waktu)}</TableCell><TableCell>{t.jenis}{t.sesudah && <div className="text-[11px] text-muted-foreground">{t.sebelum} → {t.sesudah}</div>}</TableCell><TableCell className="text-xs">{t.dari} → {t.ke}</TableCell><TableCell className="text-xs">{t.lot}</TableCell><TableCell className={`text-right tabular-nums ${t.delta < 0 ? "text-red-600" : t.delta > 0 ? "text-emerald-700" : ""}`}>{t.delta > 0 ? "+" : ""}{t.delta}</TableCell><TableCell className="text-right tabular-nums">{t.bal}</TableCell><TableCell className="text-xs">{t.dok}{t.alasan && <div className="text-muted-foreground">{t.alasan}</div>}</TableCell><TableCell className="text-xs">{t.user}</TableCell></TableRow>)}
              {!card.length && <TableRow><TableCell colSpan={8} className="py-6 text-center text-muted-foreground">Belum ada transaksi.</TableCell></TableRow>}</TableBody></Table></div>
        </SheetContent>
      </Sheet>
    </>
  )
}
