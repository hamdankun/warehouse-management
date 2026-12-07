"use client"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"
import { commodityDocs } from "@/lib/cargo"
import { COMMODITY_LABEL, ZONES, defaultZone, type Commodity } from "@/lib/cargo-types"
import { fmtDT } from "@/lib/clock"
import { useWms } from "@/lib/store"

const T = ({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) => (
  <Card><CardContent><Table><TableHeader><TableRow>{head.map((h) => <TableHead key={h}>{h}</TableHead>)}</TableRow></TableHeader>
    <TableBody>{rows.map((r, i) => <TableRow key={i}>{r.map((c, k) => <TableCell key={k}>{c}</TableCell>)}</TableRow>)}</TableBody></Table></CardContent></Card>
)
export default function MasterDataPage() {
  const flights = useWms((s) => s.flights); const awbs = useWms((s) => s.awbs)
  const agen = [...new Set(awbs.map((a) => a.agen))].map((n) => [n, awbs.filter((a) => a.agen === n).length])
  return (
    <>
      <PageHeader title="Master data" desc="Referensi kargo udara. Penerbangan, agen, dan AWB bersumber dari CargoFlash; komoditas dan zona diatur di terminal." />
      <Tabs defaultValue="flight">
        <TabsList><TabsTrigger value="flight">Penerbangan</TabsTrigger><TabsTrigger value="agen">Agen / forwarder</TabsTrigger><TabsTrigger value="kom">Komoditas & dokumen</TabsTrigger><TabsTrigger value="zona">Zona</TabsTrigger></TabsList>
        <TabsContent value="flight"><T head={["Kode", "Rute", "Berangkat", "Cut-off", "Status"]} rows={flights.map((f) => [f.kode, `${f.asal} → ${f.tujuan}`, fmtDT(f.berangkat), fmtDT(f.cutoff), <StatusBadge key={f.kode} status={f.status} />])} /></TabsContent>
        <TabsContent value="agen"><T head={["Agen / forwarder", "Jumlah AWB"]} rows={agen} /></TabsContent>
        <TabsContent value="kom"><T head={["Kode", "Komoditas", "Zona bawaan", "Dokumen wajib"]} rows={(Object.keys(COMMODITY_LABEL) as Commodity[]).map((k) => [<Badge key={k} variant="outline">{k}</Badge>, COMMODITY_LABEL[k], defaultZone(k), commodityDocs(k).join(", ") || "-"])} /></TabsContent>
        <TabsContent value="zona"><T head={["Zona"]} rows={ZONES.map((z) => [z])} /></TabsContent>
      </Tabs>
    </>
  )
}
