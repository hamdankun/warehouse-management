"use client"
import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { ArrowLeft, Check, LogOut, PackageSearch, ScanLine, Truck, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Barcode } from "@/components/wms/barcode"
import { StatusBadge } from "@/components/wms/status-badge"
import { RoleProvider, saveSession, useRole } from "@/lib/role"
import { findByBarcode, parseGs1, serialHas, serialStr } from "@/lib/domain"
import { useWms } from "@/lib/store"
import type { Role } from "@/lib/mock"
import type { Task } from "@/lib/types"
import { fmtDate } from "@/lib/clock"
import { cn } from "@/lib/utils"

/* umpan balik haptik + bunyi (FR-MOB-02/06) */
function feedback(ok: boolean) {
  try { navigator.vibrate?.(ok ? 60 : [120, 60, 120]) } catch {}
  try { const c = new AudioContext(); const o = c.createOscillator(); o.frequency.value = ok ? 880 : 220; o.connect(c.destination); o.start(); setTimeout(() => { o.stop(); c.close() }, ok ? 90 : 260) } catch {}
}
const Big = ({ className, ...p }: React.ComponentProps<typeof Button>) => <Button {...p} className={cn("h-14 w-full text-base", className)} /> // tombol ≥ 48px (FR-MOB-04)

function Scan({ label, hint, demo, onScan, error }: { label: string; hint?: string; demo?: string; onScan: (v: string) => void; error?: string }) {
  const [v, setV] = useState(""); const ref = useRef<HTMLInputElement>(null)
  useEffect(() => ref.current?.focus(), [label])
  const go = (x: string) => { if (x.trim()) { onScan(x.trim()); setV("") } }
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 text-lg font-semibold"><ScanLine className="size-5 text-primary" />{label}</div>
      {hint && <div className="text-sm text-muted-foreground">{hint}</div>}
      <Input ref={ref} className="h-14 text-lg" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go(v)} placeholder="Scan atau ketik, lalu Enter" autoCapitalize="characters" />
      {error && <div role="alert" className="flex gap-2 rounded-lg bg-red-100 p-3 text-sm font-medium text-red-800"><X className="mt-0.5 size-4 shrink-0" />{error}</div>}
      <div className="flex gap-2">
        <Big className="min-w-0 flex-1" onClick={() => go(v)}>Konfirmasi</Big>
        {demo && <Button variant="outline" className="h-14 w-auto shrink-0" onClick={() => go(demo)}>Isi contoh</Button>}
      </div>
    </div>
  )
}
function Num({ label, hint, onOk, max, init = "" }: { label: string; hint?: string; onOk: (n: number) => void; max?: number; init?: string }) {
  const [v, setV] = useState(init)
  return <div className="space-y-2"><div className="text-lg font-semibold">{label}</div>{hint && <div className="text-sm text-muted-foreground">{hint}</div>}<Input className="h-14 text-xl" type="number" inputMode="numeric" min={0} max={max} value={v} onChange={(e) => setV(e.target.value)} /><Big disabled={v === ""} onClick={() => onOk(Number(v))}>Lanjut</Big></div>
}

