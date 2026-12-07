"use client"
import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { AcceptancePanel } from "@/components/wms/acceptance-panel"
import { StatusBadge } from "@/components/wms/status-badge"
import { countdown, flightBoard } from "@/lib/cargo-board"
import { fmtDT } from "@/lib/clock"
import { useNow } from "@/hooks/use-now"
import { RoleProvider, saveSession, useRole } from "@/lib/role"
import { useWms } from "@/lib/store"
import type { Role } from "@/lib/mock"
import { cn } from "@/lib/utils"

const Big = ({ className, ...p }: React.ComponentProps<typeof Button>) => <Button {...p} className={cn("h-14 w-full text-base", className)} /> // tombol ≥ 48px

type Tab = "terima" | "cutoff" | "kejadian"
function App() {
  const { user, ready, logout } = useRole(); const awbs = useWms((s) => s.awbs); const flights = useWms((s) => s.flights); const exc = useWms((s) => s.exceptions); const users = useWms((s) => s.users); const risk = useWms((s) => s.settings.riskMenit); const now = useNow()
  const [tab, setTab] = useState<Tab>("terima"); const [sel, setSel] = useState<string | null>(null)
  if (!ready) return null
  if (!user) return (
    <div className="space-y-3 p-4"><h1 className="text-xl font-semibold">Masuk cepat (demo badge)</h1><p className="text-sm text-muted-foreground">Pilih petugas — setara scan QR badge.</p>
      {users.filter((u) => ["Operator", "Supervisor", "Admin gudang"].includes(u.peran) && u.status === "Aktif").map((u) => <Big key={u.email} variant="outline" className="justify-start" onClick={() => { const r = useWms.getState().login(u.email, "demo123"); if (r.ok) saveSession({ nama: u.nama, role: u.peran as Role }) }}>{u.nama} · {u.peran}</Big>)}
      <Link href="/login" className="block text-center text-sm text-primary">Login lengkap</Link></div>)
  const todo = awbs.filter((a) => a.asal === "CGK" && ["Menunggu", "Diterima sebagian"].includes(a.status))
  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-2 border-b bg-primary px-3 py-3 text-primary-foreground">
        {sel ? <button aria-label="Kembali" className="size-10" onClick={() => setSel(null)}><ArrowLeft /></button> : <span className="size-10" />}
        <div className="flex-1 text-center font-medium">{sel ? `AWB ${sel}` : "Terminal kargo"}</div>
        <button aria-label="Keluar" className="size-10" onClick={() => logout()}><LogOut className="mx-auto size-5" /></button>
      </header>
      <main className="flex-1 overflow-y-auto p-4">
        {sel ? <AcceptancePanel key={sel + (awbs.find((a) => a.no === sel)?.pieces.length ?? 0)} no={sel} /> : (
          <div className="space-y-3">
            <div className="grid grid-cols-3 gap-1 text-xs">{([["terima", "Terima"], ["cutoff", "Cut-off"], ["kejadian", "Kejadian"]] as const).map(([k, l]) => <Button key={k} variant={tab === k ? "default" : "outline"} className="h-12" onClick={() => setTab(k)}>{l}</Button>)}</div>
            {tab === "terima" && <>{todo.map((a) => <button key={a.no} onClick={() => setSel(a.no)} className="w-full rounded-xl border p-4 text-left active:bg-muted"><div className="flex justify-between"><b className="font-mono text-sm">{a.no}</b><StatusBadge status={a.status} /></div><div className="text-sm text-muted-foreground">{a.flight} {a.asal}→{a.tujuan} · {a.komoditas} · {a.pieces.length}/{a.koliTotal} koli</div></button>)}{!todo.length && <p className="text-sm text-muted-foreground">Tidak ada AWB menunggu penerimaan.</p>}</>}
            {tab === "cutoff" && flightBoard(flights, awbs, now, risk).map(({ flight: f, rows, atRisk }) => <div key={f.kode} className="rounded-xl border p-4 text-sm"><div className="flex justify-between font-medium"><span>{f.kode} → {f.tujuan}</span><span>{now ? countdown(now, f) : "…"}</span></div><div className="text-xs text-muted-foreground">Cut-off {fmtDT(f.cutoff)} · {rows.length} AWB · {atRisk} berisiko</div></div>)}
            {tab === "kejadian" && <>{exc.map((e) => <div key={e.id} className="rounded-xl border p-4 text-sm"><div className="flex justify-between"><b>{e.id} · {e.jenis}</b><StatusBadge status={e.status} /></div><div className="text-xs text-muted-foreground">{e.awb} · {e.sebab}</div></div>)}</>}
          </div>
        )}
      </main>
    </div>
  )
}

export default function MobilePage() {
  return (
    <div className="min-h-dvh bg-muted md:flex md:items-center md:justify-center md:p-6">
      <div className="hidden max-w-xs pr-10 md:block"><h1 className="text-2xl font-semibold">Aplikasi mobile terminal kargo</h1><p className="mt-2 text-sm text-muted-foreground">Penerimaan koli dengan scan, papan cut-off, dan kejadian. Data sama dengan versi web (tersimpan di browser). Di ponsel tampil layar penuh.</p><Link href="/" className="mt-3 inline-block text-sm text-primary">← Kembali ke web</Link></div>
      <div className="h-dvh bg-background md:h-[760px] md:w-[380px] md:overflow-hidden md:rounded-[2rem] md:border-8 md:border-neutral-800 md:shadow-2xl"><RoleProvider><App /></RoleProvider></div>
    </div>
  )
}
