import { redirect } from "next/navigation"
import { getSession } from "@/auth"
import { SessionProvider } from "@/components/providers/session-provider"
import { SWRProvider } from "@/components/providers/swr-provider"
import { SidebarNav } from "@/components/layout/sidebar-nav"
import { SettingsDropdown } from "@/components/layout/settings-dropdown"
import OnboardingGate from "@/components/onboarding/OnboardingGate"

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
      <SWRProvider>
        <OnboardingGate />
        <div className="flex h-screen bg-[#fafaf8]">
          {/* Sidebar */}
          <aside className="w-60 bg-white border-r border-[#e5e2dd] flex flex-col">
            {/* Logo */}
            <div className="px-4 py-5 border-b border-[#e5e2dd]">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#3a7a55] flex items-center justify-center">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
                <span className="text-base font-semibold text-[#111111]" style={{ fontFamily: "var(--font-outfit)" }}>
                  BalasBro
                </span>
              </div>
            </div>

            {/* Main Nav */}
            <SidebarNav userRole={user.role} />

            {/* Settings dropdown - Profil, Keamanan, Tagihan */}
            <SettingsDropdown userRole={user.role} />

            {/* User footer */}
            <div className="px-3 py-3 border-t border-[#e5e2dd]">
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
      </SWRProvider>
    </SessionProvider>
  )
}