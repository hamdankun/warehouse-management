"use client"
import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Field, FormDialog, LinesEditor, Pick, emptyLine, validateLines, type FormLine } from "@/components/wms/form"
import { today } from "@/lib/form-utils"
import { partnerRule } from "@/lib/seed"
import { useWms } from "@/lib/store"
import type { Item, Location, Partner } from "@/lib/types"

type Errs = Record<string, string>
const opts = (a: string[]) => a.map((x) => ({ value: x, label: x }))
const partnerOpts = (list: Partner[], tipe: string) => list.filter((p) => p.tipe === tipe && p.aktif).map((p) => ({ value: p.kode, label: `${p.nama} (${p.kode})` }))
const A = () => useWms.getState()

/* ---------- ASN / PO manual (FR-IN-01) ---------- */
export function AsnForm({ onClose }: { onClose: () => void }) {
  const partners = useWms((s) => s.partners)
  const [sup, setSup] = useState(""); const [ref, setRef] = useState(""); const [eta, setEta] = useState(today())
  const [lines, setLines] = useState<FormLine[]>([emptyLine()]); const [e, setE] = useState<Errs>({})
  function submit() {
    const er: Errs = {}
    if (!sup) er.sup = "Pilih supplier."
    if (!eta) er.eta = "Tanggal tiba wajib diisi."
    const le = validateLines(lines); if (le) er.lines = le
    setE(er); if (Object.keys(er).length) return
    if (A().createInbound({ supplier: partners.find((p) => p.kode === sup)!.nama, ref: ref.trim(), eta, baris: lines.map((l) => ({ sku: l.sku, qty: Number(l.qty) })) })) onClose()
  }
  return (
    <FormDialog title="ASN / PO manual" desc="Nomor dokumen dibuat otomatis, unik dan berurutan (BR-20)." onClose={onClose} onSubmit={submit} wide>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Supplier" error={e.sup} className="sm:col-span-2"><Pick value={sup} onChange={setSup} options={partnerOpts(partners, "Supplier")} placeholder="Pilih supplier" /></Field>
        <Field label="Referensi PO (opsional)"><Input value={ref} onChange={(x) => setRef(x.target.value)} placeholder="PO-2026-…" /></Field>
        <Field label="Tanggal tiba" error={e.eta}><Input type="date" value={eta} onChange={(x) => setEta(x.target.value)} /></Field>
      </div>
      <LinesEditor lines={lines} onChange={setLines} error={e.lines} />
    </FormDialog>
  )
}

/* ---------- Order keluar manual (FR-OUT-01/03) ---------- */
export function OrderForm({ onClose }: { onClose: () => void }) {
  const partners = useWms((s) => s.partners)
  const [cust, setCust] = useState(""); const [prio, setPrio] = useState("Normal"); const [butuh, setButuh] = useState(today()); const [tunggu, setTunggu] = useState(false)
  const [lines, setLines] = useState<FormLine[]>([emptyLine()]); const [e, setE] = useState<Errs>({})
  const p = partners.find((x) => x.kode === cust)
  function submit() {
    const er: Errs = {}
    if (!cust) er.cust = "Pilih pelanggan."
    if (!butuh) er.butuh = "Tanggal butuh wajib diisi."
    const le = validateLines(lines); if (le) er.lines = le
    setE(er); if (Object.keys(er).length) return
    if (A().createOutbound({ pelanggan: p!.nama, prioritas: prio as "Normal" | "Tinggi", butuh, tungguLengkap: tunggu, baris: lines.map((l) => ({ sku: l.sku, qty: Number(l.qty) })) })) onClose()
  }
  return (
    <FormDialog title="Order keluar manual" desc="Alokasi stok dilakukan setelah order disimpan." onClose={onClose} onSubmit={submit} wide>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Pelanggan" error={e.cust} hint={p ? `Kirim ke ${p.kota} · Aturan: ${partnerRule(p)}` : undefined} className="sm:col-span-2"><Pick value={cust} onChange={(v) => { setCust(v); setTunggu(!!partners.find((x) => x.kode === v)?.tungguLengkap) }} options={partnerOpts(partners, "Pelanggan")} placeholder="Pilih pelanggan" /></Field>
        <Field label="Prioritas"><Pick value={prio} onChange={setPrio} options={opts(["Normal", "Tinggi"])} /></Field>
        <Field label="Tanggal butuh" error={e.butuh}><Input type="date" value={butuh} onChange={(x) => setButuh(x.target.value)} /></Field>
        <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" className="size-4 accent-primary" checked={tunggu} onChange={(x) => setTunggu(x.target.checked)} />Tunggu lengkap (tidak kirim sebagian) — default dari pelanggan, bisa diubah per order</label>
      </div>
      <LinesEditor lines={lines} onChange={setLines} error={e.lines} />
    </FormDialog>
  )
}

