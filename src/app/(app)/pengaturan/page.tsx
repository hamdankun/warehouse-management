"use client"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { accessMatrix, ROLES } from "@/lib/mock"
import { useAccess } from "@/lib/role"
import { useWms } from "@/lib/store"
import { useState } from "react"
import { Field, FormDialog, Pick } from "@/components/wms/form"

const CODE: Record<string, string> = { T: "bg-blue-100 text-blue-800", B: "bg-muted text-muted-foreground", A: "bg-amber-100 text-amber-900", S: "bg-emerald-100 text-emerald-800", "-": "text-muted-foreground/40" }

export default function PengaturanPage() {
  const a = useAccess("Pengaturan sistem dan penomoran"); const um = useAccess("Kelola pengguna dan peran")
  const { users, settings } = useWms(); const act = useWms.getState
  const [st, setSt] = useState(settings); const [nu, setNu] = useState(false); const [f, setF] = useState({ nama: "", email: "", peran: "Operator" })
  const num = (k: keyof typeof settings, l: string) => <div key={k} className="grid grid-cols-3 items-center gap-2"><Label>{l}</Label><Input className="col-span-2" type="number" min={0} value={String(st[k])} disabled={!a.canDo} onChange={(e) => setSt({ ...st, [k]: Number(e.target.value) })} /></div>
  return (
    <>
      <PageHeader title="Pengguna, peran & pengaturan" desc="Akun, matriks hak akses, penomoran dokumen, ambang persetujuan, dan toleransi." ref_="W-12, FR-SYS-03/04, bagian 14" />
      <Tabs defaultValue="pengguna">
        <TabsList><TabsTrigger value="pengguna">Pengguna</TabsTrigger><TabsTrigger value="hak">Hak akses</TabsTrigger><TabsTrigger value="aturan">Aturan & penomoran</TabsTrigger></TabsList>
        <TabsContent value="pengguna"><Card><CardContent>
          <Table>
            <TableHeader><TableRow><TableHead>Nama</TableHead><TableHead>Email</TableHead><TableHead>Peran</TableHead><TableHead>Gudang</TableHead><TableHead>MFA</TableHead><TableHead>Status</TableHead><TableHead /></TableRow></TableHeader>
            <TableBody>{users.map((u) => (
              <TableRow key={u.email}><TableCell>{u.nama}</TableCell><TableCell className="text-xs">{u.email}</TableCell>
                <TableCell><Pick value={u.peran} onChange={(v) => act().setUserRole(u.email, v)} disabled={!um.canDo} options={ROLES.map((r) => ({ value: r, label: r }))} /></TableCell><TableCell>{u.gudang}</TableCell><TableCell>{u.mfa ? "Aktif" : "-"}</TableCell>
                <TableCell><StatusBadge status={u.status} tone={u.status === "Aktif" ? "green" : "red"} /></TableCell>
                <TableCell><Button size="sm" variant="outline" disabled={!um.canDo} onClick={() => act().setUserStatus(u.email, u.status === "Aktif" ? "Nonaktif" : "Aktif")}>{u.status === "Aktif" ? "Nonaktifkan" : u.status === "Terkunci" ? "Buka kunci" : "Aktifkan"}</Button></TableCell></TableRow>
            ))}</TableBody>
          </Table>
          <Button className="mt-3" size="sm" disabled={!um.canDo} onClick={() => setNu(true)}>Tambah pengguna</Button>
          {nu && <FormDialog title="Tambah pengguna" onClose={() => setNu(false)} onSubmit={() => { if (!f.nama.trim() || !f.email.includes("@")) return; if (act().addUser({ nama: f.nama.trim(), email: f.email.trim().toLowerCase(), peran: f.peran, gudang: "Jakarta", mfa: f.peran.startsWith("Admin sistem") })) setNu(false) }}><Field label="Nama"><Input value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} /></Field><Field label="Email"><Input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field><Field label="Peran"><Pick value={f.peran} onChange={(v) => setF({ ...f, peran: v })} options={ROLES.map((r) => ({ value: r, label: r }))} /></Field></FormDialog>}
          <p className="mt-3 text-xs text-muted-foreground">Akun terkunci setelah 5 kali gagal login (NFR-08, N-13). Admin sistem tidak boleh membuat transaksi stok.</p>
        </CardContent></Card></TabsContent>
        <TabsContent value="hak"><Card><CardContent>
          <div className="mb-3 flex flex-wrap gap-2 text-xs"><Badge className={CODE.B}>B lihat saja</Badge><Badge className={CODE.T}>T kerjakan</Badge><Badge className={CODE.A}>A ajukan</Badge><Badge className={CODE.S}>S setujui</Badge></div>
          <Table>
            <TableHeader><TableRow><TableHead>Aksi</TableHead>{ROLES.map((r) => <TableHead key={r} className="text-center">{r}</TableHead>)}</TableRow></TableHeader>
            <TableBody>{accessMatrix.map((r) => (
              <TableRow key={r.aksi}><TableCell>{r.aksi}</TableCell>{r.v.map((c, i) => <TableCell key={i} className="text-center"><span className={`inline-block rounded px-2 py-0.5 text-xs ${CODE[c[0]]}`}>{c}</span></TableCell>)}</TableRow>
            ))}</TableBody>
          </Table>
        </CardContent></Card></TabsContent>
        <TabsContent value="aturan"><div className="grid gap-4 lg:grid-cols-2">
          <Card><CardHeader><CardTitle>Penomoran dokumen</CardTitle><CardDescription>Unik, berurutan, tidak bisa dilompati (BR-20)</CardDescription></CardHeader><CardContent className="space-y-3">
            {([["fmtAsn", "ASN/PO masuk"], ["fmtSo", "Order keluar"], ["fmtGrn", "GRN"], ["fmtSj", "Surat jalan"]] as const).map(([k, l]) => (
              <div key={k} className="grid grid-cols-3 items-center gap-2"><Label>{l}</Label><Input className="col-span-2 font-mono" value={st[k]} disabled={!a.canDo} onChange={(e) => setSt({ ...st, [k]: e.target.value })} /></div>
            ))}
          </CardContent></Card>
          <Card><CardHeader><CardTitle>Ambang & toleransi</CardTitle><CardDescription>Dipakai langsung oleh aturan persetujuan, penerimaan, dan hitung ulang</CardDescription></CardHeader><CardContent className="space-y-3">
            {num("toleransi", "Toleransi terima lebih (%)")}{num("ambangUnit", "Ambang supervisor — unit")}{num("ambangPct", "Ambang supervisor — persen")}{num("recountPct", "Hitung ulang jika selisih (%)")}{num("recountUnit", "Hitung ulang jika selisih (unit)")}
            <div className="grid grid-cols-3 items-center gap-2"><Label>Cut-off kirim</Label><Input className="col-span-2" type="time" value={st.cutoff} disabled={!a.canDo} onChange={(e) => setSt({ ...st, cutoff: e.target.value })} /></div>
            <div className="flex items-center justify-between pt-1"><Label>Wajib MFA untuk Admin sistem</Label><Switch checked={st.mfaAdmin} disabled={!a.canDo} onCheckedChange={(v) => setSt({ ...st, mfaAdmin: !!v })} /></div>
            <Button disabled={!a.canDo} onClick={() => act().updateSettings(st)}>Simpan</Button>
            {!a.canDo && <p className="text-xs text-muted-foreground">Hanya Admin sistem / IT yang dapat mengubah pengaturan.</p>}
          </CardContent></Card>
        </div></TabsContent>
      </Tabs>
    </>
  )
}
