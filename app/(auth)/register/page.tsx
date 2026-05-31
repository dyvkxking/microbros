"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Eye, EyeOff, Loader2, Check } from "lucide-react"

export default function RegisterPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (password !== confirmPassword) { setError("Password tidak cocok"); return }
    if (password.length < 8) { setError("Password minimal 8 karakter"); return }
    setLoading(true)
    try {
      const registerRes = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, businessName }),
      })
      const registerData = await registerRes.json()
      if (!registerRes.ok) { setError(registerData.error || "Registrasi gagal"); setLoading(false); return }
      if (registerData.needsEmailConfirmation) {
        setLoading(false)
        router.replace("/login?registered=true&confirm=true")
        return
      }
      const { createSupabaseBrowserClient } = await import("@/lib/supabase-browser")
      const supabase = createSupabaseBrowserClient()
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError) {
        const { data: refreshData } = await supabase.auth.getSession()
        if (!refreshData.session) { setError("Registrasi berhasil tapi gagal masuk. Silakan login manual."); setLoading(false); return }
      }
      await new Promise((r) => setTimeout(r, 500))
      window.location.href = "/dashboard"
    } catch {
      setError("Terjadi kesalahan. Coba lagi.")
      setLoading(false)
    }
  }

  const benefits = [
    "AI auto-reply 24/7 untuk WhatsApp",
    "Klasifikasi intent pelanggan otomatis",
    "Dashboard analytics real-time",
    "Gratis 14 hari, tanpa kartu kredit",
  ]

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
             Automated customer<br />
              <span className="text-[#4ade80]">service yang</span><br />
              benar-benar bekerja
            </h1>
            <p className="text-white/60 text-lg leading-relaxed">
              Bergabung dengan 1000+ bisnis yang sudah automate customer service dengan BalasBro.ai.
            </p>
          </div>

          {/* Benefits */}
          <div className="mt-10 space-y-3">
            {benefits.map((b, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-[#3a7a55] flex items-center justify-center flex-shrink-0">
                  <Check size={12} className="text-white" />
                </div>
                <span className="text-sm text-white/70">{b}</span>
              </div>
            ))}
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
            Buat akun gratis
          </h2>
          <p className="text-sm text-[#8a8580] mb-8">
            Sudah punya akun?{" "}
            <Link href="/login" className="text-[#3a7a55] font-semibold hover:text-[#1a5e3a] transition-colors">
              Masuk di sini
            </Link>
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">Nama Lengkap</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ahmad Wijaya" required
                className="w-full px-4 py-3 rounded-xl border border-[#e5e2dd] bg-white text-[#111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ahmad@wijaya.id" required
                className="w-full px-4 py-3 rounded-xl border border-[#e5e2dd] bg-white text-[#111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">Nama Bisnis</label>
              <input type="text" value={businessName} onChange={(e) => setBusinessName(e.target.value)} placeholder="Wijaya Elektronik" required
                className="w-full px-4 py-3 rounded-xl border border-[#e5e2dd] bg-white text-[#111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min. 8 karakter" required minLength={8}
                  className="w-full px-4 py-3 pr-10 rounded-xl border border-[#e5e2dd] bg-white text-[#111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8a8580] hover:text-[#404942] transition-colors p-1">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">Konfirmasi Password</label>
              <input type={showPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Masukkan ulang password" required
                className="w-full px-4 py-3 rounded-xl border border-[#e5e2dd] bg-white text-[#111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all" />
            </div>

            {error && (
              <div className="bg-[#fee2e2] border border-[#fecaca] rounded-xl px-4 py-3 text-sm text-[#dc2626]">{error}</div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3 px-4 bg-[#3a7a55] hover:bg-[#1a5e3a] disabled:bg-[#f0ede8] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Membuat akun...</> : "Buat Akun Gratis"}
            </button>
          </form>

          <p className="text-center text-xs text-[#8a8580] mt-6">
            Dengan mendaftar, Anda menyetujui{" "}
            <span className="text-[#3a7a55]">Syarat Layanan</span> dan{" "}
            <span className="text-[#3a7a55]">Kebijakan Privasi</span>
          </p>
        </div>
      </div>
    </div>
  )
}
