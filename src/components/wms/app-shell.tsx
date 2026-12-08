"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import {
  AlertTriangle, Bell, BellRing, BookOpen, Boxes, ListChecks, LogOut, RotateCw, Database, FileBarChart, History, LayoutDashboard, LayoutGrid,
  PackagePlus, PlaneTakeoff, PlugZap, Scale, Settings, Smartphone, Truck, Warehouse,
} from "lucide-react"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarInset, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "@/components/ui/sidebar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { accessMatrix, ROLES, warehouses, type Role } from "@/lib/mock"
import { useWms } from "@/lib/store"
import { fmtDT } from "@/lib/clock"
import { saveSession, useRole } from "@/lib/role"

type Nav = { href: string; label: string; icon: typeof Boxes; aksi?: string; badge?: string }
const groups: { label: string; items: Nav[] }[] = [
  { label: "Ringkasan", items: [
    { href: "/", label: "Dashboard", icon: LayoutDashboard, aksi: "Dashboard dan laporan" },
    { href: "/reports", label: "Laporan", icon: FileBarChart, aksi: "Dashboard dan laporan" },
  ] },
  { label: "Operasi kargo", items: [
    { href: "/acceptance", label: "Penerimaan kargo", icon: PackagePlus, aksi: "Penerimaan kargo per koli" },
    { href: "/cutoff", label: "Cut-off penerbangan", icon: PlaneTakeoff, aksi: "Lihat stok dan kartu stok" },
    { href: "/release", label: "Pengeluaran & serah terima", icon: Truck, aksi: "Serah terima dan pengeluaran kargo" },
    { href: "/exceptions", label: "Kejadian & kerusakan", icon: AlertTriangle, aksi: "Catat dan tutup kejadian kargo", badge: "pending" },
  ] },
  { label: "Kontrol", items: [
    { href: "/weight-discrepancy", label: "Selisih berat", icon: Scale, aksi: "Kirim selisih berat ke CargoFlash" },
    { href: "/zones", label: "Zona penyimpanan", icon: LayoutGrid, aksi: "Lihat stok dan kartu stok" },
    { href: "/inventory", label: "Stok kargo", icon: Boxes, aksi: "Lihat stok dan kartu stok" },
  ] },
  { label: "Data & sistem", items: [
    { href: "/master-data", label: "Master data", icon: Database, aksi: "Kelola master data" },
    { href: "/integrations", label: "Integrasi CargoFlash", icon: PlugZap, aksi: "Log integrasi dan kirim ulang" },
    { href: "/settings", label: "Pengguna & pengaturan", icon: Settings, aksi: "Kelola pengguna dan peran" },
    { href: "/audit", label: "Audit trail", icon: History, aksi: "Audit trail" },
  ] },
  { label: "Perangkat & bantuan", items: [{ href: "/notifications", label: "Notifikasi", icon: BellRing }, { href: "/mobile", label: "Aplikasi mobile", icon: Smartphone }, { href: "/guide", label: "Panduan pengguna", icon: BookOpen }, { href: "/coverage", label: "Cakupan fitur", icon: ListChecks }] },
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname()
  const { role, setRole, user, ready, logout } = useRole()
  const router = useRouter()
  const notifs = useWms((x) => x.notifs).filter((n) => n.peran.includes(role))
  const unread = notifs.filter((n) => !n.baca).length
  const pending = useWms((x) => x.exceptions).filter((e) => e.status !== "Selesai").length
  useEffect(() => { if (ready && !user) router.replace("/login") }, [ready, user, router])
  if (!ready || !user) return <div hidden>{children}</div> // tetap dirender (tersembunyi) sampai sesi terbaca
  const allowed = (n: Nav) => !n.aksi || accessMatrix.find((r) => r.aksi === n.aksi)?.v[ROLES.indexOf(role)] !== "-"
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h))

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader className="p-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-lg bg-[#f5a813] text-[#1d2d61]"><Warehouse className="size-5" /></div>
            <div className="leading-tight">
              <div className="font-semibold text-[#1d2d61]">WMS Garuda</div>
              <div className="text-xs text-muted-foreground">Terminal kargo · Prototype</div>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent>
          {groups.map((g) => {
            const items = g.items.filter(allowed)
            if (!items.length) return null
            return (
              <SidebarGroup key={g.label}>
                <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {items.map((n) => (
                      <SidebarMenuItem key={n.href}>
                        <SidebarMenuButton isActive={active(n.href)} className="data-active:bg-primary data-active:text-white data-active:shadow-[inset_3px_0_0_#f5a813]" render={<Link href={n.href} />}>
                          <n.icon /><span>{n.label}</span>
                        </SidebarMenuButton>
                        {n.badge === "pending" && pending > 0 && <SidebarMenuBadge>{pending}</SidebarMenuBadge>}
                      </SidebarMenuItem>
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            )
          })}
        </SidebarContent>
        <SidebarFooter className="p-4 text-xs text-muted-foreground">Data contoh · tanpa backend</SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-white/95 px-4 backdrop-blur">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-5" />
          <Select defaultValue={warehouses[0].kode} items={warehouses.map((w) => ({ value: w.kode, label: w.nama }))}>
            <SelectTrigger className="w-60"><SelectValue /></SelectTrigger>
            <SelectContent>
              {warehouses.map((w) => <SelectItem key={w.kode} value={w.kode}>{w.nama}</SelectItem>)}
            </SelectContent>
          </Select>
          <div className="ml-auto flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground sm:inline">Lihat sebagai peran:</span>
            <Select value={role} onValueChange={(v) => { if (!v) return; const u = useWms.getState().users.find((x) => x.peran === v && x.status === "Aktif" && x.nama !== user); u ? saveSession({ nama: u.nama, role: v as Role }) : setRole(v as Role) }}>
              <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
            </Select>
            <DropdownMenu>
              <DropdownMenuTrigger render={<Button variant="outline" size="icon" className="relative" aria-label="Notifikasi" />}>
                <Bell className="size-4" />
                {unread > 0 && <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[10px] text-white">{unread}</span>}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-96">
                <DropdownMenuLabel className="flex items-center justify-between">Notifikasi untuk {role}<button className="text-xs font-normal text-primary" onClick={() => useWms.getState().markNotifsRead()}>Tandai dibaca</button></DropdownMenuLabel>
                <DropdownMenuSeparator />
                {notifs.slice(0, 6).map((n, i) => (
                  <DropdownMenuItem key={i} className="flex-col items-start gap-0.5" onClick={() => router.push("/notifications")}>
                    <span className={`text-sm ${n.baca ? "text-muted-foreground" : "font-medium"}`}>{n.teks}</span>
                    <span className="text-xs text-muted-foreground">{n.id} · {fmtDT(n.waktu)} · {n.kanal}</span>
                  </DropdownMenuItem>
                ))}
                {!notifs.length && <div className="p-3 text-sm text-muted-foreground">Tidak ada notifikasi untuk peran ini.</div>}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push("/notifications")}>Lihat semua notifikasi</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            <Button variant="outline" size="icon" aria-label="Reset data demo" title="Reset data demo" onClick={() => useWms.getState().reset()}><RotateCw className="size-4" /></Button>
            <span className="hidden text-sm md:inline">{user}</span>
            <Button variant="outline" size="icon" aria-label="Keluar" onClick={() => { logout(); router.replace("/login") }}><LogOut className="size-4" /></Button>
          </div>
        </header>
        <div className="p-6">{children}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
