"use client"
import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react"
import { accessMatrix, ROLES, type Role } from "@/lib/mock"

export const SESSION_KEY = "wms-session"
const EVT = "wms-session"
const SERVER = "__server__"
type Session = { nama: string; role: Role }
type Ctx = { role: Role; setRole: (r: Role) => void; user: string | null; ready: boolean; logout: () => void }

const C = createContext<Ctx>({ role: "Manajer", setRole: () => {}, user: null, ready: false, logout: () => {} })

// ponytail: sesi hanya di sessionStorage (prototype, tanpa backend); ganti token/cookie saat backend ada
export function saveSession(s: Session | null) {
  if (s) sessionStorage.setItem(SESSION_KEY, JSON.stringify(s))
  else sessionStorage.removeItem(SESSION_KEY)
  window.dispatchEvent(new Event(EVT))
}
/** Pembaca sesi non-React (dipakai store untuk mencatat pelaku) */
export function readSession(): Session | null {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? "null") } catch { return null }
}
const subscribe = (cb: () => void) => { window.addEventListener(EVT, cb); return () => window.removeEventListener(EVT, cb) }

export function RoleProvider({ children }: { children: ReactNode }) {
  // Sumber kebenaran = sessionStorage, bukan state React: layout yang di-cache router tidak boleh memakai sesi basi
  const raw = useSyncExternalStore(subscribe, () => sessionStorage.getItem(SESSION_KEY) ?? "", () => SERVER)
  const ready = raw !== SERVER
  const s: Session | null = ready && raw ? JSON.parse(raw) : null
  return (
    <C.Provider value={{ role: s?.role ?? "Manajer", user: s?.nama ?? null, ready, setRole: (role) => s && saveSession({ ...s, role }), logout: () => saveSession(null) }}>
      {children}
    </C.Provider>
  )
}

export const useRole = () => useContext(C)

/** Kode akses (B/T/A/S/-) untuk satu aksi pada peran aktif, sesuai matriks PRD bagian 14 */
export function useAccess(aksi: string) {
  const { role } = useRole()
  const row = accessMatrix.find((r) => r.aksi === aksi)
  const code = row?.v[ROLES.indexOf(role)] ?? "-"
  return { code, can: code !== "-", canDo: code.startsWith("T"), canRequest: code.startsWith("A"), canApprove: code.startsWith("S") }
}
