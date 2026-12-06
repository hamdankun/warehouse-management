"use client"
import type { ReactNode } from "react"
import { Printer } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useWms } from "@/lib/store"
import { nowIso } from "@/lib/clock"

/** Pratinjau dokumen/label siap cetak. Cetak ulang diberi tanda "SALINAN" dan tercatat di audit trail (FR-DOC-04). */
export function PrintDialog({ title, docNo, onClose, children, wide }: { title: string; docNo: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const audit = useWms((s) => s.audit)
  const copies = audit.filter((a) => a.entitas === `Dokumen ${docNo}` && a.aksi === "Cetak").length
  const print = () => {
    useWms.setState((s) => ({ audit: [{ waktu: nowIso(), user: JSON.parse(sessionStorage.getItem("wms-session") ?? "{}").nama ?? "Sistem", perangkat: "Web · Prototype", entitas: `Dokumen ${docNo}`, aksi: "Cetak", sebelum: "-", sesudah: copies ? `Cetak ulang #${copies + 1} (Salinan)` : "Cetak pertama" }, ...s.audit] }))
    setTimeout(() => window.print(), 50)
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className={`max-h-[92vh] overflow-y-auto ${wide ? "sm:max-w-3xl" : "sm:max-w-xl"}`}>
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        <div id="print-area" className="relative rounded-md border bg-white p-6 text-sm text-black">
          {copies > 0 && <div className="absolute right-4 top-4 rotate-6 rounded border-2 border-red-500 px-2 py-0.5 text-lg font-bold tracking-widest text-red-500">SALINAN</div>}
          {children}
        </div>
        <div className="flex justify-end gap-2"><Button variant="outline" onClick={onClose}>Tutup</Button><Button onClick={print}><Printer />Cetak / simpan PDF</Button></div>
      </DialogContent>
    </Dialog>
  )
}
