"use client"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import { AlertTriangle, ArrowDownToLine, ArrowUpFromLine, Clock, PackageX } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ChartContainer as RawChart, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { Progress } from "@/components/ui/progress"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { useRole } from "@/lib/role"
import { accuracyTrend, kpis, throughput } from "@/lib/mock"
import { useWms } from "@/lib/store"
import { TODAY, fmtDate, fmtDT } from "@/lib/clock"
import { expired, used } from "@/lib/domain"
import Link from "next/link"

// Chart hanya dirender saat sudah login & tampil (container tersembunyi = lebar 0 → peringatan recharts)
function ChartContainer(props: React.ComponentProps<typeof RawChart>) {
  const { user } = useRole()
  return user ? <RawChart {...props} /> : null
}

const flow = { masuk: { label: "Masuk", color: "var(--chart-1)" }, keluar: { label: "Keluar", color: "var(--chart-2)" } } satisfies ChartConfig
const acc = { stok: { label: "Akurasi stok", color: "var(--chart-1)" }, picking: { label: "Akurasi picking", color: "var(--chart-2)" } } satisfies ChartConfig
const prod = { baris: { label: "Baris picking", color: "var(--chart-1)" } } satisfies ChartConfig

function Stat({ icon: Icon, label, value, hint, tone = "" }: { icon: typeof Clock; label: string; value: string | number; hint?: string; tone?: string }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4">
        <div className={`flex size-11 items-center justify-center rounded-lg bg-muted ${tone}`}><Icon className="size-5" /></div>
        <div>
          <div className="text-2xl font-semibold leading-none">{value}</div>
          <div className="mt-1 text-sm text-muted-foreground">{label}</div>
          {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
        </div>
      </CardContent>
    </Card>
  )
}

function Kpi({ id, label, value, target, pct }: { id: string; label: string; value: string; target: string; pct: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between text-sm"><span>{label} <span className="text-xs text-muted-foreground">{id}</span></span><span className="font-semibold">{value}</span></div>
      <Progress value={pct} />
      <div className="text-xs text-muted-foreground">Target: {target}</div>
    </div>
  )
}