/* ------------------------------ layar tugas ------------------------------ */
function TaskScreen({ t, done }: { t: Task; done: () => void }) {
  const { items, stock, locations, counts } = useWms(); const a = useWms.getState
  const it = items.find((i) => i.sku === t.sku)!; const row = stock.find((r) => r.id === t.rowId)
  const [step, setStep] = useState(0); const [err, setErr] = useState(""); const [d, setD] = useState<Record<string, string>>({})
  const [short, setShort] = useState<null | { alt?: string }>(null); const [why, setWhy] = useState(false)
  const bad = (m: string) => { setErr(m); feedback(false) }
  const next = () => { setErr(""); setStep((x) => x + 1); feedback(true) }
  const fin = (ok: boolean) => { if (ok) { feedback(true); done() } else feedback(false) }
  const sku = (raw: string) => { const g = parseGs1(raw); const f = findByBarcode(items, g.gtin ?? raw); return { f, g } }

  const head = <div className="mb-3 rounded-lg border p-3 text-sm"><div className="flex justify-between font-medium"><span>{t.tipe} {t.id}</span><StatusBadge status={t.status} /></div><div className="text-muted-foreground">{t.qty} × {t.sku} {it && `· ${it.nama}`}{t.lot !== "-" ? ` · lot ${t.lot}` : ""}</div></div>

  if (t.tipe === "Putaway") return <div>{head}
    {!why ? <Scan label="Scan lokasi tujuan" hint={`Saran sistem: ${t.ke} (BR-09)`} demo={t.ke} error={err} onScan={(v) => { const x = v.toUpperCase(); if (!locations.some((l) => l.kode === x)) return bad(`Lokasi ${x} tidak dikenal.`); if (x !== t.ke) { setD({ lok: x }); setWhy(true); setErr(`Lokasi berbeda dari saran (${t.ke}). Isi alasan untuk lanjut (override dicatat).`); feedback(false); return } fin(a().completePutaway(t.id, x)) }} />
      : <Scan label={`Alasan override ke ${d.lok}`} demo="Lokasi saran penuh/terhalang" error={err} onScan={(v) => { const ok = a().completePutaway(t.id, d.lok, v); if (ok) fin(true); else bad("Ditolak oleh sistem — lihat pesan.") }} />}</div>

  if (t.tipe === "Pindah" || t.tipe === "Replenishment") return <div>{head}
    {step === 0 && <Scan label="Scan lokasi asal" hint={t.dari} demo={t.dari} error={err} onScan={(v) => (v.toUpperCase() === t.dari ? next() : bad(`Lokasi asal salah. Scan ${t.dari}.`))} />}
    {step === 1 && <Scan label="Scan barang" demo={it.uoms[0]?.barcode || it.sku} error={err} onScan={(v) => (sku(v).f?.sku === t.sku ? next() : bad("Barang tidak ada di lokasi ini / salah SKU."))} />}
    {step === 2 && <Scan label="Scan lokasi tujuan" hint={t.ke} demo={t.ke} error={err} onScan={(v) => (v.toUpperCase() === t.ke ? fin(a().completeMoveTask(t.id)) : bad("Lokasi tidak sesuai tugas — penuh/terkunci? Pilih lokasi sesuai tugas."))} />}</div>

  if (t.tipe === "Hitung") {
    const c = counts.find((x) => x.id === t.ref)
    if (!c) return <p>Dokumen hitung tidak ditemukan.</p>
    if (c.status === "Menunggu" || (c.status === "Menunggu hitung ulang" && !c.petugas2)) return <div>{head}<p className="mb-3 text-sm">Lokasi {c.lokasi.join(", ")} akan dikunci dari transaksi lain selama dihitung (BR-19).</p><Big onClick={() => { if (a().startCount(c.id)) feedback(true); else feedback(false) }}>Mulai hitung</Big></div>
    if (!["Berjalan", "Menunggu hitung ulang"].includes(c.status)) return <div>{head}<p className="text-sm">Hitungan sudah dikirim ({c.status}).</p><Big onClick={done}>Kembali</Big></div>
    return <div>{head}<p className="mb-2 text-sm text-muted-foreground">Hitung buta — jumlah sistem tidak ditampilkan.</p>
      {c.lines.map((l) => { const k = `${l.sku}|${l.lot}`; return <div key={k} className="mb-2 flex items-center justify-between gap-2 rounded-lg border p-3"><span className="text-sm">{l.sku}<br /><span className="text-xs text-muted-foreground">{l.lot}</span></span><Input className="h-12 w-28 text-lg" type="number" inputMode="numeric" min={0} value={d[k] ?? ""} onChange={(e) => setD({ ...d, [k]: e.target.value })} /></div> })}
      <Big onClick={() => fin(a().submitCount(c.id, Object.fromEntries(Object.entries(d).map(([k, v]) => [k, Number(v)]))))}>Kirim hasil hitung</Big></div>
  }

  // Picking
  const needSerial = it.serial; const needLot = it.lot
  const steps = ["lok", "brg", ...(needLot ? ["lot"] : []), ...(needSerial ? ["ser"] : []), "qty"]
  const cur = steps[step]
  if (short) return <div>{head}{short.alt ? <><p className="mb-3 rounded-lg bg-amber-100 p-3 text-sm">Barang kurang. Sistem menawarkan lokasi lain: <b>{short.alt}</b>. Kekurangan dialihkan ke tugas pick baru.</p><Big onClick={() => fin(a().acceptAlt(t.id))}>Ambil dari {short.alt}</Big></> : <><p className="mb-3 rounded-lg bg-red-100 p-3 text-sm">Tidak ada lokasi lain. Tugas menjadi Exception dan tugas hitung dibuat untuk supervisor (BR-17).</p><Big onClick={done}>Mengerti</Big></>}</div>
  return <div>{head}
    {cur === "lok" && <Scan label="Scan lokasi" hint={`Tuju ${t.dari}`} demo={t.dari} error={err} onScan={(v) => (v.toUpperCase() === t.dari ? next() : bad(`Salah lokasi. Tuju ${t.dari}.`))} />}
    {cur === "brg" && <Scan label="Scan barang" hint="Barcode SKU atau label GS1-128" demo={it.uoms[0]?.barcode || it.sku} error={err} onScan={(v) => { const { f, g } = sku(v); if (f?.sku !== t.sku) return bad(`Salah barang. Ambil ${t.sku}.`); setD((p) => ({ ...p, ...(g.lot ? { lot: g.lot } : {}), ...(g.serial ? { ser: g.serial } : {}) })); if (needLot && g.lot) { if (g.lot !== t.lot) return bad(`Lot ${g.lot} berbeda dari alokasi (${t.lot}).`); setStep(steps.indexOf("lot") + 1); setErr(""); feedback(true); return } next() }} />}
    {cur === "lot" && <Scan label="Scan/ketik lot" hint={`Alokasi: ${t.lot}`} demo={t.lot} error={err} onScan={(v) => { if (v !== t.lot) return bad(`Lot ${v} berbeda dari alokasi (${t.lot}). Penggantian lot butuh izin supervisor.`); setD({ ...d, lot: v }); next() }} />}
    {cur === "ser" && <Scan label="Scan nomor seri" hint={serialStr(row?.serial)} demo={row?.serial ? `${row.serial.p}${String(row.serial.a).padStart(row.serial.w, "0")}` : ""} error={err} onScan={(v) => { if (!serialHas(row?.serial, v)) return bad("Nomor seri tidak termasuk alokasi."); setD({ ...d, ser: v }); next() }} />}
    {cur === "qty" && <><Num label="Jumlah diambil" hint={`Teralokasi ${t.qty}`} init={String(t.qty)} onOk={(n) => { if (n < t.qty) { const r = a().reportShort(t.id, n); setShort(r); return } const ok = a().completePick(t.id, { lokasi: t.dari, lot: d.lot ?? t.lot, serial: d.ser, qty: n }); fin(ok) }} />
      <Button variant="outline" className="mt-2 h-12 w-full" onClick={() => setShort(a().reportShort(t.id, 0))}>Barang tidak ada di rak (lapor kurang)</Button></>}
  </div>
}

