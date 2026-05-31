"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff, Loader2, CheckCircle } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [registered, setRegistered] = useState(false)
  const [emailConfirm, setEmailConfirm] = useState(false)

  useEffect(() => {
    if (searchParams.get("registered") === "true") setRegistered(true)
    if (searchParams.get("confirm") === "true") setEmailConfirm(true)
  }, [searchParams])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Email atau password salah")
        setLoading(false)
        return
      }
      if (data.mfaRequired) {
        router.push(`/verify-mfa?email=${encodeURIComponent(data.email)}`)
        return
      }
      window.location.href = "/dashboard"
    } catch {
      setError("Terjadi kesalahan saat masuk")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel — branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-[#0a2f1f] flex-col justify-between p-16">
<div>
          <div className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl bg-[#3a7a55] flex items-center justify-center">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-white font-semibold text-lg" style={{ fontFamily: "var(--font-outfit)" }}>BalasBro.ai</span>
          </div>

          <div className="space-y-6">
            <h1 className="text-4xl font-semibold text-white leading-tight" style={{ fontFamily: "var(--font-outfit)" }}>
              Customer service<br />
              <span className="text-[#4ade80]">tanpa ribet,</span><br />
              otomatis24/7
            </h1>
            <p className="text-white/60 text-lg leading-relaxed">
              AI BalasBro.ai menangani chat pelanggan WhatsApp Anda secara otomatis — dari order sampai komplain.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-6">
          {[
            { value: "1000+", label: "Bisnis Aktif" },
            { value: "10jt+", label: "Pesan/Bulan" },
            { value: "<2det", label: "Respon AI" },
          ].map((stat, i) => (
            <div key={i}>
              <p className="text-2xl font-bold text-white" style={{ fontFamily: "var(--font-outfit)" }}>{stat.value}</p>
              <p className="text-sm text-white/50">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-10 bg-[#fafaf8]">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl bg-[#3a7a55] flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span className="text-[#111] font-semibold" style={{ fontFamily: "var(--font-outfit)" }}>BalasBro.ai</span>
          </div>

          <h2 className="text-2xl font-semibold text-[#111] mb-1" style={{ fontFamily: "var(--font-outfit)" }}>
            Masuk ke akun Anda
          </h2>
          <p className="text-sm text-[#8a8580] mb-8">
            Belum punya akun?{" "}
            <Link href="/register" className="text-[#3a7a55] font-semibold hover:text-[#1a5e3a] transition-colors">
              Buat akun gratis
            </Link>
          </p>

          {/* Success banners */}
          {emailConfirm && (
            <div className="mb-5 p-4 rounded-xl bg-[#dcfce7] border border-[#86efac] flex items-start gap-3">
              <CheckCircle size={18} className="text-[#16a34a] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#15803d]">Email belum diverifikasi</p>
                <p className="text-xs text-[#166534] mt-1">Kami sudah kirim link verifikasi ke email Anda. Silakan cek inbox dan klik link tersebut sebelum login.</p>
              </div>
            </div>
          )}
          {registered && !emailConfirm && (
            <div className="mb-5 p-4 rounded-xl bg-[#dcfce7] border border-[#86efac] flex items-start gap-3">
              <CheckCircle size={18} className="text-[#16a34a] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#15803d]">Akun berhasil dibuat!</p>
                <p className="text-xs text-[#166534] mt-1">Silakan login dengan email dan password yang sudah didaftarkan.</p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@bisnis.com"
                required
                className="w-full px-4 py-3 rounded-xl border border-[#e5e2dd] bg-white text-[#111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-[#404942] uppercase tracking-wide">Password</label>
                <Link href="/forgot-password" className="text-xs text-[#3a7a55] hover:text-[#1a5e3a] font-medium transition-colors">
                  Lupa password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  required
                  className="w-full px-4 py-3 pr-10 rounded-xl border border-[#e5e2dd] bg-white text-[#111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a8580] hover:text-[#404942] transition-colors p-1">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-[#fee2e2] border border-[#fecaca] rounded-xl px-4 py-3 text-sm text-[#dc2626]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#3a7a55] hover:bg-[#1a5e3a] disabled:bg-[#f0ede8] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <><Loader2 size={16} className="animate-spin" /> Masuk...</>
              ) : "Masuk"}
            </button>
          </form>

          <p className="text-center text-xs text-[#8a8580] mt-8">
            © 2026 BalasBro.ai — AI-powered customer service
          </p>
        </div>
      </div>
    </div>
  )
}