export default function Dashboard() {
  const { tasks, outbound, inbound, stock, items, locations, notifs, users } = useWms(); const { role } = useRole()
  const k = kpis.hariIni
  const open = tasks.filter((t) => t.status !== "Selesai" && t.status !== "Dibatalkan")
  const FIN = ["Dikirim", "Selesai", "Dibatalkan"]
  const shippedToday = outbound.filter((o) => o.sj?.waktu?.slice(0, 10) === TODAY).length
  const late = outbound.filter((o) => o.butuh < TODAY && !FIN.includes(o.status)).length
  const backorder = outbound.filter((o) => o.status === "Backorder").length
  const inOpen = inbound.filter((d) => !["Selesai", "Ditutup", "Dibatalkan", "Draft"].includes(d.status))
  const rcvToday = inbound.filter((d) => d.receipts.some((r) => r.waktu.slice(0, 10) === TODAY && r.status === "Diposting")).length
  const belowMin = items.filter((i) => i.aktif && i.min > 0 && stock.filter((r) => r.sku === i.sku && r.status === "Tersedia").reduce((s, r) => s + r.qty, 0) < i.min)
  const near = stock.filter((r) => r.exp && !expired(r) && r.exp <= "2027-03-05" && ["Tersedia", "Dialokasikan"].includes(r.status)).length
  const cap = locations.filter((l) => l.aktif).reduce((s, l) => s + l.kapUnit, 0); const occ = locations.filter((l) => l.aktif).reduce((s, l) => s + used(stock, l.kode), 0)
  const util = cap ? Math.round((occ / cap) * 100) : 0
  const staff = users.filter((u) => u.peran === "Operator").map((u) => u.nama.split(" ")[0])
  const productivity = staff.map((n) => ({ petugas: n, baris: tasks.filter((t) => t.petugas === n && t.status === "Selesai").length })).filter((x) => x.baris > 0 || true)
  const alerts = notifs.filter((n) => n.peran.includes(role) && !n.baca).slice(0, 4)
  return (
    <>
      <PageHeader title="Dashboard" desc="Gambaran gudang dihitung langsung dari data transaksi (stok, order, tugas). Tren historis memakai data contoh." ref_="W-01, bagian 17" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={ArrowDownToLine} label="Penerimaan diposting hari ini" value={rcvToday} hint={`${inOpen.length} dokumen masuk terbuka`} />
        <Stat icon={ArrowUpFromLine} label="Order dikirim hari ini" value={shippedToday} hint={`${outbound.filter((o) => !FIN.includes(o.status)).length} order terbuka`} />
        <Stat icon={Clock} label="Order terlambat" value={late} tone="text-red-600" />
        <Stat icon={PackageX} label="Backorder" value={backorder} tone="text-amber-600" />
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={AlertTriangle} label="SKU di bawah minimum" value={belowMin.length} hint={belowMin.map((i) => i.sku).slice(0, 2).join(", ")} tone="text-amber-600" />
        <Stat icon={Clock} label="Stok mendekati kedaluwarsa" value={near} hint="≤ 90 hari" tone="text-red-600" />
        <Stat icon={PackageX} label="Tugas exception" value={tasks.filter((t) => t.status === "Exception").length} tone="text-red-600" />
        <Stat icon={ArrowDownToLine} label="Utilisasi lokasi" value={`${util}%`} hint={`${occ} / ${cap} unit`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle>Aliran barang 7 hari</CardTitle><CardDescription>Jumlah dokumen masuk vs keluar</CardDescription></CardHeader>
          <CardContent>
            <ChartContainer config={flow} className="h-64 w-full">
              <AreaChart data={throughput}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="hari" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={28} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <ChartLegend content={<ChartLegendContent />} />
                <Area dataKey="masuk" type="monotone" fill="var(--color-masuk)" fillOpacity={0.2} stroke="var(--color-masuk)" />
                <Area dataKey="keluar" type="monotone" fill="var(--color-keluar)" fillOpacity={0.2} stroke="var(--color-keluar)" />
              </AreaChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>KPI utama</CardTitle><CardDescription>Bulan berjalan</CardDescription></CardHeader>
          <CardContent className="space-y-4">
            <Kpi id="KPI-01" label="Akurasi stok" value={`${kpis.akurasiStok}%`} target="≥ 99%" pct={kpis.akurasiStok} />
            <Kpi id="KPI-03" label="Akurasi picking" value={`${kpis.akurasiPicking}%`} target="≥ 99,5%" pct={kpis.akurasiPicking} />
            <Kpi id="KPI-05" label="On-time shipment" value={`${kpis.onTime}%`} target="Ditentukan bersama klien" pct={kpis.onTime} />
            <Kpi id="KPI-09" label="Utilisasi lokasi" value={`${util}%`} target="Dipantau" pct={util} />
            <div className="flex justify-between border-t pt-3 text-sm"><span>Dock-to-stock time <span className="text-xs text-muted-foreground">KPI-02</span></span><span className="font-semibold">{kpis.dockToStock} jam</span></div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card>
          <CardHeader><CardTitle>Tren akurasi</CardTitle><CardDescription>6 bulan terakhir (%)</CardDescription></CardHeader>
          <CardContent>
            <ChartContainer config={acc} className="h-52 w-full">
              <LineChart data={accuracyTrend}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="bulan" tickLine={false} axisLine={false} />
                <YAxis domain={[96, 100]} tickLine={false} axisLine={false} width={32} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line dataKey="stok" stroke="var(--color-stok)" strokeWidth={2} dot={false} />
                <Line dataKey="picking" stroke="var(--color-picking)" strokeWidth={2} dot={false} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Tugas selesai per petugas</CardTitle><CardDescription>Dari data tugas</CardDescription></CardHeader>
          <CardContent>
            <ChartContainer config={prod} className="h-52 w-full">
              <BarChart data={productivity} layout="vertical">
                <CartesianGrid horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} />
                <YAxis dataKey="petugas" type="category" tickLine={false} axisLine={false} width={50} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="baris" fill="var(--color-baris)" radius={4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><AlertTriangle className="size-4 text-amber-600" />Peringatan</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {alerts.map((n) => (
              <div key={`${n.id}-${n.waktu}-${n.teks}`} className="text-sm"><div>{n.teks}</div><div className="text-xs text-muted-foreground">{n.id} · {fmtDT(n.waktu)}</div></div>
            ))}
            {!alerts.length && <p className="text-sm text-muted-foreground">Tidak ada peringatan baru.</p>}
          </CardContent>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Tugas terbuka</CardTitle><CardDescription>{open.length} tugas · {tasks.filter((t) => t.status === "Exception").length} exception</CardDescription></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Tugas</TableHead><TableHead>Tipe</TableHead><TableHead>Petugas</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>{open.slice(0, 6).map((t) => (
                <TableRow key={t.id}><TableCell className="font-mono text-xs">{t.id}</TableCell><TableCell>{t.tipe}</TableCell><TableCell>{t.petugas}</TableCell><TableCell><StatusBadge status={t.status} /></TableCell></TableRow>
              ))}</TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Order keluar terbaru</CardTitle><CardDescription>Terlambat ditandai merah</CardDescription></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>Order</TableHead><TableHead>Butuh</TableHead><TableHead>Prioritas</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
              <TableBody>{outbound.slice(0, 6).map((o) => (
                <TableRow key={o.id}><TableCell className="font-mono text-xs"><Link href="/outbound" className="hover:underline">{o.id}</Link></TableCell><TableCell className={o.butuh < TODAY && !FIN.includes(o.status) ? "text-red-600" : ""}>{fmtDate(o.butuh)}</TableCell><TableCell>{o.prioritas}</TableCell><TableCell><StatusBadge status={o.status} /></TableCell></TableRow>
              ))}</TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
