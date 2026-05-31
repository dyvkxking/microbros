"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

const ICON_MAP: Record<string, React.ReactNode> = {
  settings: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.75" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  chevronDown: (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
}

export function SettingsDropdown({ userRole }: { userRole: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  const isSettingsActive = pathname.startsWith("/settings")

  return (
    <div className="pt-2">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between w-full px-3 py-2 text-sm rounded-lg transition-colors ${
          isSettingsActive
            ? "bg-[#3a7a55] text-white"
            : "text-[#6b6b6b] hover:text-[#111111] hover:bg-[#f5f4f0]"
        }`}
      >
        <span className="flex items-center gap-2.5">
          <span className={isSettingsActive ? "text-white" : "text-[#8a8580]"}>{ICON_MAP.settings}</span>
          Settings
        </span>
        <span className={`${isSettingsActive ? "text-white" : "text-[#8a8580]"} transition-transform ${isOpen ? "rotate-180" : ""}`}>
          {ICON_MAP.chevronDown}
        </span>
      </button>

      {isOpen && (
        <div className="pl-4 mt-1 space-y-0.5">
          <Link
            href="/settings/profile"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#6b6b6b] hover:text-[#111111] hover:bg-[#f5f4f0] transition-colors"
          >
            <span className="text-[#8a8580]">{ICON_MAP.settings}</span>
            Profil
          </Link>
          <Link
            href="/settings/security"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#6b6b6b] hover:text-[#111111] hover:bg-[#f5f4f0] transition-colors"
          >
            <span className="text-[#8a8580]">{ICON_MAP.settings}</span>
            Keamanan
          </Link>
          {userRole === "owner" && (
            <Link
              href="/settings/billing"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#6b6b6b] hover:text-[#111111] hover:bg-[#f5f4f0] transition-colors"
            >
              <span className="text-[#8a8580]">{ICON_MAP.settings}</span>
              Tagihan
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
