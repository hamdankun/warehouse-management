"use client"
import { useState } from "react"
import { Download, FileText } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Field, FormDialog } from "@/components/wms/form"
import { PageHeader } from "@/components/wms/page-header"
import { downloadCsv } from "@/lib/form-utils"
import { daysBetween, fmtDate, fmtDT, TODAY } from "@/lib/clock"
import { sisaUmurPct, serialStr, used } from "@/lib/domain"
import { reportCatalog } from "@/lib/mock"
import { useAccess } from "@/lib/role"
import { useWms } from "@/lib/store"

type Row = Record<string, string | number>
const inRange = (d: string, from: string, to: string) => (!from || d.slice(0, 10) >= from) && (!to || d.slice(0, 10) <= to)

export default function LaporanPage() {
  const S = useWms(); const prodA = useAccess("Laporan produktivitas per petugas")
  const [sel, setSel] = useState<string[] | null>(null); const [from, setFrom] = useState(""); const [to, setTo] = useState(""); const [run, setRun] = useState(false)
  const [q, setQ] = useState("")
  const open = (r: string[]) => { setSel(r); setRun(false); setFrom("2026-12-01"); setTo(TODAY); setQ("") }

  function build(id: string): Row[] | string {
    const nm = (sku: string) => S.items.find((i) => i.sku === sku)?.nama ?? sku
    switch (id) {
      case "R-01": return S.stock.map((s) => ({ SKU: s.sku, Nama: nm(s.sku), Lokasi: s.lokasi, Lot: s.lot, Serial: serialStr(s.serial), Qty: s.qty, Status: s.status }))
      case "R-02": { const t = q.trim().toUpperCase(); if (!t) return "Isi SKU pada kolom pencarian (mis. TLK-RTR-001)."; let b = 0; return S.tx.filter((x) => x.sku === t).sort((a, c) => a.waktu.localeCompare(c.waktu)).map((x) => ({ Waktu: fmtDT(x.waktu), Jenis: x.jenis, Dari: x.dari, Ke: x.ke, Lot: x.lot, Delta: x.delta, Saldo: (b += x.delta), Dokumen: x.dok, User: x.user })) }
      case "R-03": return S.tx.filter((x) => ["Terima", "Kirim"].includes(x.jenis) && inRange(x.waktu, from, to)).map((x) => ({ Waktu: fmtDT(x.waktu), Jenis: x.jenis === "Terima" ? "Masuk" : "Keluar", SKU: x.sku, Qty: Math.abs(x.delta), Dokumen: x.dok }))
      case "R-04": return S.stock.filter((s) => s.exp).map((s) => ({ SKU: s.sku, Lot: s.lot, Lokasi: s.lokasi, Qty: s.qty, Kedaluwarsa: fmtDate(s.exp!), "Sisa hari": daysBetween(TODAY, s.exp!), "Sisa umur %": sisaUmurPct(s), Status: s.status })).sort((a, b) => Number(a["Sisa hari"]) - Number(b["Sisa hari"]))
      case "R-05": return S.items.filter((i) => i.aktif).map((i) => { const q = S.stock.filter((s) => s.sku === i.sku && s.status === "Tersedia").reduce((a, s) => a + s.qty, 0); return { SKU: i.sku, Tersedia: q, Min: i.min, Max: i.max, Kondisi: i.min && q < i.min ? "Di bawah minimum" : i.max && q > i.max ? "Di atas maksimum" : "Normal" } }).filter((r) => r.Kondisi !== "Normal")
      case "R-06": return S.inbound.filter((d) => inRange(d.eta, from, to)).map((d) => ({ Nomor: d.id, Supplier: d.supplier, Tiba: fmtDate(d.eta), Diminta: d.baris.reduce((a, b) => a + b.qty, 0), Diterima: d.baris.reduce((a, b) => a + b.diterima, 0), Status: d.status }))
      case "R-07": return S.outbound.filter((o) => inRange(o.butuh, from, to)).map((o) => ({ Nomor: o.id, Pelanggan: o.pelanggan, Butuh: fmtDate(o.butuh), Prioritas: o.prioritas, Terlambat: o.butuh < TODAY && !["Dikirim", "Selesai", "Dibatalkan"].includes(o.status) ? "Ya" : "-", Status: o.status }))
      case "R-08": return S.inbound.flatMap((d) => d.receipts.flatMap((r) => r.selisih.map((x) => ({ Dokumen: d.id, GRN: r.id, SKU: x.sku, Jenis: x.jenis, Qty: x.qty, Alasan: x.alasan }))))
      case "R-09": return S.counts.map((c) => ({ No: c.id, Lingkup: c.lingkup, Petugas: c.petugas, Selisih: c.lines.reduce((a, l) => a + ((l.hitung2 ?? l.hitung ?? l.sistem) - l.sistem), 0), Status: c.status }))
      case "R-10": return S.adjustments.map((a) => ({ No: a.id, SKU: a.sku, Selisih: a.selisih, Alasan: a.alasan, Pengaju: a.pengaju, Perlu: a.level, Status: a.status }))
      case "R-11": return !prodA.can ? "Laporan ini hanya untuk Supervisor, Manajer, dan Auditor." : S.users.filter((u) => u.peran === "Operator").map((u) => { const n = u.nama.split(" ")[0]; const t = S.tasks.filter((x) => x.petugas === n && x.status === "Selesai"); const mnt = t.reduce((a, x) => a + (x.mulai && x.selesai ? Math.max(1, (Date.parse(x.selesai) - Date.parse(x.mulai)) / 60000) : 0), 0); return { Petugas: n, "Tugas selesai": t.length, "Menit kerja": Math.round(mnt), "Tugas/jam": mnt ? +(t.length / (mnt / 60)).toFixed(1) : 0 } })
      case "R-12": return S.returns.map((r) => ({ No: r.id, Pelanggan: r.pelanggan, SKU: r.sku, Qty: r.qty, Alasan: r.alasan, Keputusan: r.keputusan, Status: r.status }))
      case "R-13": { const t = q.trim(); if (!t) return "Isi nomor seri pada kolom pencarian (mis. SN-RT-0003)."; return S.tx.filter((x) => x.serial && serialStr(x.serial).includes(t)).map((x) => ({ Waktu: fmtDT(x.waktu), Jenis: x.jenis, Dari: x.dari, Ke: x.ke, Dokumen: x.dok, User: x.user })) }
      case "R-14": return S.locations.map((l) => ({ Lokasi: l.kode, Zona: l.zona, Tipe: l.tipe, Kapasitas: l.kapUnit, Terisi: used(S.stock, l.kode), "Terisi %": Math.round((used(S.stock, l.kode) / l.kapUnit) * 100), Status: l.terkunci ? "Terkunci" : l.aktif ? "Aktif" : "Nonaktif" }))
      case "R-15": return S.items.filter((i) => i.aktif && S.stock.some((s) => s.sku === i.sku)).map((i) => { const last = S.tx.filter((x) => x.sku === i.sku).map((x) => x.waktu).sort().pop() ?? "2026-01-01"; return { SKU: i.sku, "Gerakan terakhir": fmtDate(last), "Hari tanpa gerakan": daysBetween(last.slice(0, 10), TODAY) } }).filter((r) => r["Hari tanpa gerakan"] > 90)
      case "R-16": return [...S.audit.slice(0, 200).map((l) => ({ Jenis: "Audit", Waktu: fmtDT(l.waktu), Pengguna: l.user, Entitas: l.entitas, Aksi: l.aksi })), ...S.msgs.map((m) => ({ Jenis: "Integrasi", Waktu: fmtDT(m.waktu), Pengguna: m.arah, Entitas: m.endpoint, Aksi: m.status }))]
    }
    return []
  }
  const res = sel && run ? build(sel[0]) : undefined; const rows = Array.isArray(res) ? res : undefined

  return (
    <>
      <PageHeader title="Laporan" desc="16 laporan standar dihitung dari data transaksi saat ini. Pilih laporan, atur periode, lihat hasil, lalu ekspor." ref_="W-10, bagian 17" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {reportCatalog.map((r) => (
          <button key={r[0]} onClick={() => open(r)} className="text-left"><Card className="h-full transition-colors hover:border-primary"><CardHeader><CardDescription className="font-mono">{r[0]}</CardDescription><CardTitle>{r[1]}</CardTitle><CardDescription>{r[2]}</CardDescription></CardHeader></Card></button>
        ))}
      </div>
      {sel && (
        <FormDialog wide title={`${sel[0]} · ${sel[1]}`} desc={sel[2]} submitLabel="Tampilkan" onClose={() => setSel(null)} onSubmit={() => setRun(true)}>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Dari"><Input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setRun(false) }} /></Field>
            <Field label="Sampai"><Input type="date" value={to} onChange={(e) => { setTo(e.target.value); setRun(false) }} /></Field>
            {["R-02", "R-13"].includes(sel[0]) && <Field label={sel[0] === "R-02" ? "SKU" : "Nomor seri"}><Input value={q} onChange={(e) => { setQ(e.target.value); setRun(false) }} /></Field>}
          </div>
          {typeof res === "string" && <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">{res}</p>}
          {rows && !rows.length && <p className="rounded-md bg-muted p-3 text-sm text-muted-foreground">Tidak ada data untuk filter ini.</p>}
          {rows && rows.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">{rows.length} baris</p>
              <div className="max-h-64 overflow-auto rounded-md border"><Table><TableHeader><TableRow>{Object.keys(rows[0]).map((k) => <TableHead key={k}>{k}</TableHead>)}</TableRow></TableHeader><TableBody>{rows.map((r, i) => <TableRow key={i}>{Object.values(r).map((v, j) => <TableCell key={j} className="text-xs">{v}</TableCell>)}</TableRow>)}</TableBody></Table></div>
              <div className="flex gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => { downloadCsv(`${sel[0]}-${sel[1].toLowerCase().replace(/\s+/g, "-")}.csv`, [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))]); toast.success("Diekspor ke CSV") }}><Download />CSV</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => window.print()}><FileText />PDF (cetak)</Button>
              </div>
            </div>
          )}
        </FormDialog>
      )}
    </>
  )
}