/* ------------------------------ terima barang ------------------------------ */
function ReceiveScreen({ id, done }: { id: string; done: () => void }) {
  const { inbound, items } = useWms(); const d = inbound.find((x) => x.id === id)!
  const [err, setErr] = useState(""); const [cur, setCur] = useState<string | null>(null)
  const [f, setF] = useState({ qty: "", lot: "", exp: "", ser: "" }); const [got, setGot] = useState<{ sku: string; qty: number; lot: string; exp?: string; serialStart?: string }[]>([]); const [qc, setQc] = useState<"Lulus" | "Karantina">("Lulus")
  const it = items.find((i) => i.sku === cur)
  if (!cur) return <div className="space-y-3"><div className="rounded-lg border p-3 text-sm"><b>{d.id}</b> · {d.supplier}<br />{d.baris.map((b) => <div key={b.sku}>{b.sku}: {b.diterima}/{b.qty}</div>)}</div>
    <Scan label="Scan barcode SKU / label GS1" hint="Barang di luar dokumen ditolak (butuh izin supervisor: blind receiving)" demo={items.find((i) => i.sku === d.baris[0].sku)?.uoms[0]?.barcode} error={err} onScan={(v) => { const g = parseGs1(v); const x = findByBarcode(items, g.gtin ?? v); if (!x) return (setErr("Barcode tidak dikenal."), feedback(false)); if (!d.baris.some((b) => b.sku === x.sku)) return (setErr(`Barang ${x.sku} tidak ada di dokumen ${d.id}. Periksa kembali atau minta izin supervisor.`), feedback(false)); setErr(""); setCur(x.sku); setF({ qty: "", lot: g.lot ?? "", exp: g.exp ?? "", ser: g.serial ?? "" }); feedback(true) }} />
    {got.length > 0 && <><div className="rounded-lg bg-muted p-3 text-sm">{got.map((g, i) => <div key={i}>{g.qty} × {g.sku} {g.lot && `· ${g.lot}`}</div>)}</div>
      <div className="flex gap-2">{(["Lulus", "Karantina"] as const).map((q) => <Button key={q} variant={qc === q ? "default" : "outline"} className="h-12 flex-1" onClick={() => setQc(q)}>QC {q}</Button>)}</div>
      <Big onClick={() => { const ok = useWms.getState().receive(d.id, { blind: false, qc, catatan: "", lines: got.map((g) => ({ ...g, serialStart: g.serialStart })), selisih: [] }); if (ok) { feedback(true); done() } else feedback(false) }}>Posting GRN</Big></>}
  </div>
  return <div className="space-y-3"><div className="rounded-lg border p-3 text-sm font-medium">{it?.sku} · {it?.nama}</div>
    <label className="block text-sm">Jumlah<Input className="h-12 text-lg" type="number" inputMode="numeric" value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} /></label>
    {it?.lot && <label className="block text-sm">Lot<Input className="h-12" value={f.lot} onChange={(e) => setF({ ...f, lot: e.target.value })} /></label>}
    {it?.exp && <label className="block text-sm">Kedaluwarsa<Input className="h-12" type="date" value={f.exp} onChange={(e) => setF({ ...f, exp: e.target.value })} /></label>}
    {it?.serial && <label className="block text-sm">Serial awal<Input className="h-12" value={f.ser} onChange={(e) => setF({ ...f, ser: e.target.value })} /></label>}
    {err && <div role="alert" className="rounded-lg bg-red-100 p-3 text-sm text-red-800">{err}</div>}
    <Big onClick={() => { const q = Number(f.qty); if (!(q > 0)) return setErr("Isi jumlah."); if (it?.lot && !f.lot) return setErr("Lot wajib diisi."); if (it?.exp && !f.exp) return setErr("Tanggal kedaluwarsa wajib diisi."); if (it?.serial && !f.ser) return setErr("Nomor seri wajib diisi."); setGot([...got, { sku: it!.sku, qty: q, lot: f.lot, exp: f.exp || undefined, serialStart: f.ser || undefined }]); setCur(null); setErr(""); feedback(true) }}>Simpan baris</Big></div>
}

