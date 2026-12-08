"use client"
import Link from "next/link"
import { AlertTriangle, ArrowRight, Clock, PlaneTakeoff, Scale } from "lucide-react"
import { countdown, dwell, flightBoard, inWarehouse } from "@/lib/cargo-board"
import { ZONES } from "@/lib/cargo-types"
import type { CutoffState } from "@/lib/cargo"
import { useNow } from "@/hooks/use-now"
import { useWms } from "@/lib/store"
import { cn } from "@/lib/utils"

const hhmm = (iso: string) => iso.slice(11, 16)
// Warna status di panel gelap: merah = sudah gagal, oranye = hampir, kuning = netral, hijau = aman
const CHIP: Record<CutoffState | "Kosong", string> = {
  Tertinggal: "bg-red-500/90 text-white", Terlewat: "bg-red-500/90 text-white", Berisiko: "bg-[#f78536] text-[#1d2d61]",
  Aman: "bg-sky-300/25 text-sky-100", Siap: "bg-emerald-400/90 text-[#0b2e1f]", Berangkat: "bg-white/15 text-white/70", Kosong: "bg-white/10 text-white/50",
}
const RANK: CutoffState[] = ["Tertinggal", "Terlewat", "Berisiko", "Aman", "Siap", "Berangkat"]

