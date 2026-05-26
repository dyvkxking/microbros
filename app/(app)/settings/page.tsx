"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  User,
  Shield,
  Plug,
  Brain,
  Users,
  CreditCard,
  AlertTriangle,
  BarChart3,
  ChevronRight,
} from "lucide-react"

const settingsNav = [
  { name: "Profile", href: "/settings/profile", icon: User },
  { name: "Security", href: "/settings/security", icon: Shield },
  { name: "Channels", href: "/settings/channels", icon: Plug },
  { name: "AI & Automation", href: "/settings/ai", icon: Brain },
  { name: "Team", href: "/settings/team", icon: Users },
  { name: "Billing", href: "/settings/billing", icon: CreditCard },
  { name: "Escalation Rules", href: "/settings/escalation", icon: AlertTriangle },
  { name: "Reports", href: "/settings/reports", icon: BarChart3 },
]

export default function SettingsPage() {
  const pathname = usePathname()

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold text-on-surface mb-6" style={{ fontFamily: "Instrument Serif, serif" }}>
        Settings
      </h1>

      <div className="grid grid-cols-2 gap-4 max-w-3xl">
        {settingsNav.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-4 p-5 rounded-xl border transition-colors ${
                isActive
                  ? "bg-primary/5 border-primary/20"
                  : "bg-card border-border hover:bg-accent"
              }`}
            >
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                  isActive ? "bg-primary text-white" : "bg-primary/10 text-primary"
                }`}
              >
                <item.icon size={20} />
              </div>
              <div className="flex-1">
                <p className={`text-sm font-medium ${isActive ? "text-primary" : "text-on-surface"}`}>
                  {item.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {item.href === "/settings/profile" && "Update your profile information"}
                  {item.href === "/settings/security" && "Password and 2FA settings"}
                  {item.href === "/settings/channels" && "WhatsApp and other channels"}
                  {item.href === "/settings/ai" && "AI auto-reply and classification"}
                  {item.href === "/settings/team" && "Manage team members"}
                  {item.href === "/settings/billing" && "Plans and payment methods"}
                  {item.href === "/settings/escalation" && "Auto-escalation rules"}
                  {item.href === "/settings/reports" && "Analytics and insights"}
                </p>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </Link>
          )
        })}
      </div>
    </div>
  )
}