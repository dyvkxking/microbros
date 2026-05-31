"use client"

import useSWR from "swr"
import {
  Brain,
  TrendingUp,
  MessageSquare,
  ShoppingCart,
  AlertTriangle,
  Clock,
  BarChart3,
  Loader2,
  ArrowLeft,
} from "lucide-react"
import Link from "next/link"
import { Card } from "@/components/design-system"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface IntentCount {
  intent: string
  count: number
}

interface IntentStatsResponse {
  stats: IntentCount[]
}

const intentLabels: Record<string, string> = {
  ORDER: "Pesanan",
  COMPLAINT: "Keluhan",
  PRODUCT_INQUIRY: "Pertanyaan Produk",
  FOLLOW_UP: "Tindak Lanjut",
  GENERAL: "Umum",
}

const intentStyles: Record<string, { bg: string; text: string; icon: string }> = {
  ORDER: { bg: "bg-[#dcfce7]", text: "text-[#16a34a]", icon: "🏢" },
  COMPLAINT: { bg: "bg-[#fee2e2]", text: "text-[#dc2626]", icon: "⚠️" },
  PRODUCT_INQUIRY: { bg: "bg-[#dbeafe]", text: "text-[#2563eb]", icon: "💬" },
  FOLLOW_UP: { bg: "bg-[#fef9c3]", text: "text-[#ca8a04]", icon: "🔄" },
  GENERAL: { bg: "bg-[#f0ede8]", text: "text-[#6b6b6b]", icon: "💭" },
}

export default function AIInsightsPage() {
  const { data: intentData, isLoading: intentsLoading } = useSWR<IntentStatsResponse>(
    "/api/ai/intent-stats",
    fetcher
  )
  const intentStats = intentData?.stats || []

  const total = intentStats.reduce((sum, s) => sum + s.count, 0)

  return (
    <div className="min-h-screen bg-[#fafaf8]">
      {/* Header */}
      <div className="bg-white border-b border-[#e5e2dd] px-6 py-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-4 mb-4">
            <Link
              href="/dashboard"
              className="p-2 rounded-xl hover:bg-[#f0ede8] text-[#8a8580] transition-colors"
            >
              <ArrowLeft size={18} />
            </Link>
            <div className="w-10 h-10 rounded-xl bg-[#3a7a55]/10 flex items-center justify-center text-[#3a7a55]">
              <Brain size={20} />
            </div>
            <div>
              <h1
                className="text-2xl font-semibold text-[#111111]"
                style={{ fontFamily: "var(--font-outfit)" }}
              >
                AI Insights
              </h1>
              <p className="text-sm text-[#8a8580]">
                Analisis intent pesan pelanggan menggunakan AI
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto space-y-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {intentStats.map((stat) => {
            const style = intentStyles[stat.intent] || { bg: "bg-[#f0ede8]", text: "text-[#6b6b6b]", icon: "❓" }
            const pct = total > 0 ? Math.round((stat.count / total) * 100) : 0
            return (
              <Card key={stat.intent} className="!p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${style.bg} ${style.text}`}>
                      {intentLabels[stat.intent] || stat.intent}
                    </p>
                    <p className="text-2xl font-bold text-[#111111] mt-2">{stat.count}</p>
                    <p className="text-xs text-[#8a8580]">{pct}% dari total</p>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>

        {/* Intent Breakdown */}
        <Card>
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 size={16} className="text-[#8a8580]" />
            <h2 className="text-sm font-semibold text-[#111111]">Distribusi Intent</h2>
          </div>

          {intentsLoading ? (
            <div className="flex items-center justify-center h-32">
              <Loader2 size={20} className="animate-spin text-[#8a8580]" />
            </div>
          ) : intentStats.length === 0 ? (
            <div className="py-8 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#f0ede8] flex items-center justify-center mx-auto mb-3">
                <Brain size={20} className="text-[#8a8580]" />
              </div>
              <p className="text-sm font-semibold text-[#111111]">Belum ada data</p>
              <p className="text-xs text-[#8a8580] mt-1">
                Data intent akan muncul setelah ada pesan masuk dari pelanggan
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {intentStats.map((stat) => {
                const style = intentStyles[stat.intent] || { bg: "bg-[#f0ede8]", text: "text-[#6b6b6b]", icon: "❓" }
                const pct = total > 0 ? Math.round((stat.count / total) * 100) : 0
                return (
                  <div key={stat.intent}>
                    <div className="flex items-center justify-between mb-1">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${style.bg} ${style.text}`}>
                        {intentLabels[stat.intent] || stat.intent}
                      </span>
                      <span className="text-xs text-[#8a8580]">{stat.count} pesan ({pct}%)</span>
                    </div>
                    <div className="w-full h-2 bg-[#f0ede8] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${style.bg.replace("bg-", "bg-").split(" ")[0]}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Card>

        {/* AI Recommendations */}
        <Card>
          <div className="flex items-center gap-2 mb-5">
            <TrendingUp size={16} className="text-[#8a8580]" />
            <h2 className="text-sm font-semibold text-[#111111]">Rekomendasi AI</h2>
          </div>
          <div className="space-y-3">
            {intentStats.length === 0 ? (
              <p className="text-sm text-[#8a8580] text-center py-4">
                Aktifkan AI Insights dengan menghubungkan akun WhatsApp Business Anda.
              </p>
            ) : (
              <>
                {intentStats
                  .filter((s) => s.intent === "ORDER")
                  .map((stat) => (
                    <div key={stat.intent} className="flex items-start gap-3 p-3 bg-[#dcfce7]/30 rounded-xl">
                      <ShoppingCart size={16} className="text-[#16a34a] mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-[#111111]">Peningkatan intent pesanan</p>
                        <p className="text-xs text-[#8a8580] mt-0.5">
                          {stat.count} pesan classified sebagai ORDER. Pertimbangkan untuk mengoptimasi alur pengambilan pesanan otomatis.
                        </p>
                      </div>
                    </div>
                  ))}
                {intentStats
                  .filter((s) => s.intent === "COMPLAINT")
                  .map((stat) => (
                    <div key={stat.intent} className="flex items-start gap-3 p-3 bg-[#fee2e2]/30 rounded-xl">
                      <AlertTriangle size={16} className="text-[#dc2626] mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-[#111111]">Keluhan pelanggan meningkat</p>
                        <p className="text-xs text-[#8a8580] mt-0.5">
                          {stat.count} pesan classified sebagai COMPLAINT. Periksa escalation rules dan pastikan respons cepat.
                        </p>
                      </div>
                    </div>
                  ))}
                <div className="flex items-start gap-3 p-3 bg-[#dbeafe]/30 rounded-xl">
                  <MessageSquare size={16} className="text-[#2563eb] mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-[#111111]">Update Konteks SOP</p>
                    <p className="text-xs text-[#8a8580] mt-0.5">
                      Pastikan Konteks SOP di Pengaturan AI selalu up-to-date agar AI memberikan jawaban yang akurat.
                    </p>
                    <Link
                      href="/settings/ai"
                      className="inline-flex items-center gap-1 text-xs text-[#3a7a55] font-medium mt-2 hover:underline"
                    >
                      Buka Pengaturan AI
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
