"use client"
import { useMemo, useState, type ReactNode } from "react"
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Download, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { downloadCsv } from "@/lib/form-utils"
import { cn } from "@/lib/utils"

export type Col<T> = { id: string; header: string; cell: (r: T) => ReactNode; sort?: (r: T) => string | number; csv?: (r: T) => string | number; className?: string }

/** Tabel standar PRD §12: cari, filter (slot toolbar), urut, halaman, ekspor CSV */
export function DataTable<T>({ rows, cols, search, toolbar, onRow, pageSize = 10, exportName, empty = "Tidak ada data", rowClass }: {
  rows: T[]; cols: Col<T>[]; search?: (r: T) => string; toolbar?: ReactNode; onRow?: (r: T) => void; pageSize?: number; exportName?: string; empty?: string; rowClass?: (r: T) => string | undefined
}) {
  const [q, setQ] = useState(""); const [sort, setSort] = useState<{ id: string; dir: 1 | -1 } | null>(null); const [page, setPage] = useState(0)
  const data = useMemo(() => {
    let r = q && search ? rows.filter((x) => search(x).toLowerCase().includes(q.toLowerCase())) : rows
    const c = cols.find((x) => x.id === sort?.id)
    if (c?.sort) r = [...r].sort((a, b) => { const x = c.sort!(a), y = c.sort!(b); return (x < y ? -1 : x > y ? 1 : 0) * sort!.dir })
    return r
  }, [rows, q, sort, cols, search])
  const pages = Math.max(1, Math.ceil(data.length / pageSize)); const cur = Math.min(page, pages - 1)
  const view = data.slice(cur * pageSize, (cur + 1) * pageSize)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {search && <div className="relative w-72"><Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" /><Input className="pl-8" placeholder="Cari…" value={q} onChange={(e) => { setQ(e.target.value); setPage(0) }} /></div>}
        {toolbar}
        <div className="ml-auto flex items-center gap-2 text-sm text-muted-foreground">
          {data.length} baris
          {exportName && <Button size="sm" variant="outline" onClick={() => downloadCsv(`${exportName}.csv`, [cols.map((c) => c.header), ...data.map((r) => cols.map((c) => (c.csv ? c.csv(r) : c.sort ? c.sort(r) : "")))])}><Download />CSV</Button>}
        </div>
      </div>
      <div className="overflow-x-auto rounded-lg border">
        <Table>
          <TableHeader><TableRow>{cols.map((c) => (
            <TableHead key={c.id} className={c.className}>
              {c.sort ? <button className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => setSort(sort?.id === c.id ? { id: c.id, dir: (sort.dir * -1) as 1 | -1 } : { id: c.id, dir: 1 })}>{c.header}{sort?.id === c.id && (sort.dir === 1 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}</button> : c.header}
            </TableHead>))}</TableRow></TableHeader>
          <TableBody>
            {view.map((r, i) => <TableRow key={i} className={cn(onRow && "cursor-pointer", rowClass?.(r))} onClick={() => onRow?.(r)}>{cols.map((c) => <TableCell key={c.id} className={c.className}>{c.cell(r)}</TableCell>)}</TableRow>)}
            {!view.length && <TableRow><TableCell colSpan={cols.length} className="py-8 text-center text-muted-foreground">{empty}</TableCell></TableRow>}
          </TableBody>
        </Table>
      </div>
      {pages > 1 && <div className="flex items-center justify-end gap-2 text-sm"><Button size="icon" variant="outline" aria-label="Sebelumnya" disabled={cur === 0} onClick={() => setPage(cur - 1)}><ChevronLeft /></Button>Halaman {cur + 1} / {pages}<Button size="icon" variant="outline" aria-label="Berikutnya" disabled={cur >= pages - 1} onClick={() => setPage(cur + 1)}><ChevronRight /></Button></div>}
    </div>
  )
}