/* ---------- RMA (FR-RET-01) ---------- */
const RMA_REASONS = ["Kemasan rusak", "Tidak menyala (DOA)", "Salah kirim", "Kelebihan kirim", "Lainnya"]
export function RmaForm({ onClose }: { onClose: () => void }) {
  const shipped = useWms((s) => s.outbound).filter((o) => ["Dikirim", "Selesai"].includes(o.status))
  const [ref, setRef] = useState(""); const [sku, setSku] = useState(""); const [qty, setQty] = useState(""); const [why, setWhy] = useState(""); const [note, setNote] = useState(""); const [e, setE] = useState<Errs>({})
  const order = shipped.find((o) => o.id === ref); const line = order?.baris.find((b) => b.sku === sku)
  function submit() {
    const er: Errs = {}
    if (!ref) er.ref = "Pilih order asal — retur tanpa referensi hanya oleh admin dengan alasan."
    if (!sku) er.sku = "Pilih SKU."
    if (!(Number(qty) > 0)) er.qty = "Jumlah harus lebih dari 0."
    else if (line && Number(qty) > line.dikirim) er.qty = `Melebihi jumlah dikirim (${line.dikirim}).`
    if (!why) er.why = "Pilih alasan."
    if (why === "Lainnya" && !note.trim()) er.why = "Jelaskan alasan lainnya."
    setE(er); if (Object.keys(er).length) return
    if (A().createRma({ ref, sku, qty: Number(qty), alasan: why === "Lainnya" ? note.trim() : why })) onClose()
  }
  return (
    <FormDialog title="Buat RMA (retur pelanggan)" onClose={onClose} onSubmit={submit}>
      <Field label="Order asal" error={e.ref} hint={order?.pelanggan}><Pick value={ref} onChange={(v) => { setRef(v); setSku("") }} options={shipped.map((o) => ({ value: o.id, label: `${o.id} — ${o.pelanggan}` }))} placeholder="Pilih order terkirim" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="SKU" error={e.sku}><Pick value={sku} onChange={setSku} disabled={!order} options={(order?.baris ?? []).map((b) => ({ value: b.sku, label: `${b.sku} (dikirim ${b.dikirim})` }))} placeholder="Pilih SKU" /></Field>
        <Field label="Jumlah retur" error={e.qty}><Input type="number" min={1} value={qty} onChange={(x) => setQty(x.target.value)} /></Field>
      </div>
      <Field label="Alasan" error={e.why}><Pick value={why} onChange={setWhy} options={opts(RMA_REASONS)} placeholder="Pilih alasan" /></Field>
      {why === "Lainnya" && <Field label="Keterangan"><Textarea value={note} onChange={(x) => setNote(x.target.value)} /></Field>}
    </FormDialog>
  )
}

