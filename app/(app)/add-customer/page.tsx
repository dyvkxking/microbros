"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Phone, User, Loader2, CheckCircle2, XCircle } from "lucide-react"
import { Card } from "@/components/design-system"

export default function AddCustomerPage() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [phone, setPhone] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const res = await fetch("/api/customers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name || null, phone }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Gagal menambahkan pelanggan")
        return
      }

      setSuccess(true)
      setTimeout(() => router.push("/customers"), 1500)
    } catch {
      setError("Terjadi kesalahan jaringan")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <div className="bg-white border-b border-[#e5e2dd] px-6 py-4">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <Link
            href="/customers"
            className="p-2 rounded-xl hover:bg-[#f0ede8] text-[#8a8580] transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <h1
            className="text-xl font-semibold text-[#111111]"
            style={{ fontFamily: "var(--font-outfit)" }}
          >
            Tambah Pelanggan
          </h1>
        </div>
      </div>

      <div className="p-6 max-w-lg mx-auto">
        {success ? (
          <Card className="!p-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#dcfce7] flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 size={24} className="text-[#16a34a]" />
            </div>
            <h2 className="text-lg font-semibold text-[#111111]">Pelanggan Ditambahkan</h2>
            <p className="text-sm text-[#8a8580] mt-1">Mengalihkan ke daftar pelanggan...</p>
          </Card>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <Card>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">
                    Nama Pelanggan <span className="text-[#8a8580] font-normal">(opsional)</span>
                  </label>
                  <div className="relative">
                    <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8580]" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Nama lengkap atau nama bisnis"
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-[#e5e2dd] bg-[#fafaf8] text-[#111111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#404942] mb-1.5 uppercase tracking-wide">
                    Nomor WhatsApp <span className="text-[#dc2626]">*</span>
                  </label>
                  <div className="relative">
                    <Phone size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8580]" />
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="08xxxxxxxxx atau +628xxxxxxxxx"
                      required
                      className="w-full pl-8 pr-4 py-3 rounded-xl border border-[#e5e2dd] bg-[#fafaf8] text-[#111111] text-sm placeholder:text-[#8a8580] focus:outline-none focus:ring-2 focus:ring-[#3a7a55]/20 focus:border-[#3a7a55] transition-all"
                    />
                  </div>
                  <p className="text-xs text-[#8a8580] mt-1">
                    Nomor WhatsApp aktif pelanggan — contoh: 081234567890
                  </p>
                </div>
              </div>
            </Card>

            {error && (
              <div className="flex items-center gap-2 px-4 py-3 bg-[#fee2e2] border border-[#fecaca] rounded-xl text-sm text-[#dc2626]">
                <XCircle size={14} />
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <Link
                href="/customers"
                className="flex-1 py-3 px-4 text-center border border-[#e5e2dd] text-[#404942] text-sm font-semibold rounded-xl hover:bg-[#f5f4f0] transition-colors"
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={loading || !phone}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-[#3a7a55] hover:bg-[#1a5e3a] disabled:bg-[#f0ede8] text-white disabled:text-[#8a8580] text-sm font-semibold rounded-xl transition-all shadow-sm"
              >
                {loading ? (
                  <>
                    <Loader2 size={14} className="animate-spin" />
                    Menyimpan...
                  </>
                ) : (
                  "Tambah Pelanggan"
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
