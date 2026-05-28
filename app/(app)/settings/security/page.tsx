"use client"

import { useState } from "react"
import useSWR from "swr"
import { Eye, EyeOff, Key, Smartphone, Shield, Loader2, CheckCircle2 } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface Session {
  id: string
  userAgent: string
  ip: string
  lastActive: string
  isCurrent: boolean
}

interface SessionsResponse {
  sessions: Session[]
}

interface MFAStatusResponse {
  mfaEnabled: boolean
  mfaVerified: boolean
}

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 60) return `${min} min ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} hour${h > 1 ? "s" : ""} ago`
  const d = Math.floor(h / 24)
  return `${d} day${d > 1 ? "s" : ""} ago`
}

export default function SecurityPage() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")
  const [mfaLoading, setMfaLoading] = useState(false)

  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordError, setPasswordError] = useState("")

  // For now, MFA status is managed client-side
  // In production this would fetch from /api/auth/mfa/status
  const [mfaEnabled, setMfaEnabled] = useState(false)

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setPasswordError("")

    if (newPassword.length < 8) {
      setPasswordError("Password minimal 8 karakter")
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Password baru tidak cocok")
      return
    }

    setLoading(true)
    try {
      const res = await fetch("/api/auth/password/change", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Gagal mengubah password")
        return
      }

      setSuccess("Password berhasil diubah")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } catch {
      setError("Terjadi kesalahan. Coba lagi.")
    } finally {
      setLoading(false)
    }
  }

  async function handleToggleMFA() {
    setMfaLoading(true)
    try {
      const res = await fetch("/api/auth/mfa/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      })
      if (res.ok) {
        setMfaEnabled(!mfaEnabled)
      }
    } finally {
      setMfaLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-2xl">
      <h1
        className="text-2xl font-semibold text-on-surface mb-6"
        style={{ fontFamily: "Instrument Serif, serif" }}
      >
        Pengaturan Keamanan
      </h1>

      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-700 flex items-center gap-2">
          <CheckCircle2 size={16} />
          {success}
        </div>
      )}

      <div className="space-y-6">
        {/* Change Password */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Key size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Ubah Password</h2>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">
                Password Saat Ini
              </label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Masukkan password saat ini"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-on-surface"
                >
                  {showCurrentPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">
                Password Baru
              </label>
              <div className="relative">
                <input
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 8 karakter"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-on-surface"
                >
                  {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">
                Konfirmasi Password Baru
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Masukkan ulang password baru"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-on-surface"
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {(passwordError || error) && (
              <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
                {passwordError || error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 bg-primary hover:bg-primary-600 disabled:bg-muted text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
            >
              {loading && <Loader2 size={14} className="animate-spin" />}
              {loading ? "Mengubah..." : "Ubah Password"}
            </button>
          </form>
        </div>

        {/* Two-Factor Authentication */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Smartphone size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Autentikasi Dua Faktor</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-on-surface">
                {mfaEnabled ? "2FA diaktifkan" : "2FA dinonaktifkan"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {mfaEnabled
                  ? "Akun Anda dilindungi dengan autentikasi dua faktor"
                  : "Tambahkan lapisan keamanan ekstra ke akun Anda"}
              </p>
            </div>
            <button
              onClick={handleToggleMFA}
              disabled={mfaLoading}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${
                mfaEnabled
                  ? "bg-red-50 hover:bg-red-100 text-red-600 border border-red-200"
                  : "bg-primary hover:bg-primary-600 text-white"
              }`}
            >
              {mfaLoading && <Loader2 size={14} className="animate-spin" />}
              {mfaEnabled ? "Nonaktifkan 2FA" : "Aktifkan 2FA"}
            </button>
          </div>
        </div>

        {/* Active Sessions */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Shield size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Sesi Aktif</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 border-b border-border">
              <div>
                <p className="text-sm font-medium text-on-surface">Chrome di MacOS</p>
                <p className="text-xs text-muted-foreground">Jakarta, Indonesia • Sesi saat ini</p>
              </div>
              <span className="text-xs text-green-600 font-medium">Aktif</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-on-surface">Safari di iPhone</p>
                <p className="text-xs text-muted-foreground">Jakarta, Indonesia • 2 jam lalu</p>
              </div>
              <button className="text-xs text-red-500 hover:text-red-600 font-medium">
                Cabut
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}