/* ---------- Pengajuan penyesuaian stok (FR-INV-05, BR-11) ---------- */
export function AdjustForm({ onClose, presetRow }: { onClose: () => void; presetRow?: string }) {
  const stock = useWms((s) => s.stock).filter((r) => r.status !== "Dialokasikan"); const st = useWms((s) => s.settings)
  const [row, setRow] = useState(presetRow ?? ""); const [after, setAfter] = useState(""); const [why, setWhy] = useState(""); const [e, setE] = useState<Errs>({})
  const s = stock.find((x) => x.id === row); const diff = s && after !== "" ? Number(after) - s.qty : null
  const level = s && diff !== null ? (Math.abs(diff) <= st.ambangUnit || (Math.abs(diff) / s.qty) * 100 <= st.ambangPct ? "Supervisor" : "Manajer") : null
  function submit() {
    const er: Errs = {}
    if (!s) er.row = "Pilih stok."
    if (after === "") er.after = "Isi jumlah baru."
    else if (Number(after) < 0) er.after = "Stok tidak boleh negatif (BR-01)."
    else if (diff === 0) er.after = "Jumlah sama dengan saldo — tidak ada selisih."
    if (!why.trim()) er.why = "Alasan wajib diisi."
    setE(er); if (Object.keys(er).length) return
    if (A().requestAdjustment({ rowId: row, sesudah: Number(after), alasan: why })) onClose()
  }
  return (
    <FormDialog title="Ajukan penyesuaian stok" desc="Stok tidak berubah sampai disetujui orang lain (BR-12)." onClose={onClose} onSubmit={submit}>
      <Field label="Stok yang disesuaikan" error={e.row}><Pick value={row} onChange={setRow} placeholder="Pilih SKU / lokasi / lot" options={stock.map((x) => ({ value: x.id, label: `${x.sku} · ${x.lokasi}${x.lot !== "-" ? ` · ${x.lot}` : ""} · ${x.status} · saldo ${x.qty}` }))} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Saldo sistem"><Input value={s?.qty ?? ""} disabled /></Field>
        <Field label="Jumlah hasil (baru)" error={e.after}><Input type="number" min={0} value={after} onChange={(x) => setAfter(x.target.value)} /></Field>
      </div>
      {diff !== null && <p className="rounded-md bg-muted px-3 py-2 text-sm">Selisih <b className={diff < 0 ? "text-red-600" : "text-emerald-700"}>{diff > 0 ? "+" : ""}{diff}</b> · disetujui oleh <b>{level}</b> (ambang {st.ambangUnit} unit / {st.ambangPct}%)</p>}
      <Field label="Alasan" error={e.why}><Textarea value={why} onChange={(x) => setWhy(x.target.value)} placeholder="Mis. barang rusak ditemukan saat picking" /></Field>
    </FormDialog>
  )
}

