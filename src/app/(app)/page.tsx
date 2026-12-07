"use client"
import Link from "next/link"
import { AlertTriangle, Clock, PlaneTakeoff, Scale } from "lucide-react"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { dwell, flightBoard, inWarehouse } from "@/lib/cargo-board"
import { useNow } from "@/hooks/use-now"
import { useWms } from "@/lib/store"

function Tile({ icon: Icon, label, value, hint, tone }: { icon: typeof Clock; label: string; value: string; hint?: string; tone?: string }) {
  return (
    <div className="rounded-lg border p-4">
      <div className="flex items-center gap-2 text-xs text-muted-foreground"><Icon className="size-4" />{label}</div>
      <div className={`mt-1 text-2xl font-semibold ${tone ?? ""}`}>{value}</div>
      {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
    </div>
  )
}

export default function DashboardPage() {
  const awbs = useWms((s) => s.awbs); const flights = useWms((s) => s.flights); const exc = useWms((s) => s.exceptions); const st = useWms((s) => s.settings); const now = useNow()
  const board = flightBoard(flights, awbs, now, st.riskMenit)
  const risky = board.flatMap((b) => b.rows.filter((r) => r.state === "Tertinggal" || r.state === "Terlewat" || r.state === "Berisiko").map((r) => ({ ...r, f: b.flight })))
  const stay = awbs.filter(inWarehouse).map((a) => dwell(a, now, st.freeJam, st.tarifSimpanKgHari))
  const avg = stay.length ? stay.reduce((n, d) => n + d.hours, 0) / stay.length : 0
  const recovered = awbs.reduce((n, a) => n + (a.selisihTerkirim ?? 0), 0)
  const open = exc.filter((e) => e.status !== "Selesai").length
  return (
    <>
      <PageHeader title="Dashboard terminal kargo" desc="Ringkasan operasional Garuda Logistics: kesiapan menuju cut-off, lama simpan, selisih berat, dan kejadian terbuka." />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Tile icon={PlaneTakeoff} label="Penerbangan berisiko" value={String(board.filter((b) => b.atRisk > 0).length)} hint={`${risky.length} AWB belum siap menjelang cut-off atau sudah tertinggal`} tone={risky.length ? "text-red-700" : ""} />
        <Tile icon={Clock} label="Rata-rata lama simpan" value={`${avg.toFixed(1)} jam`} hint={`${stay.filter((d) => d.freeLeft < 0).length} AWB melewati masa gratis`} />
        <Tile icon={Scale} label="Berat dipulihkan" value={`${recovered} kg`} hint="selisih berat terkirim ke CargoFlash" />
        <Tile icon={AlertTriangle} label="Kejadian terbuka" value={String(open)} hint="kerusakan, kekurangan, dan lainnya" tone={open ? "text-amber-700" : ""} />
      </div>
      <h2 className="mb-2 text-lg font-semibold">AWB yang perlu perhatian</h2>
      <div className="divide-y rounded-lg border text-sm">
        {risky.length === 0 && <div className="p-4 text-muted-foreground">Tidak ada AWB berisiko saat ini.</div>}
        {risky.map(({ awb, state, f }) => (
          <Link key={awb.no} href="/cutoff" className="flex items-center justify-between gap-2 p-3 hover:bg-muted/50">
            <span><span className="font-mono text-xs">{awb.no}</span> <span className="text-xs text-muted-foreground">{f.kode} → {f.tujuan} · {awb.pieces.length}/{awb.koliTotal} koli · {awb.status}</span></span>
            <StatusBadge status={state} />
          </Link>
        ))}
      </div>
    </>
  )
}