/* ------------------------------ packing ------------------------------ */
function PackScreen({ id, done }: { id: string; done: () => void }) {
  const { outbound, items } = useWms(); const a = useWms.getState; const o = outbound.find((x) => x.id === id)!
  const [err, setErr] = useState(""); const [sk, setSk] = useState<string | null>(null); const [jenis, setJenis] = useState(""); const [berat, setBerat] = useState("")
  const open = o.pkgs.find((p) => !p.ditutup)
  const left = o.baris.map((b) => ({ sku: b.sku, sisa: b.alloc.reduce((s, x) => s + x.qty, 0) - o.pkgs.flatMap((p) => p.isi).filter((i) => i.sku === b.sku).reduce((s, i) => s + i.qty, 0) }))
  if (sk) return <Num label={`Jumlah ${sk} ke kemasan`} hint={`Sisa ${left.find((l) => l.sku === sk)?.sisa}`} onOk={(n) => { if (a().packItem(o.id, open?.id ?? "", sk, n)) feedback(true); else feedback(false); setSk(null) }} />
  return <div className="space-y-3"><div className="rounded-lg border p-3 text-sm"><b>{o.id}</b> · {o.pelanggan}{left.map((l) => <div key={l.sku}>{l.sku}: sisa {l.sisa}</div>)}</div>
    <Scan label="Scan barang ke kemasan" demo={items.find((i) => i.sku === left.find((l) => l.sisa > 0)?.sku)?.uoms[0]?.barcode} error={err} onScan={(v) => { const x = findByBarcode(items, parseGs1(v).gtin ?? v); if (!x || !o.baris.some((b) => b.sku === x.sku)) return (setErr("Barang tidak termasuk order ini."), feedback(false)); setErr(""); setSk(x.sku) }} />
    {open && <div className="space-y-2 rounded-lg border p-3"><div className="text-sm font-medium">{open.id}: {open.isi.map((i) => `${i.qty}×${i.sku}`).join(", ") || "kosong"}</div>
      <div className="flex flex-wrap gap-2">{["Karton S", "Karton M", "Karton L", "Pallet"].map((j) => <Button key={j} variant={jenis === j ? "default" : "outline"} className="h-12" onClick={() => setJenis(j)}>{j}</Button>)}</div>
      <Input className="h-12" type="number" placeholder="Berat (kg)" value={berat} onChange={(e) => setBerat(e.target.value)} />
      <Big variant="outline" onClick={() => { if (a().closePackage(o.id, open.id, jenis, Number(berat))) { feedback(true); setJenis(""); setBerat("") } else feedback(false) }}>Tutup kemasan</Big></div>}
    <Big onClick={() => { if (a().finishPacking(o.id)) { feedback(true); done() } else feedback(false) }}>Selesai packing</Big>
    {o.pkgs.filter((p) => p.ditutup).map((p) => <div key={p.id} className="flex flex-col items-center rounded-lg border p-2"><span className="text-xs">{p.id} · {p.jenis} · {p.berat} kg</span><Barcode value={p.id} height={36} text={false} /></div>)}</div>
}

