"use client"
import type { ReactNode } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useWms } from "@/lib/store"

export function Field({ label, error, hint, children, className }: { label: string; error?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <Label>{label}</Label>
      {children}
      {error ? <p className="text-xs text-destructive">{error}</p> : hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  )
}

/** Dialog form. Induk merender kondisional ({open && <X/>}) sehingga state form selalu bersih saat dibuka. */
export function FormDialog({ title, desc, submitLabel = "Simpan", onClose, onSubmit, children, wide }: {
  title: string; desc?: string; submitLabel?: string; onClose: () => void; onSubmit: () => void; children: ReactNode; wide?: boolean
}) {
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={`max-h-[90vh] overflow-y-auto ${wide ? "sm:max-w-2xl" : "sm:max-w-lg"}`}>
        <DialogHeader><DialogTitle>{title}</DialogTitle>{desc && <DialogDescription>{desc}</DialogDescription>}</DialogHeader>
        <form noValidate onSubmit={(e) => { e.preventDefault(); onSubmit() }} className="space-y-4">
          {children}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Batal</Button>
            <Button type="submit">{submitLabel}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/** Select dengan label tampil (bukan nilai mentah) */
export function Pick({ value, onChange, options, placeholder, disabled }: {
  value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; placeholder?: string; disabled?: boolean
}) {
  return (
    <Select value={value || null} onValueChange={(v) => onChange(String(v ?? ""))} items={options} disabled={disabled}>
      <SelectTrigger className="w-full"><SelectValue placeholder={placeholder ?? "Pilih…"} /></SelectTrigger>
      <SelectContent>{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
    </Select>
  )
}

export type FormLine = { sku: string; qty: string }
export const emptyLine = (): FormLine => ({ sku: "", qty: "" })

/** Validasi baris barang: SKU wajib & tidak ganda, jumlah > 0. Mengembalikan pesan atau "" */
export function validateLines(lines: FormLine[]) {
  if (!lines.length) return "Tambahkan minimal satu baris barang."
  const seen = new Set<string>()
  for (const [i, l] of lines.entries()) {
    if (!l.sku) return `Baris ${i + 1}: pilih SKU.`
    if (seen.has(l.sku)) return `Baris ${i + 1}: SKU ${l.sku} sudah ada di baris lain.`
    seen.add(l.sku)
    if (!(Number(l.qty) > 0)) return `Baris ${i + 1}: jumlah harus lebih dari 0.`
  }
  return ""
}

export function LinesEditor({ lines, onChange, error }: { lines: FormLine[]; onChange: (l: FormLine[]) => void; error?: string }) {
  const items = useWms((s) => s.items)
  const skuOptions = items.filter((i) => i.aktif).map((i) => ({ value: i.sku, label: `${i.sku} — ${i.nama}` }))
  const set = (i: number, p: Partial<FormLine>) => onChange(lines.map((l, k) => (k === i ? { ...l, ...p } : l)))
  return (
    <div className="space-y-2">
      <Label>Baris barang</Label>
      {lines.map((l, i) => {
        const it = items.find((x) => x.sku === l.sku)
        return (
          <div key={i} className="grid grid-cols-[1fr_6rem_3.5rem_2.25rem] items-center gap-2">
            <Pick value={l.sku} onChange={(v) => set(i, { sku: v })} options={skuOptions} placeholder="Pilih SKU" />
            <Input type="number" min={1} placeholder="Jumlah" value={l.qty} onChange={(e) => set(i, { qty: e.target.value })} />
            <span className="text-xs text-muted-foreground">{it?.uom ?? ""}</span>
            <Button type="button" size="icon" variant="ghost" aria-label="Hapus baris" disabled={lines.length === 1} onClick={() => onChange(lines.filter((_, k) => k !== i))}><Trash2 className="size-4" /></Button>
          </div>
        )
      })}
      <Button type="button" size="sm" variant="outline" onClick={() => onChange([...lines, emptyLine()])}><Plus />Tambah baris</Button>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}