function Stat({ icon: Icon, label, value, hint, warn }: { icon: typeof Clock; label: string; value: string; hint: string; warn?: boolean }) {
  return (
    <div className="flex items-start gap-3 bg-white px-5 py-4">
      <div className={cn("mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full", warn ? "bg-[#f78536]/15 text-[#c4561a]" : "bg-primary/10 text-primary")}><Icon className="size-4" /></div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className={cn("text-xl font-semibold leading-tight", warn && "text-[#c4561a]")}>{value}</p>
        <p className="text-xs text-muted-foreground">{hint}</p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const awbs = useWms((s) => s.awbs); const flights = useWms((s) => s.flights); const exc = useWms((s) => s.exceptions); const st = useWms((s) => s.settings); const now = useNow()
  const board = flightBoard(flights, awbs, now, st.riskMenit)
  const risky = board.flatMap((b) => b.rows.filter((r) => ["Tertinggal", "Terlewat", "Berisiko"].includes(r.state)).map((r) => ({ ...r, f: b.flight })))
  const stay = awbs.filter(inWarehouse).map((a) => dwell(a, now, st.freeJam, st.tarifSimpanKgHari))
  const avg = stay.length ? stay.reduce((n, d) => n + d.hours, 0) / stay.length : 0
  const recovered = awbs.reduce((n, a) => n + (a.selisihTerkirim ?? 0), 0)
  const openExc = exc.filter((e) => e.status !== "Selesai")
  const zones = ZONES.map((z) => ({ z, n: awbs.filter(inWarehouse).reduce((t, a) => t + a.pieces.filter((p) => p.zona === z).length, 0) }))
  const maxZone = Math.max(1, ...zones.map((x) => x.n))
  const today = now ? new Date(now).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : ""
  const clock = now ? new Date(now).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }).replace(".", ":") : ""

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-[1.75rem] font-bold leading-tight text-[#1d2d61]">Terminal Kargo Soekarno-Hatta</h1>
          <p className="mt-1 text-sm text-muted-foreground">{today || "Memuat jam"}{clock && <span className="ml-2 rounded bg-[#1d2d61] px-1.5 py-0.5 font-mono text-xs text-[#f5a813]">{clock} WIB</span>}</p>
        </div>
        <Link href="/acceptance" className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-white transition-colors hover:bg-[#004a8e]">Mulai penerimaan <ArrowRight className="size-4" /></Link>
      </div>

      <div className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={PlaneTakeoff} label="Penerbangan berisiko" value={String(board.filter((b) => b.atRisk > 0).length)} hint={`${risky.length} AWB belum siap atau tertinggal`} warn={risky.length > 0} />
        <Stat icon={Clock} label="Rata-rata lama simpan" value={`${avg.toFixed(1)} jam`} hint={`${stay.filter((d) => d.freeLeft < 0).length} AWB lewat masa gratis`} warn={stay.some((d) => d.freeLeft < 0)} />
        <Stat icon={Scale} label="Berat dipulihkan" value={`${recovered} kg`} hint="selisih berat terkirim ke CargoFlash" />
        <Stat icon={AlertTriangle} label="Kejadian terbuka" value={String(openExc.length)} hint="kerusakan, kekurangan, dan lainnya" warn={openExc.length > 0} />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <section aria-labelledby="board-h" className="overflow-hidden rounded-xl bg-[#1d2d61] text-white shadow-sm">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
            <h2 id="board-h" className="font-[family-name:var(--font-display)] text-lg font-bold">Papan keberangkatan kargo</h2>
            <Link href="/cutoff" className="text-xs text-[#f5a813] hover:underline">Lihat detail cut-off</Link>
          </div>
          <div className="hidden grid-cols-[5.5rem_1fr_4.5rem_8.5rem_7rem] gap-3 px-5 py-2 text-xs text-white/50 md:grid"><span>Penerbangan</span><span>Kesiapan kargo</span><span>Berangkat</span><span>Cut-off</span><span className="text-right">Status</span></div>
          <ul className="divide-y divide-white/10">
            {board.map(({ flight: f, rows }) => {
              const ready = rows.filter((r) => ["Siap", "Berangkat"].includes(r.state)).length
              const state: CutoffState | "Kosong" = rows.length ? (RANK.find((x) => rows.some((r) => r.state === x)) as CutoffState) : "Kosong"
              return (
                <li key={f.kode}>
                  <Link href="/cutoff" className="grid grid-cols-2 items-center gap-x-3 gap-y-2 px-5 py-3.5 transition-colors hover:bg-white/5 md:grid-cols-[5.5rem_1fr_4.5rem_8.5rem_7rem]">
                    <div><p className="font-mono text-lg font-semibold leading-none text-[#f5a813]">{f.kode}</p><p className="mt-1 text-xs text-white/60">{f.asal} → {f.tujuan}</p></div>
                    <div className="order-last col-span-2 md:order-none md:col-span-1">
                      <div className="flex gap-1" role="img" aria-label={`${ready} dari ${rows.length} AWB siap`}>
                        {rows.length ? rows.map((r) => <span key={r.awb.no} title={`${r.awb.no} · ${r.state}`} className={cn("h-2 flex-1 rounded-full", ["Siap", "Berangkat"].includes(r.state) ? "bg-emerald-400" : r.state === "Aman" ? "bg-sky-300/50" : r.state === "Berisiko" ? "bg-[#f78536]" : "bg-red-500")} />) : <span className="h-2 flex-1 rounded-full bg-white/10" />}
                      </div>
                      <p className="mt-1 text-xs text-white/60">{rows.length ? `${ready} dari ${rows.length} AWB siap` : "Belum ada AWB"}</p>
                    </div>
                    <p className="font-mono text-base">{hhmm(f.berangkat)}</p>
                    <div className="text-sm"><p className="font-mono">{hhmm(f.cutoff)}</p><p className="text-xs text-white/60">{now ? countdown(now, f).replace("Cut-off ", "").replace(" lagi", " lagi") : "—"}</p></div>
                    <div className="text-right"><span className={cn("inline-block rounded px-2 py-1 text-xs font-medium", CHIP[state])}>{state === "Kosong" ? "Tanpa kargo" : state}</span></div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>

        <div className="space-y-5">
          <section aria-labelledby="act-h" className="rounded-xl border bg-white">
            <div className="flex items-center justify-between border-b px-4 py-3"><h2 id="act-h" className="font-semibold">Perlu tindakan sekarang</h2><span className="rounded-full bg-[#fff3d1] px-2 py-0.5 text-xs font-medium text-[#8a5a00]">{risky.length}</span></div>
            {risky.length === 0 ? <p className="p-4 text-sm text-muted-foreground">Semua AWB aman menuju cut-off.</p> : (
              <ul className="divide-y text-sm">
                {risky.slice(0, 5).map(({ awb, state, f }) => (
                  <li key={awb.no}><Link href="/acceptance" className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-muted/60">
                    <span className="min-w-0"><span className="block font-mono text-xs">{awb.no}</span><span className="block truncate text-xs text-muted-foreground">{f.kode} · {awb.pieces.length}/{awb.koliTotal} koli · {awb.status}</span></span>
                    <span className={cn("shrink-0 rounded px-2 py-0.5 text-xs font-medium", state === "Berisiko" ? "bg-[#f78536]/20 text-[#a34510]" : "bg-red-100 text-red-800")}>{state}</span>
                  </Link></li>
                ))}
              </ul>
            )}
            {risky.length > 5 && <Link href="/cutoff" className="block border-t px-4 py-2 text-xs text-primary hover:underline">Lihat {risky.length - 5} lainnya</Link>}
          </section>

          <section aria-labelledby="zone-h" className="rounded-xl border bg-white">
            <div className="flex items-center justify-between border-b px-4 py-3"><h2 id="zone-h" className="font-semibold">Isi zona penyimpanan</h2><Link href="/zones" className="text-xs text-primary hover:underline">Buka zona</Link></div>
            <ul className="space-y-2.5 p-4">
              {zones.map(({ z, n }) => (
                <li key={z} className="grid grid-cols-[6.5rem_1fr_2rem] items-center gap-3 text-xs">
                  <span className={n ? "" : "text-muted-foreground"}>{z}</span>
                  <span className="h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{ width: `${(n / maxZone) * 100}%` }} /></span>
                  <span className="text-right font-mono">{n}</span>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="exc-h" className="rounded-xl border bg-white">
            <div className="flex items-center justify-between border-b px-4 py-3"><h2 id="exc-h" className="font-semibold">Kejadian terbuka</h2><Link href="/exceptions" className="text-xs text-primary hover:underline">Kelola</Link></div>
            {openExc.length === 0 ? <p className="p-4 text-sm text-muted-foreground">Tidak ada kejadian terbuka.</p> : (
              <ul className="divide-y text-sm">
                {openExc.slice(0, 3).map((e) => (
                  <li key={e.id}><Link href="/exceptions" className="block px-4 py-2.5 hover:bg-muted/60"><span className="flex items-center justify-between gap-2"><span className="font-medium">{e.jenis}</span><span className={cn("rounded px-2 py-0.5 text-xs", e.status === "Eskalasi" ? "bg-red-100 text-red-800" : "bg-[#fff3d1] text-[#8a5a00]")}>{e.status}{e.hold ? " · ditahan" : ""}</span></span><span className="block truncate text-xs text-muted-foreground">{e.awb} · {e.sebab}</span></Link></li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