/* ---------- Tugas hitung (FR-CC-01) ---------- */
export function CountForm({ onClose }: { onClose: () => void }) {
  const locations = useWms((s) => s.locations); const items = useWms((s) => s.items); const users = useWms((s) => s.users)
  const [scope, setScope] = useState("Lokasi"); const [target, setTarget] = useState(""); const [jadwal, setJadwal] = useState("Sekali"); const [staff, setStaff] = useState(""); const [e, setE] = useState<Errs>({})
  const zones = [...new Set(locations.map((l) => l.zona))]
  const targets = scope === "Lokasi" ? locations.map((l) => l.kode) : scope === "SKU" ? items.map((i) => i.sku) : scope === "Zona" ? zones : []
  function submit() {
    if (scope !== "Acak" && !target) return setE({ target: `Pilih ${scope.toLowerCase()}.` })
    const stockLoc = useWms.getState().stock
    const lokasi = scope === "Lokasi" ? [target] : scope === "Zona" ? locations.filter((l) => l.zona === target).map((l) => l.kode) : scope === "SKU" ? [...new Set(stockLoc.filter((r) => r.sku === target).map((r) => r.lokasi))] : locations.filter((l) => ["Pick face", "Simpan"].includes(l.tipe)).slice(0, 3).map((l) => l.kode)
    if (A().createCount({ lingkup: scope === "Acak" ? "Sampel acak" : `${scope} ${target}`, lokasi, jenis: "Cycle count (manual)", jadwal, petugas: staff })) onClose()
  }
  return (
    <FormDialog title="Buat tugas hitung" desc="Hitung buta: petugas tidak melihat jumlah sistem." onClose={onClose} onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Berdasarkan"><Pick value={scope} onChange={(v) => { setScope(v); setTarget("") }} options={opts(["Lokasi", "SKU", "Zona", "Acak"])} /></Field>
        <Field label={scope === "Acak" ? "Target" : scope} error={e.target}><Pick value={target} onChange={setTarget} options={opts(targets)} disabled={scope === "Acak"} placeholder={scope === "Acak" ? "Dipilih sistem" : "Pilih…"} /></Field>
        <Field label="Jadwal berulang"><Pick value={jadwal} onChange={setJadwal} options={opts(["Sekali", "Harian", "Mingguan", "Bulanan"])} /></Field>
        <Field label="Petugas (opsional)" hint="Hitung ulang harus oleh petugas lain."><Pick value={staff} onChange={setStaff} options={opts(users.filter((u) => u.peran === "Operator" && u.status === "Aktif").map((u) => u.nama.split(" ")[0]))} placeholder="Belum ditentukan" /></Field>
      </div>
    </FormDialog>
  )
}

