"use client"
import { useState } from "react"
import { Plus, Upload } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DataTable, type Col } from "@/components/wms/data-table"
import { Field, FormDialog } from "@/components/wms/form"
import { ItemForm, LocationForm, PartnerForm } from "@/components/wms/forms"
import { ImportDialog } from "@/components/wms/import-dialog"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { useAccess } from "@/lib/role"
import { partnerRule } from "@/lib/seed"
import { useWms } from "@/lib/store"
import type { Item, Location, Partner } from "@/lib/types"

export default function MasterPage() {
  const { items, locations, partners, stock } = useWms(); const a = useWms.getState
  const [tab, setTab] = useState("barang"); const [imp, setImp] = useState(false)
  const [fi, setFi] = useState<Item | "new" | null>(null); const [fl, setFl] = useState<Location | "new" | null>(null); const [fp, setFp] = useState<Partner | "new" | null>(null)
  const [lock, setLock] = useState<Location | null>(null); const [why, setWhy] = useState("")
  const m = useAccess("Kelola master data"); const impA = useAccess("Impor data massal")
  const used = (l: Location) => stock.filter((r) => r.lokasi === l.kode).reduce((s, r) => s + r.qty, 0)

  const itemCols: Col<Item>[] = [
    { id: "sku", header: "SKU", sort: (r) => r.sku, cell: (r) => <span className="font-mono text-xs">{r.sku}</span> },
    { id: "nama", header: "Nama", sort: (r) => r.nama, cell: (r) => <><div>{r.nama}</div><div className="text-xs text-muted-foreground">{r.merek} · {r.uoms.map((u) => u.barcode).filter(Boolean).join(", ") || "tanpa barcode"}</div></> },
    { id: "kat", header: "Kategori", sort: (r) => r.kategori, cell: (r) => r.kategori },
    { id: "uom", header: "UOM", cell: (r) => r.uoms.map((u) => (u.faktor > 1 ? `${u.uom}=${u.faktor}` : u.uom)).join(" · "), csv: (r) => r.uom },
    { id: "kon", header: "Kontrol", cell: (r) => <span className="space-x-1">{r.lot && <Badge variant="outline">Lot</Badge>}{r.exp && <Badge variant="outline">Exp</Badge>}{r.serial && <Badge variant="outline">Serial</Badge>}{r.bahaya && <Badge variant="destructive">B3</Badge>}{!r.lot && !r.exp && !r.serial && "-"}</span>, csv: (r) => [r.lot && "Lot", r.exp && "Exp", r.serial && "Serial"].filter(Boolean).join("/") },
    { id: "at", header: "Ambil", sort: (r) => r.aturan, cell: (r) => r.aturan },
    { id: "min", header: "Min/Max", cell: (r) => `${r.min}/${r.max}`, csv: (r) => `${r.min}/${r.max}` },
    { id: "st", header: "Status", sort: (r) => (r.aktif ? 0 : 1), cell: (r) => <StatusBadge status={r.aktif ? "Aktif" : "Nonaktif"} tone={r.aktif ? "green" : "gray"} />, csv: (r) => (r.aktif ? "Aktif" : "Nonaktif") },
    { id: "ac", header: "", cell: (r) => <span className="flex gap-1"><Button size="sm" variant="outline" disabled={!m.canDo} onClick={() => setFi(r)}>Ubah</Button><Button size="sm" variant="ghost" disabled={!m.canDo} onClick={() => a().toggleItem(r.sku)}>{r.aktif ? "Nonaktifkan" : "Aktifkan"}</Button></span> },
  ]
  const locCols: Col<Location>[] = [
    { id: "k", header: "Kode", sort: (r) => r.kode, cell: (r) => <span className="font-mono text-xs">{r.kode}</span> },
    { id: "z", header: "Zona", sort: (r) => r.zona, cell: (r) => r.zona },
    { id: "t", header: "Tipe", sort: (r) => r.tipe, cell: (r) => r.tipe },
    { id: "u", header: "Urutan picking", sort: (r) => r.urutan, cell: (r) => r.urutan },
    { id: "kp", header: "Kapasitas", cell: (r) => `${r.kapUnit} unit · ${r.kapBerat}`, csv: (r) => r.kapUnit },
    { id: "o", header: "Terisi", className: "w-44", sort: (r) => used(r) / r.kapUnit, csv: (r) => used(r), cell: (r) => { const p = Math.min(100, Math.round((used(r) / r.kapUnit) * 100)); return <div className="flex items-center gap-2"><Progress value={p} /><span className="w-9 text-xs">{p}%</span></div> } },
    { id: "s", header: "Status", cell: (r) => (!r.aktif ? <StatusBadge status="Nonaktif" tone="gray" /> : r.terkunci ? <StatusBadge status="Terkunci" tone="red" /> : <StatusBadge status="Aktif" tone="green" />), csv: (r) => (r.terkunci ? "Terkunci" : r.aktif ? "Aktif" : "Nonaktif") },
    { id: "ac", header: "", cell: (r) => <span className="flex gap-1"><Button size="sm" variant="outline" disabled={!m.canDo} onClick={() => setFl(r)}>Ubah</Button><Button size="sm" variant="ghost" disabled={!m.canDo} onClick={() => (r.terkunci ? a().toggleLocation(r.kode, "terkunci") : setLock(r))}>{r.terkunci ? "Buka kunci" : "Kunci"}</Button><Button size="sm" variant="ghost" disabled={!m.canDo} onClick={() => a().toggleLocation(r.kode, "aktif")}>{r.aktif ? "Nonaktifkan" : "Aktifkan"}</Button></span> },
  ]
  const parCols: Col<Partner>[] = [
    { id: "k", header: "Kode", sort: (r) => r.kode, cell: (r) => <span className="font-mono text-xs">{r.kode}</span> },
    { id: "n", header: "Nama", sort: (r) => r.nama, cell: (r) => r.nama },
    { id: "t", header: "Tipe", sort: (r) => r.tipe, cell: (r) => <Badge variant="secondary">{r.tipe}</Badge> },
    { id: "c", header: "Kontak", cell: (r) => r.kontak, csv: (r) => r.kontak },
    { id: "ko", header: "Kota", sort: (r) => r.kota, cell: (r) => r.kota },
    { id: "a", header: "Aturan khusus", cell: (r) => partnerRule(r), csv: (r) => partnerRule(r) },
    { id: "s", header: "Status", cell: (r) => <StatusBadge status={r.aktif ? "Aktif" : "Nonaktif"} tone={r.aktif ? "green" : "gray"} />, csv: (r) => (r.aktif ? "Aktif" : "Nonaktif") },
    { id: "ac", header: "", cell: (r) => <span className="flex gap-1"><Button size="sm" variant="outline" disabled={!m.canDo} onClick={() => setFp(r)}>Ubah</Button><Button size="sm" variant="ghost" disabled={!m.canDo} onClick={() => a().togglePartner(r.kode)}>{r.aktif ? "Nonaktifkan" : "Aktifkan"}</Button></span> },
  ]
  return (
    <>
      <PageHeader title="Master data" desc="Barang, lokasi, dan partner. Data bertransaksi dinonaktifkan, tidak dihapus. Perubahan tercatat di audit trail." ref_="W-02, FR-MD-01…13">
        <Button variant="outline" disabled={!impA.canDo} onClick={() => setImp(true)}><Upload />Impor Excel/CSV</Button>
        <Button disabled={!m.canDo} onClick={() => (tab === "barang" ? setFi("new") : tab === "lokasi" ? setFl("new") : setFp("new"))}><Plus />{{ barang: "Tambah barang", lokasi: "Tambah lokasi", partner: "Tambah partner" }[tab]}</Button>
      </PageHeader>
      {fi && <ItemForm item={fi === "new" ? undefined : fi} onClose={() => setFi(null)} />}
      {fl && <LocationForm loc={fl === "new" ? undefined : fl} onClose={() => setFl(null)} />}
      {fp && <PartnerForm partner={fp === "new" ? undefined : fp} onClose={() => setFp(null)} />}
      {imp && <ImportDialog onClose={() => setImp(false)} />}
      {lock && <FormDialog title={`Kunci lokasi ${lock.kode}`} desc="Lokasi terkunci tidak dapat dipakai putaway/alokasi." onClose={() => setLock(null)} onSubmit={() => { if (!why.trim()) return; a().toggleLocation(lock.kode, "terkunci"); useWms.setState((s) => { const l = s.locations.find((x) => x.kode === lock.kode); if (l) l.alasanKunci = why }); setLock(null); setWhy("") }}><Field label="Alasan"><Input value={why} onChange={(e) => setWhy(e.target.value)} /></Field></FormDialog>}
      <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
        <TabsList><TabsTrigger value="barang">Barang (SKU)</TabsTrigger><TabsTrigger value="lokasi">Lokasi</TabsTrigger><TabsTrigger value="partner">Partner</TabsTrigger></TabsList>
        <TabsContent value="barang"><DataTable rows={items} cols={itemCols} search={(r) => `${r.sku} ${r.nama} ${r.merek} ${r.uoms.map((u) => u.barcode).join(" ")}`} exportName="master-barang" /></TabsContent>
        <TabsContent value="lokasi"><DataTable rows={locations} cols={locCols} search={(r) => `${r.kode} ${r.zona} ${r.tipe}`} exportName="master-lokasi" /></TabsContent>
        <TabsContent value="partner"><DataTable rows={partners} cols={parCols} search={(r) => `${r.kode} ${r.nama} ${r.kota}`} exportName="master-partner" /></TabsContent>
      </Tabs>
    </>
  )
}
