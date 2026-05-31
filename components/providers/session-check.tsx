"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

export function SessionGate({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("sb-access-token")
    if (!token) {
      router.replace("/login")
      return
    }

    // Quick fetch to validate token with Supabase
    fetch("/api/auth/session-fast", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data?.user) {
          localStorage.removeItem("sb-access-token")
          localStorage.removeItem("sb-refresh-token")
          router.replace("/login")
        } else {
          setLoading(false)
        }
      })
      .catch(() => {
        router.replace("/login")
      })
  }, [router])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#fafaf8]">
        <div className="animate-pulse text-sm text-[#8a8580]">Memuat...</div>
      </div>
    )
  }

  return <>{children}</>
}
