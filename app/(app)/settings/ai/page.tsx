"use client"

import { useState } from "react"
import useSWR, { useSWRConfig } from "swr"
import { Brain, MessageSquare, Clock, Tag, Loader2, CheckCircle2 } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface AIConfig {
  isEnabled: boolean
  tone: "friendly" | "formal" | "casual" | null
  sopContext: string | null
  fallbackReply: string | null
  workingHours: {
    start: string
    end: string
    timezone: string
  } | null
  dailyRecapEnabled: boolean
  dailyRecapTime: string | null
}

interface ConfigResponse {
  config: AIConfig | null
}

interface IntentCount {
  intent: string
  count: number
}

interface IntentStatsResponse {
  stats: IntentCount[]
}

export default function AIPage() {
  const { mutate } = useSWRConfig()
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")

  const [autoReply, setAutoReply] = useState(true)
  const [workingHoursEnabled, setWorkingHoursEnabled] = useState(false)
  const [tone, setTone] = useState("friendly")
  const [workingStart, setWorkingStart] = useState("08:00")
  const [workingEnd, setWorkingEnd] = useState("18:00")
  const [offHoursMessage, setOffHoursMessage] = useState("")
  const [sopContext, setSopContext] = useState("")
  const [fallbackReply, setFallbackReply] = useState("")

  const { data: configData } = useSWR<ConfigResponse>("/api/ai/config", fetcher)
  const config = configData?.config

  async function handleSave() {
    setLoading(true)
    setError("")
    setSuccess("")

    try {
      const res = await fetch("/api/ai/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          isEnabled: autoReply,
          tone,
          sopContext,
          fallbackReply,
          workingHours: workingHoursEnabled ? { start: workingStart, end: workingEnd } : undefined,
          dailyRecapEnabled: false,
          dailyRecapTime: null,
        }),
      })

      if (!res.ok) {
        const data = await res.json()
        setError(data.error || "Gagal menyimpan")
        return
      }

      setSuccess("Pengaturan berhasil disimpan")
      mutate("/api/ai/config")
    } catch {
      setError("Terjadi kesalahan. Coba lagi.")
    } finally {
      setLoading(false)
    }
  }

  const intentTypes = [
    { name: "ORDER", label: "Pesanan", color: "bg-green-100 text-green-700", count: 45 },
    { name: "PRODUCT_INQUIRY", label: "Pertanyaan Produk", color: "bg-blue-100 text-blue-700", count: 32 },
    { name: "COMPLAINT", label: "Keluhan", color: "bg-red-100 text-red-700", count: 12 },
    { name: "FOLLOW_UP", label: "Tindak Lanjut", color: "bg-yellow-100 text-yellow-700", count: 18 },
    { name: "GENERAL", label: "Umum", color: "bg-gray-100 text-gray-700", count: 23 },
  ]

  return (
    <div className="p-6 max-w-3xl">
      <h1
        className="text-2xl font-semibold text-on-surface mb-6"
        style={{ fontFamily: "Instrument Serif, serif" }}
      >
        AI & Otomatisasi
      </h1>

      {success && (
        <div className="mb-4 bg-green-50 border border-green-200 rounded-lg px-4 py-3 text-sm text-green-700 flex items-center gap-2">
          <CheckCircle2 size={16} />
          {success}
        </div>
      )}

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="space-y-6">
        {/* Auto-Reply Settings */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Auto-Balas</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-on-surface">Aktifkan Auto-Balas</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Otomatis menanggapi pesan pelanggan
                </p>
              </div>
              <button
                onClick={() => setAutoReply(!autoReply)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  autoReply ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    autoReply ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">
                Gaya Respons Default
              </label>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm"
              >
                <option value="friendly">Ramah & Profesional</option>
                <option value="formal">Formal</option>
                <option value="casual">Casual</option>
              </select>
            </div>
          </div>
        </div>

        {/* Working Hours */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Jam Kerja</h2>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-on-surface">Patuhi Jam Kerja</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Hanya kirim auto-balas selama jam kerja
                </p>
              </div>
              <button
                onClick={() => setWorkingHoursEnabled(!workingHoursEnabled)}
                className={`w-11 h-6 rounded-full transition-colors relative ${
                  workingHoursEnabled ? "bg-primary" : "bg-muted"
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${
                    workingHoursEnabled ? "left-6" : "left-1"
                  }`}
                />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1.5">Jam Mulai</label>
                <input
                  type="time"
                  value={workingStart}
                  onChange={(e) => setWorkingStart(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-on-surface mb-1.5">Jam Selesai</label>
                <input
                  type="time"
                  value={workingEnd}
                  onChange={(e) => setWorkingEnd(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-on-surface mb-1.5">
                Pesan Di Luar Jam Kerja
              </label>
              <textarea
                value={offHoursMessage}
                onChange={(e) => setOffHoursMessage(e.target.value)}
                placeholder="Maaf, kami saat ini sedang offline. Pesan Anda akan dibalas saat jam kerja."
                rows={3}
                className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground resize-none"
              />
            </div>
          </div>
        </div>

        {/* SOP Context */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Tag size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Konteks SOP</h2>
          </div>
          <textarea
            value={sopContext}
            onChange={(e) => setSopContext(e.target.value)}
            placeholder="Contoh: Kami adalah toko elektronik yang menjual smartphone, laptop, dan aksesoris. Kami mengirim via JNE, J&T, dan SiCepat. Minimum order Rp 100.000 untuk free ongkir..."
            rows={5}
            maxLength={5000}
            className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground resize-none"
          />
          <p className="text-xs text-muted-foreground mt-1">{sopContext.length}/5000 karakter</p>
        </div>

        {/* Fallback Reply */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <MessageSquare size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Pesan Fallback</h2>
          </div>
          <textarea
            value={fallbackReply}
            onChange={(e) => setFallbackReply(e.target.value)}
            placeholder="Terima kasih sudah menghubungi! Kami akan segera merespons secepat mungkin."
            rows={3}
            maxLength={1000}
            className="w-full px-3.5 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground resize-none"
          />
          <p className="text-xs text-muted-foreground mt-1">{fallbackReply.length}/1000 karakter</p>
        </div>

        {/* Intent Classification */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Tag size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Klasifikasi Intent</h2>
          </div>

          <p className="text-xs text-muted-foreground mb-4">
            AI secara otomatis mengklasifikasikan pesan masuk ke dalam kategori untuk routing dan respons
            yang lebih baik.
          </p>

          <div className="space-y-2">
            {intentTypes.map((intent) => (
              <div
                key={intent.name}
                className="flex items-center justify-between py-2 border-b border-border last:border-0"
              >
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${intent.color}`}
                >
                  {intent.label}
                </span>
                <span className="text-sm text-on-surface-variant">
                  {intent.count} minggu ini
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Model */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-center gap-2 mb-4">
            <Brain size={18} className="text-primary" />
            <h2 className="text-sm font-semibold text-on-surface">Model AI</h2>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-on-surface">Google Gemini 2.0 Flash</p>
              <p className="text-xs text-muted-foreground mt-0.5">Saat ini aktif</p>
            </div>
            <button className="px-4 py-2 text-sm font-medium border border-border rounded-lg hover:bg-accent transition-colors">
              Ganti Model
            </button>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={loading}
            className="px-6 py-2.5 bg-primary hover:bg-primary-600 disabled:bg-muted text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            {loading && <Loader2 size={16} className="animate-spin" />}
            {loading ? "Menyimpan..." : "Simpan Perubahan"}
          </button>
        </div>
      </div>
    </div>
  )
}