/* ------------------------------ muat & kirim ------------------------------ */
function LoadScreen({ id, done }: { id: string; done: () => void }) {
  const { outbound, partners } = useWms(); const a = useWms.getState; const o = outbound.find((x) => x.id === id)!
  const [err, setErr] = useState(""); const [kurir, setKurir] = useState(""); const [veh, setVeh] = useState(""); const [bukti, setBukti] = useState("")
  const all = o.pkgs.every((p) => p.dimuat)
  return <div className="space-y-3"><div className="rounded-lg border p-3 text-sm"><b>{o.sj?.no}</b> · {o.pelanggan}{o.pkgs.map((p) => <div key={p.id} className="flex justify-between"><span>{p.id}</span>{p.dimuat ? <Check className="size-4 text-emerald-600" /> : <span className="text-amber-700">belum</span>}</div>)}</div>
    {!all && <Scan label="Scan kemasan ke kendaraan" demo={o.pkgs.find((p) => !p.dimuat)?.id} error={err} onScan={(v) => { if (a().loadPackage(o.id, v)) { setErr(""); feedback(true) } else { setErr(`Kemasan ${v} tidak ada di surat jalan ini — jangan dimuat.`); feedback(false) } }} />}
    {all && <div className="space-y-2"><div className="flex flex-wrap gap-2">{partners.filter((p) => p.tipe === "Kurir" && p.aktif).map((p) => <Button key={p.kode} variant={kurir === p.kode ? "default" : "outline"} className="h-12" onClick={() => setKurir(p.kode)}>{p.nama}</Button>)}</div>
      <Input className="h-12" placeholder="Nomor kendaraan" value={veh} onChange={(e) => setVeh(e.target.value)} />
      <div className="flex gap-2">{["Foto", "Tanda tangan"].map((b) => <Button key={b} variant={bukti === b ? "default" : "outline"} className="h-12 flex-1" onClick={() => setBukti(b)}>{b}</Button>)}</div>
      <Big onClick={() => { if (a().ship(o.id, { kurir, kendaraan: veh, resi: "", bukti })) { feedback(true); done() } else feedback(false) }}><Truck />Kirim</Big></div>}</div>
}

