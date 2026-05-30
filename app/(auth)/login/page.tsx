"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Loader2, ArrowRight } from "lucide-react"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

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
        router.push(`/verify-mfa?email=${encodeURIComponent(email)}`)
        return
      }

      router.push("/dashboard")
    } catch {
      setError("Terjadi kesalahan saat masuk")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fafaf8] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 z-50 border-b border-[#e5e2dd]/60 bg-white/50 backdrop-blur-md">
        <div className="w-full px-6 md:px-12 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <span
              className="text-lg font-semibold text-[#111111]"
              style={{ fontFamily: "'Instrument Serif', serif" }}
            >
              BalasBro<span className="text-[#3a7a55]">.ai</span>
            </span>
          </Link>

          <Link
            href="/register"
            className="inline-flex items-center justify-center h-8 px-4 rounded-lg bg-[#111] text-white hover:bg-[#333] text-sm font-medium transition-colors"
          >
            Daftar
          </Link>
        </div>
      </div>

      <div 
        className={`w-full max-w-sm transition-all duration-700 ease-out ${
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
        }`}
      >
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-2xl font-semibold text-[#111111] mb-2" style={{ fontFamily: "'Instrument Serif', serif" }}>
            Selamat Datang
          </h1>
          <p className="text-sm text-[#8a8580]">
            Masuk ke workspace Anda
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-[#e5e2dd] p-6 shadow-[0_4px_24px_rgba(0,69,38,0.06)]">
          {/* Create account CTA */}
          <div className="mb-5 p-4 rounded-xl bg-[#f5f4f0] border border-[#e5e2dd]">
            <p className="text-xs text-[#8a8580] mb-2">Belum punya akun?</p>
            <Link
              href="/register"
              className="flex items-center gap-1 text-sm font-semibold text-[#3a7a55] hover:text-[#1a5e3a] transition-colors"
            >
              Buat akun gratis
              <ArrowRight size={14} />
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@bisnis.com"
                required
                className="w-full px-4 py-3 rounded-xl border border-[#e5e2dd] bg-[#fafaf8] text-[#111111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  required
                  className="w-full px-4 py-3 pr-10 rounded-xl border border-[#e5e2dd] bg-[#fafaf8] text-[#111111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a8580] hover:text-[#404942] transition-colors p-1"
                >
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
              className="w-full py-3 px-4 bg-[#3a7a55] hover:bg-[#1a5e3a] disabled:bg-[#f0ede8] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Masuk...
                </>
              ) : (
                "Masuk"
              )}
            </button>
          </form>

          <div className="mt-4 text-center">
            <Link
              href="/forgot-password"
              className="text-sm text-[#3a7a55] hover:text-[#1a5e3a] font-medium transition-colors"
            >
              Lupa password?
            </Link>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-[#8a8580] mt-6">
          © 2026 BalasBro.ai — AI-powered customer service
        </p>
      </div>
    </div>
  )
}