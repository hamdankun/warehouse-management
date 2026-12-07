"use client"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DataTable, type Col } from "@/components/wms/data-table"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { weightDelta } from "@/lib/cargo"
import { dwell, inWarehouse } from "@/lib/cargo-board"
import type { Awb, CargoException } from "@/lib/cargo-types"
import { fmtDT } from "@/lib/clock"
import { useNow } from "@/hooks/use-now"
import { useWms } from "@/lib/store"

export default function LaporanPage() {
  const awbs = useWms((s) => s.awbs); const exc = useWms((s) => s.exceptions); const st = useWms((s) => s.settings); const now = useNow()
  const sel = awbs.filter((a) => a.pieces.length).map((a) => ({ a, w: weightDelta(a.beratDeklarasi, a.pieces, st.divisorVol) }))
  const stay = awbs.filter(inWarehouse).map((a) => ({ a, d: dwell(a, now, st.freeJam, st.tarifSimpanKgHari) }))
  const rel = awbs.filter((a) => a.rilis)
  const cSel: Col<(typeof sel)[number]>[] = [
    { id: "a", header: "AWB", cell: (r) => r.a.no, sort: (r) => r.a.no }, { id: "d", header: "Deklarasi (kg)", cell: (r) => r.a.beratDeklarasi, csv: (r) => r.a.beratDeklarasi },
    { id: "t", header: "Tertagih (kg)", cell: (r) => r.w.chargeableKg, sort: (r) => r.w.chargeableKg }, { id: "s", header: "Selisih (kg)", cell: (r) => r.w.deltaKg, sort: (r) => r.w.deltaKg },
    { id: "k", header: "Terkirim (kg)", cell: (r) => r.a.selisihTerkirim ?? "-", csv: (r) => r.a.selisihTerkirim ?? "" },
  ]
  const cStay: Col<(typeof stay)[number]>[] = [
    { id: "a", header: "AWB", cell: (r) => r.a.no, sort: (r) => r.a.no }, { id: "h", header: "Lama simpan (jam)", cell: (r) => r.d.hours.toFixed(1), sort: (r) => r.d.hours },
    { id: "f", header: "Sisa gratis (jam)", cell: (r) => r.d.freeLeft.toFixed(1), sort: (r) => r.d.freeLeft }, { id: "c", header: "Biaya (Rp)", cell: (r) => r.d.charge.toLocaleString("id-ID"), sort: (r) => r.d.charge, csv: (r) => r.d.charge },
  ]
  const cExc: Col<CargoException>[] = [
    { id: "i", header: "ID", cell: (r) => r.id, sort: (r) => r.id }, { id: "a", header: "AWB", cell: (r) => r.awb }, { id: "j", header: "Jenis", cell: (r) => r.jenis, sort: (r) => r.jenis },
    { id: "s", header: "Status", cell: (r) => <StatusBadge status={r.status} />, csv: (r) => r.status }, { id: "w", header: "Dibuka", cell: (r) => fmtDT(r.dibuka), csv: (r) => r.dibuka },
  ]
  const cRel: Col<Awb>[] = [
    { id: "a", header: "AWB", cell: (r) => r.no, sort: (r) => r.no }, { id: "p", header: "Penerima", cell: (r) => r.rilis!.penerima, csv: (r) => r.rilis!.penerima },
    { id: "w", header: "Waktu", cell: (r) => fmtDT(r.rilis!.waktu), csv: (r) => r.rilis!.waktu }, { id: "b", header: "Biaya simpan (Rp)", cell: (r) => r.rilis!.biayaSimpan.toLocaleString("id-ID"), csv: (r) => r.rilis!.biayaSimpan },
  ]
  return (
    <>
      <PageHeader title="Laporan" desc="Selisih berat, lama simpan, kejadian, dan serah terima. Semua dapat diekspor ke CSV." />
      <Tabs defaultValue="sel">
        <TabsList><TabsTrigger value="sel">Selisih berat</TabsTrigger><TabsTrigger value="stay">Lama simpan</TabsTrigger><TabsTrigger value="exc">Kejadian</TabsTrigger><TabsTrigger value="rel">Serah terima</TabsTrigger></TabsList>
        <TabsContent value="sel"><DataTable rows={sel} cols={cSel} exportName="laporan-selisih-berat" /></TabsContent>
        <TabsContent value="stay"><DataTable rows={stay} cols={cStay} exportName="laporan-lama-simpan" /></TabsContent>
        <TabsContent value="exc"><DataTable rows={exc} cols={cExc} exportName="laporan-kejadian" /></TabsContent>
        <TabsContent value="rel"><DataTable rows={rel} cols={cRel} exportName="laporan-serah-terima" empty="Belum ada kargo yang dirilis" /></TabsContent>
      </Tabs>
    </>
  )
}