/* ------------------------------ cari stok ------------------------------ */
function SearchScreen() {
  const { stock, items } = useWms(); const [q, setQ] = useState("")
  const rows = q.trim() ? stock.filter((r) => `${r.sku} ${r.lot} ${serialStr(r.serial)} ${r.lokasi} ${items.find((i) => i.sku === r.sku)?.nama}`.toLowerCase().includes(q.toLowerCase()) || serialHas(r.serial, q.trim())).slice(0, 12) : []
  return <div className="space-y-3"><Input className="h-14 text-lg" placeholder="SKU, lot, serial, atau lokasi" value={q} onChange={(e) => setQ(e.target.value)} />
    {rows.map((r) => <div key={r.id} className="rounded-lg border p-3 text-sm"><div className="flex justify-between font-medium"><span>{r.sku}</span><StatusBadge status={r.status} /></div><div>{r.qty} unit · {r.lokasi} · {r.lot}</div>{r.exp && <div className="text-xs text-muted-foreground">exp {fmtDate(r.exp)}</div>}</div>)}
    {q && !rows.length && <p className="text-sm text-muted-foreground">Tidak ditemukan.</p>}</div>
}

/* ------------------------------ shell ------------------------------ */
type View = { n: "home" } | { n: "task"; id: string } | { n: "rcv"; id: string } | { n: "pack"; id: string } | { n: "load"; id: string } | { n: "search" }
const TITLE: Record<View["n"], string> = { home: "Tugas saya", task: "Tugas", rcv: "Terima barang", pack: "Packing", load: "Muat & kirim", search: "Cari stok" }

