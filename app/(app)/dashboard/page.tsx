"use client"

import useSWR from "swr"
import Link from "next/link"
import {
  MessageSquare,
  Users,
  ShoppingCart,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  RefreshCw,
  Send,
  BarChart3,
} from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface Metrics {
  totalOrders: number
  totalOrdersTrend: string
  totalRevenue: number
  revenueTrend: string
  openConversations: number
  conversationsTrend: string
  aiDeflectionRate: string
  deflectionTrend: string
  waitingCount: number
  aiInsight: string
}

function formatRupiah(num: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num)
}

function formatTrend(trend: string): { positive: boolean; text: string } {
  return {
    positive: trend.startsWith("↑"),
    text: trend,
  }
}

export default function DashboardPage() {
  const { data: metrics, error, isLoading, mutate } = useSWR<Metrics>("/api/metrics", fetcher, {
    refreshInterval: 30000,
    revalidateOnFocus: true,
  })

  const kpiCards = metrics
    ? [
        {
          label: "Total Pesanan",
          value: metrics.totalOrders.toString(),
          change: metrics.totalOrdersTrend,
          icon: ShoppingCart,
          positive: metrics.totalOrdersTrend.startsWith("↑"),
        },
        {
          label: "Total Revenue",
          value: formatRupiah(metrics.totalRevenue),
          change: metrics.revenueTrend,
          icon: TrendingUp,
          positive: metrics.revenueTrend.startsWith("↑"),
        },
        {
          label: "Percakapan Aktif",
          value: metrics.openConversations.toString(),
          change: metrics.conversationsTrend,
          icon: MessageSquare,
          positive: !metrics.conversationsTrend.startsWith("↓"),
        },
        {
          label: "AI Deflection Rate",
          value: `${metrics.aiDeflectionRate}%`,
          change: metrics.deflectionTrend,
          icon: BarChart3,
          positive: metrics.deflectionTrend.startsWith("↑"),
        },
        {
          label: "Menunggu Respons",
          value: metrics.waitingCount.toString(),
          change: null,
          icon: Users,
          positive: false,
        },
      ]
    : []

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1
            className="text-2xl font-semibold text-on-surface"
            style={{ fontFamily: "Instrument Serif, serif" }}
          >
            Dashboard
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            {new Date().toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
        <button
          onClick={() => mutate()}
          className="px-3 py-2 border border-border rounded-lg hover:bg-accent transition-colors flex items-center gap-2 text-sm text-on-surface-variant"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="bg-card rounded-xl border border-border p-5 animate-pulse"
            >
              <div className="h-4 bg-muted rounded w-24 mb-3" />
              <div className="h-8 bg-muted rounded w-16 mb-2" />
              <div className="h-3 bg-muted rounded w-20" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          Gagal memuat data.{" "}
          <button onClick={() => mutate()} className="underline font-medium">
            Coba lagi
          </button>
        </div>
      ) : metrics ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {kpiCards.map((card) => (
            <div key={card.label} className="bg-card rounded-xl border border-border p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-medium text-on-surface-variant uppercase tracking-wide">
                  {card.label}
                </span>
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                  <card.icon size={16} className="text-primary" />
                </div>
              </div>
              <div className="text-2xl font-semibold text-on-surface mb-1">{card.value}</div>
              {card.change && (
                <div className="flex items-center gap-1">
                  {card.positive ? (
                    <TrendingUp size={14} className="text-green-600" />
                  ) : (
                    <TrendingDown size={14} className="text-red-500" />
                  )}
                  <span
                    className={`text-xs font-medium ${
                      card.positive ? "text-green-600" : "text-red-500"
                    }`}
                  >
                    {card.change}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : null}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/bulk-message"
          className="px-4 py-2.5 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <Send size={14} />
          Kirim Pesan Massal
        </Link>
        <Link
          href="/settings/reports"
          className="px-4 py-2.5 border border-border bg-card hover:bg-accent text-on-surface text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
        >
          <BarChart3 size={14} />
          Lihat Laporan AI
        </Link>
      </div>

      {/* AI Insight */}
      {metrics?.aiInsight && (
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <BarChart3 size={14} className="text-primary" />
            </div>
            <div>
              <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-1">
                AI Insight
              </p>
              <p className="text-sm text-on-surface">{metrics.aiInsight}</p>
            </div>
          </div>
        </div>
      )}

      {/* Activity Feed */}
      <div className="bg-card rounded-xl border border-border">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-on-surface">Aktivitas Terbaru</h2>
          <Link
            href="/conversations"
            className="text-xs text-primary hover:text-primary-600 font-medium flex items-center gap-1"
          >
            Lihat semua <ArrowRight size={12} />
          </Link>
        </div>
        <div className="px-5 py-4">
          <p className="text-sm text-on-surface-variant text-center py-4">
            Hubungkan WhatsApp untuk melihat aktivitas terbaru
          </p>
        </div>
      </div>
    </div>
  )
}