/* ---------- Master data: barang (FR-MD-01…04, 11, 12) ---------- */
const ZONES = ["Zona A (Pick)", "Zona B (Cadangan)"]
export function ItemForm({ item, onClose }: { item?: Item; onClose: () => void }) {
  const transacted = useWms((s) => (item ? s.tx.some((t) => t.sku === item.sku) : false))
  const [f, setF] = useState(() => item ? { ...item, uoms: item.uoms.map((u) => ({ ...u })) } : { sku: "", nama: "", kategori: "", merek: "", uom: "PCS", uoms: [{ uom: "PCS", faktor: 1, barcode: "" }], lot: false, exp: false, serial: false, minUmurPct: 0, aturan: "FIFO" as Item["aturan"], min: 0, max: 0, toleransi: 0, abc: "B" as Item["abc"], zonaIzin: ZONES, bahaya: false, berat: 1, panjang: 0, lebar: 0, tinggi: 0, aktif: true })
  const [e, setE] = useState<Errs>({})
  const set = (p: Partial<Item>) => setF({ ...f, ...p })
  const setUom = (i: number, p: Partial<Item["uoms"][number]>) => set({ uoms: f.uoms.map((u, k) => (k === i ? { ...u, ...p } : u)) })
  const n = (k: keyof Item, label: string, w?: string) => <Field label={label} className={w}><Input type="number" min={0} step="any" value={String(f[k] ?? 0)} onChange={(x) => set({ [k]: Number(x.target.value) } as never)} /></Field>
  function submit() {
    const er: Errs = {}; const sku = f.sku.trim().toUpperCase()
    if (!sku) er.sku = "Kode SKU wajib."
    if (!f.nama.trim()) er.nama = "Nama wajib."
    if (!f.kategori.trim()) er.kategori = "Kategori wajib."
    if (f.exp && !f.lot) er.exp = "Barang berkedaluwarsa wajib dikontrol lot."
    if (f.uoms.some((u) => !(u.faktor > 0))) er.uoms = "Faktor konversi harus lebih dari 0."
    if (f.uoms[0].faktor !== 1) er.uoms = "Satuan pertama adalah satuan dasar (faktor 1)."
    if (new Set(f.uoms.map((u) => u.uom.toUpperCase())).size !== f.uoms.length) er.uoms = "Satuan ganda."
    setE(er); if (Object.keys(er).length) return
    const data: Item = { ...f, sku, nama: f.nama.trim(), kategori: f.kategori.trim(), merek: f.merek.trim() || "-", uom: f.uoms[0].uom.toUpperCase(), uoms: f.uoms.map((u) => ({ ...u, uom: u.uom.toUpperCase(), barcode: u.barcode.trim() })), aturan: f.exp ? "FEFO" : f.aturan }
    if (item ? A().updateItem(item.sku, data) : A().addItem(data)) onClose()
  }
  return (
    <FormDialog title={item ? `Ubah barang ${item.sku}` : "Tambah barang (SKU)"} desc={transacted ? "SKU ini sudah bertransaksi — kodenya tidak dapat diubah (FR-MD-01)." : "Kode SKU tidak dapat diubah setelah ada transaksi."} onClose={onClose} onSubmit={submit} wide>
      <Tabs defaultValue="umum">
        <TabsList><TabsTrigger value="umum">Umum & kontrol</TabsTrigger><TabsTrigger value="uom">Satuan & barcode</TabsTrigger><TabsTrigger value="simpan">Dimensi & aturan simpan</TabsTrigger></TabsList>
        <TabsContent value="umum" className="mt-3 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Kode SKU" error={e.sku}><Input value={f.sku} disabled={transacted || !!item} onChange={(x) => set({ sku: x.target.value })} placeholder="TLK-XXX-011" /></Field>
            <Field label="Nama" error={e.nama}><Input value={f.nama} onChange={(x) => set({ nama: x.target.value })} /></Field>
            <Field label="Kategori" error={e.kategori}><Input value={f.kategori} onChange={(x) => set({ kategori: x.target.value })} /></Field>
            <Field label="Merek"><Input value={f.merek} onChange={(x) => set({ merek: x.target.value })} /></Field>
            <Field label="Aturan ambil" hint={f.exp ? "Barang berkedaluwarsa otomatis FEFO" : undefined}><Pick value={f.exp ? "FEFO" : f.aturan} onChange={(v) => set({ aturan: v as Item["aturan"] })} disabled={f.exp} options={opts(["FIFO", "FEFO", "LIFO"])} /></Field>
            <Field label="Kelas ABC"><Pick value={f.abc} onChange={(v) => set({ abc: v as Item["abc"] })} options={opts(["A", "B", "C"])} /></Field>
            {n("min", "Stok minimum")}{n("max", "Stok maksimum")}{n("toleransi", "Toleransi terima (%)")}{n("minUmurPct", "Sisa umur simpan min. saat terima (%)")}
          </div>
          <div className="space-y-1.5"><div className="flex flex-wrap gap-4 text-sm">{([["lot", "Wajib lot"], ["exp", "Wajib kedaluwarsa"], ["serial", "Wajib serial"]] as const).map(([k, l]) => <label key={k} className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-primary" checked={f[k]} onChange={(x) => set({ [k]: x.target.checked })} />{l}</label>)}</div>{e.exp && <p className="text-xs text-destructive">{e.exp}</p>}</div>
        </TabsContent>
        <TabsContent value="uom" className="mt-3 space-y-2">
          <p className="text-xs text-muted-foreground">Stok selalu disimpan dalam satuan dasar (baris pertama, faktor 1). Contoh: 1 BOX = 12 PCS → input 2 BOX tersimpan 24 PCS (FR-MD-02). Satu SKU boleh punya banyak barcode (FR-MD-04).</p>
          {f.uoms.map((u, i) => (
            <div key={i} className="grid grid-cols-[6rem_6rem_1fr_2.25rem] gap-2">
              <Input placeholder="Satuan" value={u.uom} onChange={(x) => setUom(i, { uom: x.target.value })} />
              <Input type="number" min={1} placeholder="Faktor" value={u.faktor} disabled={i === 0} onChange={(x) => setUom(i, { faktor: Number(x.target.value) })} />
              <Input placeholder="Barcode GTIN/EAN" inputMode="numeric" value={u.barcode} onChange={(x) => setUom(i, { barcode: x.target.value })} />
              <Button type="button" size="icon" variant="ghost" aria-label="Hapus satuan" disabled={i === 0} onClick={() => set({ uoms: f.uoms.filter((_, k) => k !== i) })}><Trash2 className="size-4" /></Button>
            </div>
          ))}
          <Button type="button" size="sm" variant="outline" onClick={() => set({ uoms: [...f.uoms, { uom: "", faktor: 1, barcode: "" }] })}><Plus />Tambah satuan</Button>
          {e.uoms && <p className="text-xs text-destructive">{e.uoms}</p>}
        </TabsContent>
        <TabsContent value="simpan" className="mt-3 space-y-4">
          <div className="grid gap-4 sm:grid-cols-4">{n("berat", "Berat (kg)")}{n("panjang", "Panjang (cm)")}{n("lebar", "Lebar (cm)")}{n("tinggi", "Tinggi (cm)")}</div>
          <div className="space-y-1.5"><div className="text-sm font-medium">Zona yang diizinkan</div><div className="flex flex-wrap gap-4 text-sm">{ZONES.map((z) => <label key={z} className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-primary" checked={f.zonaIzin.includes(z)} onChange={(x) => set({ zonaIzin: x.target.checked ? [...f.zonaIzin, z] : f.zonaIzin.filter((k) => k !== z) })} />{z}</label>)}</div></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={f.bahaya} onChange={(x) => set({ bahaya: x.target.checked })} />Barang berbahaya — putaway ke zona tidak diizinkan ditolak (FR-MD-12)</label>
        </TabsContent>
      </Tabs>
    </FormDialog>
  )
}

export function LocationForm({ loc, onClose }: { loc?: Location; onClose: () => void }) {
  const [f, setF] = useState({ kode: loc?.kode ?? "", zona: loc?.zona ?? "", tipe: loc?.tipe ?? "Simpan", urutan: String(loc?.urutan ?? ""), kapBerat: loc?.kapBerat ?? "", kapUnit: String(loc?.kapUnit ?? "") })
  const [e, setE] = useState<Errs>({}); const set = (p: Partial<typeof f>) => setF({ ...f, ...p })
  function submit() {
    const er: Errs = {}; const kode = f.kode.trim().toUpperCase()
    if (!kode) er.kode = "Kode lokasi wajib."
    if (!f.zona.trim()) er.zona = "Zona wajib."
    if (!(Number(f.urutan) > 0)) er.urutan = "Isi urutan picking."
    if (!(Number(f.kapUnit) > 0)) er.kapUnit = "Isi kapasitas (unit)."
    setE(er); if (Object.keys(er).length) return
    const data = { zona: f.zona.trim(), tipe: f.tipe, urutan: Number(f.urutan), kapBerat: f.kapBerat.trim() || "-", kapUnit: Number(f.kapUnit) }
    if (loc ? A().updateLocation(loc.kode, data) : A().addLocation({ kode, ...data, terkunci: false, aktif: true })) onClose()
  }
  return (
    <FormDialog title={loc ? `Ubah lokasi ${loc.kode}` : "Tambah lokasi"} onClose={onClose} onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Kode lokasi" error={e.kode} hint="Format zona-lorong-rak-level"><Input value={f.kode} disabled={!!loc} onChange={(x) => set({ kode: x.target.value })} placeholder="A-03-01-02" /></Field>
        <Field label="Zona" error={e.zona}><Input value={f.zona} onChange={(x) => set({ zona: x.target.value })} placeholder="Zona A (Pick)" /></Field>
        <Field label="Tipe"><Pick value={f.tipe} onChange={(v) => set({ tipe: v })} options={opts(["Penerimaan", "Simpan", "Pick face", "Staging", "Karantina", "Retur", "Rusak", "Pengiriman"])} /></Field>
        <Field label="Urutan picking" error={e.urutan}><Input type="number" min={1} value={f.urutan} onChange={(x) => set({ urutan: x.target.value })} /></Field>
        <Field label="Kapasitas berat"><Input value={f.kapBerat} onChange={(x) => set({ kapBerat: x.target.value })} placeholder="500 kg" /></Field>
        <Field label="Kapasitas (unit)" error={e.kapUnit} hint="Putaway melebihi ini ditolak"><Input type="number" min={1} value={f.kapUnit} onChange={(x) => set({ kapUnit: x.target.value })} /></Field>
      </div>
    </FormDialog>
  )
}

export function PartnerForm({ partner, onClose }: { partner?: Partner; onClose: () => void }) {
  const [f, setF] = useState({ kode: partner?.kode ?? "", nama: partner?.nama ?? "", tipe: partner?.tipe ?? "Pelanggan", kontak: partner?.kontak ?? "", kota: partner?.kota ?? "", minUmurPct: String(partner?.minUmurPct ?? ""), tungguLengkap: !!partner?.tungguLengkap, noMixLot: !!partner?.noMixLot })
  const [e, setE] = useState<Errs>({}); const set = (p: Partial<typeof f>) => setF({ ...f, ...p })
  function submit() {
    const er: Errs = {}; const kode = f.kode.trim().toUpperCase()
    if (!kode) er.kode = "Kode wajib."
    if (!f.nama.trim()) er.nama = "Nama wajib."
    if (!f.kota.trim()) er.kota = "Kota wajib."
    setE(er); if (Object.keys(er).length) return
    const data = { nama: f.nama.trim(), tipe: f.tipe as Partner["tipe"], kontak: f.kontak.trim() || "-", kota: f.kota.trim(), minUmurPct: Number(f.minUmurPct) || undefined, tungguLengkap: f.tungguLengkap || undefined, noMixLot: f.noMixLot || undefined }
    if (partner ? A().updatePartner(partner.kode, data) : A().addPartner({ kode, ...data, aktif: true })) onClose()
  }
  return (
    <FormDialog title={partner ? `Ubah partner ${partner.kode}` : "Tambah partner"} onClose={onClose} onSubmit={submit}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Tipe"><Pick value={f.tipe} onChange={(v) => set({ tipe: v as Partner["tipe"] })} disabled={!!partner} options={opts(["Supplier", "Pelanggan", "Kurir"])} /></Field>
        <Field label="Kode" error={e.kode}><Input value={f.kode} disabled={!!partner} onChange={(x) => set({ kode: x.target.value })} placeholder="CUST-0070" /></Field>
        <Field label="Nama" error={e.nama} className="sm:col-span-2"><Input value={f.nama} onChange={(x) => set({ nama: x.target.value })} /></Field>
        <Field label="Kontak"><Input value={f.kontak} onChange={(x) => set({ kontak: x.target.value })} placeholder="Nama · telepon" /></Field>
        <Field label="Kota" error={e.kota}><Input value={f.kota} onChange={(x) => set({ kota: x.target.value })} /></Field>
      </div>
      {f.tipe === "Pelanggan" && <div className="space-y-3 rounded-lg border p-3"><div className="text-sm font-medium">Aturan khusus pelanggan (dipakai saat alokasi — BR-04)</div>
        <Field label="Sisa umur simpan minimum (%)"><Input type="number" min={0} max={100} value={f.minUmurPct} onChange={(x) => set({ minUmurPct: x.target.value })} placeholder="mis. 80" /></Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={f.tungguLengkap} onChange={(x) => set({ tungguLengkap: x.target.checked })} />Tunggu lengkap (tidak kirim sebagian)</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="size-4 accent-primary" checked={f.noMixLot} onChange={(x) => set({ noMixLot: x.target.checked })} />Lot tidak dicampur dalam satu order</label></div>}
    </FormDialog>
  )
}
