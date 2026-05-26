"use client"

import { useEffect } from "react"
import { signOut } from "next-auth/react"
import { Loader2 } from "lucide-react"

export default function LogoutPage() {
  useEffect(() => {
    signOut({ redirect: false })
    setTimeout(() => {
      window.location.href = "/"
    }, 500)
  }, [])

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="flex items-center gap-3 text-on-surface-variant">
        <Loader2 size={20} className="animate-spin" />
        <span className="text-sm">Signing out...</span>
      </div>
    </div>
  )
}