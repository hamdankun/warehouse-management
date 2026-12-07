"use client"
import { useEffect, useState } from "react"
import { useWms } from "@/lib/store"

/** Memuat data demo tersimpan setelah mount (hindari mismatch hidrasi) dan menyinkronkan antar tab (web ↔ mobile). */
export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    Promise.resolve(useWms.persist.rehydrate()).then(() => setReady(true))
    const onStorage = (e: StorageEvent) => { if (e.key === "wms-data-v3") useWms.persist.rehydrate() }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])
  return <div data-ready={ready} className="contents">{children}</div>
}
