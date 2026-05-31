"use client"

import { useState, useEffect, useCallback } from "react"
import { X, ArrowRight, ArrowLeft, Check, Loader2, ExternalLink, MessageSquare, Users, Zap, Shield, CheckCircle } from "lucide-react"

const STORAGE_KEY = "onboarding_completed"

interface OnboardingWizardProps {
  onComplete?: () => void
}

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [step, setStep] = useState(1)
  const [skipping, setSkipping] = useState<Record<number, boolean>>({})

  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem(STORAGE_KEY) !== "true") {
      // Small delay so page is fully loaded before showing
      const timer = setTimeout(() => setIsOpen(true), 500)
      return () => clearTimeout(timer)
    }
  }, [])

  const handleClose = useCallback((completed = false) => {
    localStorage.setItem(STORAGE_KEY, "true")
    setIsOpen(false)
    onComplete?.()
  }, [onComplete])

  const handleSkip = useCallback((stepNum: number) => {
    setSkipping(prev => ({ ...prev, [stepNum]: true }))
    setStep(prev => prev + 1)
  }, [])

  const handleBack = useCallback(() => {
    setStep(prev => Math.max(1, prev - 1))
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") handleClose(false)
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [isOpen, handleClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/50" onClick={() => handleClose(false)} />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col" style={{ maxHeight: "90vh" }}>
        {/* Progress bar */}
        <div className="h-1 bg-[#f0ede8]">
          <div
            className="h-full bg-[#3a7a55] transition-all duration-300 ease-out"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>

        {/* Step counter */}
        <div className="px-6 pt-4 pb-2 flex items-center justify-between">
          <p className="text-xs text-[#8a8580] font-medium">Langkah {step} dari 5</p>
          <button onClick={() => handleClose(false)} className="p-1 rounded-lg hover:bg-[#f5f4f0] text-[#8a8580] transition-colors">
            <X size={16} />
          </button>
        </div>

        {/* Step content */}
        <div className="flex-1 overflow-y-auto px-6 pb-4">
          {step === 1 && <WelcomeStep onNext={() => setStep(2)} />}
          {step === 2 && <ConnectWhatsAppStep onNext={() => setStep(3)} onSkip={() => handleSkip(2)} skipped={!!skipping[2]} />}
          {step === 3 && <ConfigureAIStep onNext={() => setStep(4)} onSkip={() => handleSkip(3)} skipped={!!skipping[3]} />}
          {step === 4 && <InviteTeamStep onNext={() => setStep(5)} onSkip={() => handleSkip(4)} skipped={!!skipping[4]} />}
          {step === 5 && <DoneStep onFinish={() => handleClose(true)} skipping={skipping} />}
        </div>

        {/* Navigation (steps 1-4 only) */}
        {step < 5 && (
          <div className="px-6 py-4 border-t border-[#f0ede8] flex items-center justify-between">
            <button
              onClick={handleBack}
              disabled={step === 1}
              className="flex items-center gap-1.5 text-sm text-[#8a8580] hover:text-[#404942] disabled:opacity-30 transition-colors"
            >
              <ArrowLeft size={14} />
              Kembali
            </button>
            <p className="text-xs text-[#8a8580]">Tekan Enter untuk lanjut</p>
          </div>
        )}
      </div>
    </div>
  )
}

// ===== Step 1: Welcome =====
function WelcomeStep({ onNext }: { onNext: () => void }) {
  return (
    <div className="py-6 text-center">
      {/* Logo */}
      <div className="w-16 h-16 rounded-2xl bg-[#3a7a55] flex items-center justify-center mx-auto mb-6 shadow-lg">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <h2 className="text-2xl font-semibold text-[#111111] mb-2" style={{ fontFamily: "var(--font-outfit)" }}>
        Selamat datang di BalasBro.ai
      </h2>
      <p className="text-sm text-[#8a8580] mb-8 leading-relaxed">
        Siapkan akun Anda dalam beberapa menit.<br />Semua yang Anda butuhkan ada di sini.
      </p>

      {/* Benefits list */}
      <div className="bg-[#fafaf8] rounded-xl p-4 mb-8 text-left space-y-3">
        {[
          { icon: <MessageSquare size={16} />, text: "Terhubung dengan pelanggan via WhatsApp" },
          { icon: <Zap size={16} />, text: "AI menangani pesan 24/7" },
          { icon: <Check size={16} />, text: "Order tersimpan otomatis" },
        ].map((item, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-[#dcfce7] flex items-center justify-center text-[#16a34a]">
              {item.icon}
            </div>
            <span className="text-sm text-[#404942]">{item.text}</span>
          </div>
        ))}
      </div>

      <button
        onClick={onNext}
        className="w-full py-3 px-4 bg-[#3a7a55] hover:bg-[#1a5e3a] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
      >
        Mulai
        <ArrowRight size={16} />
      </button>
    </div>
  )
}

// ===== Step 2: Connect WhatsApp =====
function ConnectWhatsAppStep({ onNext, onSkip, skipped }: { onNext: () => void; onSkip: () => void; skipped: boolean }) {
  const handleOpenChannels = () => {
    window.open("/settings/channels", "_blank")
  }

  return (
    <div className="py-6">
      <div className="w-12 h-12 rounded-xl bg-[#25D366]/10 flex items-center justify-center mb-4">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="#25D366">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
        </svg>
      </div>

      <h2 className="text-lg font-semibold text-[#111111] mb-2" style={{ fontFamily: "var(--font-outfit)" }}>
        Hubungkan WhatsApp Business
      </h2>
      <p className="text-sm text-[#8a8580] mb-6 leading-relaxed">
        Koneksikan nomor WhatsApp Business Anda agar bisa menerima dan membalas pesan secara otomatis.
      </p>

      {skipped ? (
        <div className="flex items-center gap-2 text-sm text-[#8a8580] mb-4">
          <div className="w-5 h-5 rounded-full bg-[#f0ede8] flex items-center justify-center">
            <span className="text-xs">—</span>
          </div>
          dilewati
        </div>
      ) : (
        <div className="bg-[#fafaf8] rounded-xl p-4 mb-4 space-y-2">
          <p className="text-xs text-[#8a8580]">Anda akan diarahkan ke halaman pengaturan saluran untuk melengkapi kredensial WhatsApp Business API.</p>
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={handleOpenChannels}
          className="flex-1 py-2.5 px-4 bg-[#25D366] hover:bg-[#1da851] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
          </svg>
          Hubungkan WhatsApp
        </button>
        <button
          onClick={onSkip}
          className="px-4 py-2.5 border border-[#e5e2dd] rounded-xl text-sm text-[#8a8580] hover:bg-[#f5f4f0] transition-colors"
        >
          Lewati
        </button>
      </div>

      <p className="text-xs text-[#8a8580] mt-4 text-center">
        Anda bisa menghubungkan kapan saja dari menu{" "}
        <span className="text-[#3a7a55] font-medium">Saluran</span>
      </p>
    </div>
  )
}

// ===== Step 3: Configure AI =====
function ConfigureAIStep({ onNext, onSkip, skipped }: { onNext: () => void; onSkip: () => void; skipped: boolean }) {
  const [loading, setLoading] = useState(false)
  const [startHour, setStartHour] = useState("08:00")
  const [endHour, setEndHour] = useState("22:00")
  const [offHoursActive, setOffHoursActive] = useState(false)
  const [tone, setTone] = useState("friendly")
  const [error, setError] = useState("")

  const handleSave = async () => {
    setLoading(true)
    setError("")
    try {
      const res = await fetch("/api/ai/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tone,
          workingHours: { start: startHour, end: endHour },
          offHoursMessage: offHoursActive ? "Maaf, kami saat ini di luar jam kerja. Pesan Anda akan dibalas segera." : undefined,
        }),
      })
      if (!res.ok) throw new Error("Gagal menyimpan konfigurasi AI")
      onNext()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="py-6">
      <div className="w-12 h-12 rounded-xl bg-[#3a7a55]/10 flex items-center justify-center mb-4">
        <Zap size={22} className="text-[#3a7a55]" />
      </div>

      <h2 className="text-lg font-semibold text-[#111111] mb-2" style={{ fontFamily: "var(--font-outfit)" }}>
        Atur AI Auto-Balas
      </h2>
      <p className="text-sm text-[#8a8580] mb-6 leading-relaxed">
        Konfigurasi bagaimana AI membalas pesan pelanggan Anda secara otomatis.
      </p>

      {skipped ? (
        <div className="flex items-center gap-2 text-sm text-[#8a8580] mb-4">
          <div className="w-5 h-5 rounded-full bg-[#f0ede8] flex items-center justify-center">
            <span className="text-xs">—</span>
          </div>
          dilewati
        </div>
      ) : (
        <div className="space-y-5">
          {/* Working hours */}
          <div>
            <label className="block text-xs font-semibold text-[#404942] mb-2 uppercase tracking-wide">Jam Kerja</label>
            <div className="flex items-center gap-3">
              <input
                type="time"
                value={startHour}
                onChange={(e) => setStartHour(e.target.value)}
                className="flex-1 px-3 py-2.5 rounded-xl border border-[#e5e2dd] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55]"
              />
              <span className="text-sm text-[#8a8580]">hingga</span>
              <input
                type="time"
                value={endHour}
                onChange={(e) => setEndHour(e.target.value)}
                className="flex-1 px-3 py-2.5 rounded-xl border border-[#e5e2dd] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55]"
              />
            </div>
          </div>

          {/* Off hours toggle */}
          <div className="flex items-center justify-between p-3 bg-[#fafaf8] rounded-xl">
            <div>
              <p className="text-sm font-medium text-[#111111]">AI aktif di luar jam kerja</p>
              <p className="text-xs text-[#8a8580]">Kirim notifikasi jika ada pesan di luar jam kerja</p>
            </div>
            <button
              onClick={() => setOffHoursActive(!offHoursActive)}
              className={`relative w-11 h-6 rounded-full transition-colors ${offHoursActive ? "bg-[#3a7a55]" : "bg-[#e5e2dd]"}`}
            >
              <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${offHoursActive ? "translate-x-5" : ""}`} />
            </button>
          </div>

          {/* Tone */}
          <div>
            <label className="block text-xs font-semibold text-[#404942] mb-2 uppercase tracking-wide">Nada AI</label>
            <div className="flex gap-2">
              {["Ramah", "Profesional", "Formal"].map((t) => {
                const value = t.toLowerCase()
                return (
                  <button
                    key={t}
                    onClick={() => setTone(value)}
                    className={`flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                      tone === value
                        ? "border-[#3a7a55] bg-[#dcfce7] text-[#16a34a]"
                        : "border-[#e5e2dd] bg-white text-[#8a8580] hover:border-[#c5c2bc]"
                    }`}
                  >
                    {t}
                  </button>
                )
              })}
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <a
            href="/settings/ai"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-[#3a7a55] hover:text-[#1a5e3a] font-medium"
          >
            Konfigurasi lengkap
            <ExternalLink size={10} />
          </a>
        </div>
      )}

      <div className="flex gap-3 mt-6">
        <button
          onClick={skipped ? onNext : handleSave}
          disabled={loading}
          className="flex-1 py-2.5 px-4 bg-[#3a7a55] hover:bg-[#1a5e3a] disabled:bg-[#f0ede8] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 size={14} className="animate-spin" /> : null}
          {loading ? "Menyimpan..." : "Simpan & Lanjut"}
        </button>
        <button
          onClick={onSkip}
          className="px-4 py-2.5 border border-[#e5e2dd] rounded-xl text-sm text-[#8a8580] hover:bg-[#f5f4f0] transition-colors"
        >
          Lewati
        </button>
      </div>
    </div>
  )
}

// ===== Step 4: Invite Team =====
function InviteTeamStep({ onNext, onSkip, skipped }: { onNext: () => void; onSkip: () => void; skipped: boolean }) {
  const [email, setEmail] = useState("")
  const [name, setName] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")
    setSuccess("")
    try {
      const res = await fetch("/api/tenant/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name, role: "staff" }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Gagal mengirim undangan")
      setSuccess(`Undangan terkirim ke ${email}`)
      setEmail("")
      setName("")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Terjadi kesalahan")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="py-6">
      <div className="w-12 h-12 rounded-xl bg-[#3a7a55]/10 flex items-center justify-center mb-4">
        <Users size={22} className="text-[#3a7a55]" />
      </div>

      <h2 className="text-lg font-semibold text-[#111111] mb-2" style={{ fontFamily: "var(--font-outfit)" }}>
        Undang Tim Anda
      </h2>
      <p className="text-sm text-[#8a8580] mb-6 leading-relaxed">
        Undang anggota tim untuk membantu mengelola percakapan pelanggan bersama.
      </p>

      {skipped ? (
        <div className="flex items-center gap-2 text-sm text-[#8a8580] mb-4">
          <div className="w-5 h-5 rounded-full bg-[#f0ede8] flex items-center justify-center">
            <span className="text-xs">—</span>
          </div>
          dilewati
        </div>
      ) : (
        <form onSubmit={handleInvite} className="space-y-3 mb-4">
          <div>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nama anggota tim"
              className="w-full px-3 py-2.5 rounded-xl border border-[#e5e2dd] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55]"
            />
          </div>
          <div>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email@example.com"
              required
              className="w-full px-3 py-2.5 rounded-xl border border-[#e5e2dd] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55]"
            />
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          {success && <p className="text-xs text-green-600">{success}</p>}
          <button
            type="submit"
            disabled={loading || !email}
            className="w-full py-2.5 px-4 bg-[#3a7a55] hover:bg-[#1a5e3a] disabled:bg-[#f0ede8] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 size={14} className="animate-spin" /> : <Users size={14} />}
            {loading ? "Mengirim..." : "Kirim Undangan"}
          </button>
        </form>
      )}

      <div className="flex gap-3">
        <button
          onClick={onNext}
          className="flex-1 py-2.5 px-4 bg-[#3a7a55] hover:bg-[#1a5e3a] text-white text-sm font-semibold rounded-xl transition-all"
        >
          Lanjut
        </button>
        <button
          onClick={onSkip}
          className="px-4 py-2.5 border border-[#e5e2dd] rounded-xl text-sm text-[#8a8580] hover:bg-[#f5f4f0] transition-colors"
        >
          Lewati
        </button>
      </div>
    </div>
  )
}

// ===== Step 5: Done =====
function DoneStep({ onFinish, skipping }: { onFinish: () => void; skipping: Record<number, boolean> }) {
  return (
    <div className="py-8 text-center">
      {/* Success checkmark */}
      <div className="w-20 h-20 rounded-full bg-[#dcfce7] flex items-center justify-center mx-auto mb-6 animate-[fade-in_0.3s_ease-out]">
        <CheckCircle size={40} className="text-[#16a34a]" />
      </div>

      <h2 className="text-2xl font-semibold text-[#111111] mb-2" style={{ fontFamily: "var(--font-outfit)" }}>
        Akun Anda Siap!
      </h2>
      <p className="text-sm text-[#8a8580] mb-8">
        Semua persiapan已基本完成.<br />Sekarang Anda bisa mengelola customer service dengan mudah.
      </p>

      {/* Summary */}
      <div className="bg-[#fafaf8] rounded-xl p-4 mb-8 text-left">
        <p className="text-xs font-semibold text-[#8a8580] uppercase tracking-wide mb-3">Ringkasan</p>
        <div className="space-y-2">
          {[
            { label: "WhatsApp Business", done: !skipping[2] },
            { label: "AI Auto-Balas", done: !skipping[3] },
            { label: "Undang Tim", done: !skipping[4] },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-2.5">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center ${item.done ? "bg-[#dcfce7]" : "bg-[#f0ede8]"}`}>
                {item.done ? (
                  <Check size={12} className="text-[#16a34a]" />
                ) : (
                  <span className="text-xs text-[#8a8580]">—</span>
                )}
              </div>
              <span className={`text-sm ${item.done ? "text-[#111111]" : "text-[#8a8580]"}`}>
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={onFinish}
        className="w-full py-3 px-4 bg-[#3a7a55] hover:bg-[#1a5e3a] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 shadow-sm"
      >
        Masuk Dashboard
        <ArrowRight size={16} />
      </button>
    </div>
  )
}