"use client"
import { DataTable, type Col } from "@/components/wms/data-table"
import { PageHeader } from "@/components/wms/page-header"
import { StatusBadge } from "@/components/wms/status-badge"

type R = { no: number; fitur: string; halaman: string; cf: string; status: "Prototype" | "Fase lanjut" }
const ROWS: R[] = [
  { no: 1, fitur: "Penerimaan kargo per koli (scan, checklist per komoditas)", halaman: "/acceptance, /mobile", cf: "Tarik AWB; kirim penerimaan", status: "Prototype" },
  { no: 2, fitur: "Penjaga kebocoran pendapatan (selisih berat)", halaman: "/weight-discrepancy", cf: "Kirim selisih ke modul CRA", status: "Prototype" },
  { no: 3, fitur: "Pemantau cut-off penerbangan dan lama simpan", halaman: "/cutoff, /", cf: "Tarik jadwal penerbangan", status: "Prototype" },
  { no: 4, fitur: "Kontrol pengeluaran dan serah terima", halaman: "/release", cf: "Kirim rilis dan biaya simpan", status: "Prototype" },
  { no: 5, fitur: "Pengelolaan kejadian dan kerusakan (berkas klaim)", halaman: "/exceptions", cf: "Kirim kejadian", status: "Prototype" },
  { no: 6, fitur: "Pembangunan dan pembongkaran ULD", halaman: "-", cf: "Pesan UCM/CPM", status: "Fase lanjut" },
  { no: 7, fitur: "Kargo khusus: barang berbahaya, rantai dingin, hewan, valuables (zona dan log suhu)", halaman: "-", cf: "Kode penanganan khusus", status: "Fase lanjut" },
  { no: 8, fitur: "Penanganan transit antarpenerbangan", halaman: "-", cf: "Data multi-leg", status: "Fase lanjut" },
]
export default function CakupanPage() {
  const cols: Col<R>[] = [
    { id: "n", header: "#", cell: (r) => r.no }, { id: "f", header: "Fitur", cell: (r) => r.fitur, csv: (r) => r.fitur },
    { id: "h", header: "Halaman", cell: (r) => <span className="font-mono text-xs">{r.halaman}</span>, csv: (r) => r.halaman }, { id: "c", header: "Interaksi CargoFlash", cell: (r) => r.cf, csv: (r) => r.cf },
    { id: "s", header: "Status", cell: (r) => <StatusBadge status={r.status} tone={r.status === "Prototype" ? "green" : "gray"} />, csv: (r) => r.status },
  ]
  return (
    <>
      <PageHeader title="Cakupan fitur" desc="Fitur yang diusulkan ke Garuda Logistics dan statusnya di prototype ini (frontend saja, data tersimpan di browser, CargoFlash disimulasikan). Rincian: USULAN-FITUR.md." />
      <DataTable rows={ROWS} cols={cols} exportName="cakupan-fitur" />
    </>
  )
}
