"use client"
import { useSyncExternalStore } from "react"
import { nowIso } from "@/lib/clock"

// Jam demo yang berdetak tiap 15 detik. Di server/hidrasi bernilai 0 agar markup awal sama.
const subscribe = (cb: () => void) => { const i = setInterval(cb, 15000); return () => clearInterval(i) }
const tick = () => Math.floor(Date.now() / 15000)
export const useNow = () => (useSyncExternalStore(subscribe, tick, () => 0) ? Date.parse(nowIso()) : 0)
