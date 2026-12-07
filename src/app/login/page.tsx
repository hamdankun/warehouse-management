"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Lock, Warehouse } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { saveSession } from "@/lib/role"
import { useWms } from "@/lib/store"
import type { Role } from "@/lib/mock"

const PASSWORD = "demo123"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [pw, setPw] = useState("")
  const [show, setShow] = useState(false)
  const users = useWms((s) => s.users)
  const demo = ["Operator", "Admin gudang", "Supervisor", "Manajer", "Admin sistem / IT", "Auditor"].map((r) => users.find((u) => u.peran === r && u.status === "Aktif")).filter(Boolean)
  const [err, setErr] = useState("")
  const [locked, setLocked] = useState(false)

  function submit(e: React.FormEvent) {
    e.preventDefault()
    const r = useWms.getState().login(email, pw)
    if (!r.ok) { setErr(r.msg); setLocked(r.msg.includes("terkunci")); return }
    saveSession({ nama: r.user!.nama, role: r.user!.peran as Role })
    router.replace("/")
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-primary p-10 text-primary-foreground lg:flex">
        <div className="flex items-center gap-2.5 text-lg font-semibold"><Warehouse className="size-6" />WMS Garuda</div>
        <div className="space-y-4">
          <h2 className="text-3xl font-semibold leading-tight">Kargo tercatat per koli, tidak ketinggalan penerbangan, setiap kilogram tertagih.</h2>
          <p className="max-w-md text-primary-foreground/80">Penerimaan koli, selisih berat, cut-off penerbangan, serah terima, dan kejadian kerusakan dalam satu sistem — terhubung ke CargoFlash.</p>
        </div>
        <p className="text-sm text-primary-foreground/70">Prototype v2.0 · data contoh</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-1">
            <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground lg:hidden"><Warehouse className="size-6" /></div>
            <h1 className="text-2xl font-semibold tracking-tight">Masuk</h1>
            <p className="text-sm text-muted-foreground">Gunakan akun perusahaan Anda.</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            {err && <Alert variant="destructive"><AlertDescription>{err}</AlertDescription></Alert>}
            <div className="space-y-2"><Label htmlFor="email">Email</Label><Input id="email" type="email" autoComplete="username" placeholder="nama@perusahaan.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={locked} required /></div>
            <div className="space-y-2">
              <Label htmlFor="pw">Kata sandi</Label>
              <div className="relative">
                <Input id="pw" type={show ? "text" : "password"} autoComplete="current-password" className="pr-10" value={pw} onChange={(e) => setPw(e.target.value)} disabled={locked} required />
                <button type="button" aria-label={show ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"} className="absolute right-2.5 top-2.5 text-muted-foreground" onClick={() => setShow(!show)}>{show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>
              </div>
            </div>
            <Button type="submit" className="w-full" disabled={locked}>{locked ? <><Lock />Akun terkunci</> : "Masuk"}</Button>
            <Button type="button" variant="outline" className="w-full" disabled>Masuk dengan SSO perusahaan</Button>
          </form>

          <div className="rounded-lg border bg-muted/40 p-3">
            <p className="mb-2 text-xs font-medium">Akun demo — kata sandi <span className="font-mono">{PASSWORD}</span></p>
            <div className="grid grid-cols-2 gap-1.5">
              {demo.map((a) => a && (
                <button key={a.email} type="button" className="rounded-md border bg-background px-2 py-1.5 text-left text-xs hover:border-primary" onClick={() => { setEmail(a.email); setPw(PASSWORD); setErr("") }}>
                  <div className="font-medium">{a.peran}</div><div className="truncate text-muted-foreground">{a.email}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