function App() {
  const { user, ready, logout } = useRole(); const { tasks, inbound, outbound, users, counts } = useWms(); const a = useWms.getState
  const [v, setV] = useState<View>({ n: "home" }); const [tab, setTab] = useState<"tugas" | "terima" | "pack" | "muat">("tugas")
  const me = user?.split(" ")[0] ?? ""
  if (!ready) return null
  if (!user) return (
    <div className="space-y-3 p-4"><h1 className="text-xl font-semibold">Masuk cepat (demo badge)</h1><p className="text-sm text-muted-foreground">Pilih petugas — setara scan QR badge (FR-MOB-08).</p>
      {users.filter((u) => ["Operator", "Supervisor", "Admin gudang"].includes(u.peran) && u.status === "Aktif").map((u) => <Big key={u.email} variant="outline" className="justify-start" onClick={() => { const r = a().login(u.email, "demo123"); if (r.ok) saveSession({ nama: u.nama, role: u.peran as Role }) }}>{u.nama} · {u.peran}</Big>)}
      <Link href="/login" className="block text-center text-sm text-primary">Login lengkap</Link></div>)
  const mine = tasks.filter((t) => !["Selesai", "Dibatalkan"].includes(t.status) && (t.petugas === me || t.petugas === "-") && !(t.tipe === "Hitung" && counts.some((c) => c.id === t.ref && c.status === "Menunggu hitung ulang" && c.petugas === me))).sort((x, y) => x.prio - y.prio || x.urutan - y.urutan)
  const open = (t: Task) => { if (t.petugas === "-" && !a().claimTask(t.id)) return; if (!a().startTask(t.id)) return; setV({ n: "task", id: t.id }) }
  const back = () => setV({ n: "home" })
  const rcv = inbound.filter((d) => ["Menunggu", "Sedang diterima", "Diterima sebagian"].includes(d.status))
  const pk = outbound.filter((o) => o.status === "Sedang packing"); const ld = outbound.filter((o) => o.status === "Siap kirim")
  const task = v.n === "task" ? tasks.find((t) => t.id === v.id) : undefined
  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-2 border-b bg-primary px-3 py-3 text-primary-foreground">
        {v.n !== "home" ? <button aria-label="Kembali" className="size-10" onClick={back}><ArrowLeft /></button> : <span className="size-10" />}
        <div className="flex-1 text-center font-medium">{TITLE[v.n]}</div>
        <button aria-label="Keluar" className="size-10" onClick={() => logout()}><LogOut className="mx-auto size-5" /></button>
      </header>
      <main className="flex-1 overflow-y-auto p-4">
        {v.n === "home" && <div className="space-y-3">
          <div className="grid grid-cols-4 gap-1 text-xs">{([["tugas", "Tugas"], ["terima", "Terima"], ["pack", "Packing"], ["muat", "Muat"]] as const).map(([k, l]) => <Button key={k} variant={tab === k ? "default" : "outline"} className="h-12" onClick={() => setTab(k)}>{l}</Button>)}</div>
          {tab === "tugas" && <>{mine.map((t) => <button key={t.id} onClick={() => open(t)} className="w-full rounded-xl border p-4 text-left active:bg-muted"><div className="flex justify-between"><b>{t.tipe} · {t.id}</b>{t.prio === 1 && <span className="text-xs font-semibold text-red-600">TINGGI</span>}</div><div className="text-sm text-muted-foreground">{t.tipe === "Hitung" ? `Hitung stok · ${t.catatan ?? t.dari}` : `${t.dari} → ${t.ke} · ${t.qty} × ${t.sku}`}</div><div className="mt-1 text-xs">{t.petugas === "-" ? "Belum diambil — ketuk untuk ambil" : t.status}{t.status === "Exception" ? " ⚠" : ""}</div></button>)}{!mine.length && <p className="text-sm text-muted-foreground">Tidak ada tugas. Rilis order picking dari web.</p>}</>}
          {tab === "terima" && <>{rcv.map((d) => <Big key={d.id} variant="outline" className="h-auto min-w-0 justify-start whitespace-normal break-words py-3 text-left" onClick={() => setV({ n: "rcv", id: d.id })}>{d.id} · {d.supplier}</Big>)}{!rcv.length && <p className="text-sm text-muted-foreground">Tidak ada dokumen menunggu.</p>}</>}
          {tab === "pack" && <>{pk.map((o) => <Big key={o.id} variant="outline" className="h-auto min-w-0 justify-start whitespace-normal break-words py-3 text-left" onClick={() => setV({ n: "pack", id: o.id })}>{o.id} · {o.pelanggan}</Big>)}{!pk.length && <p className="text-sm text-muted-foreground">Tidak ada order siap packing. Order muncul di sini setelah <b>semua</b> task picking-nya selesai.</p>}</>}
          {tab === "muat" && <>{ld.map((o) => <Big key={o.id} variant="outline" className="h-auto min-w-0 justify-start whitespace-normal break-words py-3 text-left" onClick={() => setV({ n: "load", id: o.id })}>{o.sj?.no} · {o.pelanggan}</Big>)}{!ld.length && <p className="text-sm text-muted-foreground">Tidak ada order siap muat.</p>}</>}
          <Big variant="outline" onClick={() => setV({ n: "search" })}><PackageSearch />Cari stok</Big>
        </div>}
        {v.n === "task" && task && <TaskScreen key={task.id} t={task} done={back} />}
        {v.n === "rcv" && <ReceiveScreen id={v.id} done={back} />}
        {v.n === "pack" && <PackScreen id={v.id} done={back} />}
        {v.n === "load" && <LoadScreen id={v.id} done={back} />}
        {v.n === "search" && <SearchScreen />}
      </main>
    </div>
  )
}

export default function MobilePage() {
  return (
    <div className="min-h-dvh bg-muted md:flex md:items-center md:justify-center md:p-6">
      <div className="hidden max-w-xs pr-10 md:block"><h1 className="text-2xl font-semibold">Aplikasi mobile gudang</h1><p className="mt-2 text-sm text-muted-foreground">Data sama dengan versi web (tersimpan di browser). Tugas yang dirilis dari web muncul di sini. Di ponsel tampil layar penuh.</p><Link href="/" className="mt-3 inline-block text-sm text-primary">← Kembali ke web</Link></div>
      <div className="h-dvh bg-background md:h-[760px] md:w-[380px] md:overflow-hidden md:rounded-[2rem] md:border-8 md:border-neutral-800 md:shadow-2xl"><RoleProvider><App /></RoleProvider></div>
    </div>
  )
}
