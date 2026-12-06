import { AppShell } from "@/components/wms/app-shell"
import { RoleProvider } from "@/lib/role"

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <RoleProvider><AppShell>{children}</AppShell></RoleProvider>
}
