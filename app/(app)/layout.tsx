import { redirect } from "next/navigation"
import { getSession } from "@/auth"
import { SessionProvider } from "@/components/providers/session-provider"
import { SWRConfig } from "swr"

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession()
  if (!session) {
    redirect("/login")
  }

  const user = {
    name: (session as any)?.name || (session as any)?.email?.split("@")[0] || "User",
    email: (session as any)?.email || "",
    role: (session as any)?.role || "staff",
  }

  return (
    <SessionProvider user={user}>
      <SWRConfig value={{ fetcher: (url: string) => fetch(url).then(async (res) => { if (!res.ok) throw new Error(`HTTP ${res.status}`); return res.json(); }) }}>
        <div className="flex h-screen bg-[#fafaf8]">
        {/* Sidebar */}
        <aside className="w-60 bg-white border-r border-[#f0ede8] flex flex-col">
          {/* Logo */}
          <div className="px-4 py-5 border-b border-[#f0ede8]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#3a7a55] flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="text-base font-semibold text-[#111111]" style={{ fontFamily: "Instrument Serif, serif" }}>
                BalasBro
              </span>
            </div>
          </div>

          {/* Nav */}
          <nav className="flex-1 px-3 py-4 space-y-0.5">
            <NavItem href="/dashboard" icon="dashboard">
              Dashboard
            </NavItem>
            <NavItem href="/conversations" icon="conversations">
              Percakapan
            </NavItem>
            <NavItem href="/customers" icon="customers">
              Pelanggan
            </NavItem>
            <NavItem href="/orders" icon="orders">
              Pesanan
            </NavItem>
          </nav>

          {/* Settings section */}
          <div className="px-3 py-4 border-t border-[#f0ede8] space-y-0.5">
            <NavItem href="/settings" icon="settings">
              Pengaturan
            </NavItem>
            {user.role !== "staff" && (
              <NavItem href="/settings/team" icon="team">
                Tim
              </NavItem>
            )}
            {user.role === "owner" && (
              <NavItem href="/settings/billing" icon="billing">
                Tagihan
              </NavItem>
            )}
          </div>

          {/* User footer */}
          <div className="px-3 py-3 border-t border-[#f0ede8]">
            <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-[#f5f4f0] transition-colors cursor-pointer">
              <div className="w-7 h-7 rounded-full bg-[#3a7a55] flex items-center justify-center text-white text-xs font-medium">
                {user.name ? user.name.charAt(0).toUpperCase() : "U"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[#111111] truncate">{user.name || user.email}</p>
                <p className="text-xs text-[#8a8580] truncate capitalize">
                  {user.role === "owner" ? "Owner" : user.role === "admin" ? "Admin" : "Staff"}
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
      </SWRConfig>
    </SessionProvider>
  )
}

function NavItem({ href, icon, children }: { href: string; icon: string; children: React.ReactNode }) {
  const iconMap: Record<string, React.ReactNode> = {
    dashboard: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
      </svg>
    ),
    conversations: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    customers: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    orders: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    products: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    settings: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.75" />
        <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    team: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    billing: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
        <rect x="1" y="4" width="22" height="16" rx="2" stroke="currentColor" strokeWidth="1.75" />
        <path d="M1 10h22" stroke="currentColor" strokeWidth="1.75" />
      </svg>
    ),
  }

  return (
    <a
      href={href}
      className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#6b6b6b] hover:text-[#111111] hover:bg-[#f5f4f0] transition-colors"
    >
      <span className="text-[#8a8580]">{iconMap[icon]}</span>
      {children}
    </a>
  )
}