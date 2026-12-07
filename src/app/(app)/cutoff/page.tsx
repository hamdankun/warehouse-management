"use client"
import { Badge } from "@/components/ui/badge"
import { StatusBadge } from "@/components/wms/status-badge"
import { PageHeader } from "@/components/wms/page-header"
import { countdown, dwell, flightBoard, inWarehouse } from "@/lib/cargo-board"
import { fmtDT } from "@/lib/clock"
import { useNow } from "@/hooks/use-now"
import { useWms } from "@/lib/store"

export default function CutoffPage() {
  const awbs = useWms((s) => s.awbs); const flights = useWms((s) => s.flights); const st = useWms((s) => s.settings); const now = useNow()
  const board = flightBoard(flights, awbs, now, st.riskMenit)
  const stay = awbs.filter(inWarehouse).map((a) => ({ a, ...dwell(a, now, st.freeJam, st.tarifSimpanKgHari) })).sort((x, y) => x.freeLeft - y.freeLeft)
  return (
    <>
      <PageHeader title="Cut-off penerbangan" desc={`Pantau kesiapan kargo menuju cut-off tiap penerbangan. Berisiko bila sisa waktu ≤ ${st.riskMenit} menit dan kargo belum siap. Masa gratis simpan ${st.freeJam} jam (asumsi, dapat diatur).`} ref_="Usulan fitur 3" />
      <div className="grid gap-4 lg:grid-cols-2">
        {board.map(({ flight: f, rows, atRisk }) => (
          <div key={f.kode} className="rounded-lg border p-4">
            <div className="flex items-start justify-between gap-2">
              <div><div className="font-semibold">{f.kode} · {f.asal}→{f.tujuan}</div><div className="text-xs text-muted-foreground">Berangkat {fmtDT(f.berangkat)} · cut-off {fmtDT(f.cutoff)}</div></div>
              <div className="text-right"><div className="text-sm font-medium">{now ? countdown(now, f) : "…"}</div>{atRisk > 0 && <Badge variant="outline" className="mt-1 border-red-300 bg-red-50 text-red-800">{atRisk} AWB berisiko</Badge>}</div>
            </div>
            <div className="mt-3 divide-y text-sm">
              {rows.length === 0 && <div className="py-2 text-muted-foreground">Belum ada AWB.</div>}
              {rows.map(({ awb, state }) => <div key={awb.no} className="flex items-center justify-between gap-2 py-1.5"><span><span className="font-mono text-xs">{awb.no}</span> <span className="text-xs text-muted-foreground">{awb.komoditas} · {awb.pieces.length}/{awb.koliTotal} koli · {awb.status}</span></span><StatusBadge status={state} /></div>)}
            </div>
          </div>
        ))}
      </div>
      <h2 className="mb-2 mt-8 text-lg font-semibold">Lama simpan di gudang</h2>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-sm"><thead className="bg-muted/50 text-left"><tr><th className="p-2">AWB</th><th className="p-2">Status</th><th className="p-2">Lama simpan</th><th className="p-2">Sisa masa gratis</th><th className="p-2">Biaya simpan berjalan</th></tr></thead>
          <tbody>{stay.map(({ a, hours, freeLeft, charge }) => (
            <tr key={a.no} className="border-t"><td className="p-2 font-mono text-xs">{a.no}</td><td className="p-2"><StatusBadge status={a.status} /></td><td className="p-2">{hours.toFixed(1)} jam</td>
              <td className={`p-2 ${freeLeft < 0 ? "font-semibold text-red-700" : freeLeft < 4 ? "font-semibold text-amber-700" : ""}`}>{freeLeft < 0 ? `Lewat ${Math.abs(freeLeft).toFixed(1)} jam` : `${freeLeft.toFixed(1)} jam`}</td><td className="p-2">Rp {charge.toLocaleString("id-ID")}</td></tr>))}
            {!stay.length && <tr><td colSpan={5} className="p-6 text-center text-muted-foreground">Tidak ada kargo di gudang.</td></tr>}</tbody></table>
      </div>
    </>
  )
}
