"use client"

import * as React from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"

export function NavBar() {
  const [scrolled, setScrolled] = React.useState(false)

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-background/95 backdrop-blur-md border-b border-border shadow-sm"
          : "bg-transparent"
      )}
    >
      <div className="w-full px-6 md:px-12 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <span
            className="text-lg font-semibold text-on-surface"
            style={{ fontFamily: "Instrument Serif, serif" }}
          >
            BalasBro<span className="text-[#3a7a55]">.ai</span>
          </span>
        </Link>


        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden sm:block px-4 py-2 text-sm text-on-surface-variant hover:text-on-surface font-medium transition-colors"
          >
            Masuk
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center justify-center h-8 px-4 rounded-lg bg-[#111] text-white hover:bg-[#333] text-sm font-medium transition-colors"
          >
            Daftar Sekarang
          </Link>
        </div>
      </div>
    </nav>
  )
}