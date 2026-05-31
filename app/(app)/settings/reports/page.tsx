"use client"

import { useState } from "react"
import useSWR from "swr"
import { BarChart3, Download, TrendingUp, MessageSquare, Users, ShoppingCart, Loader2 } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface OverviewMetric {
  value: number
  change: string | null
}

interface ReportData {
  period: string
  overview: {
    conversations: OverviewMetric
    customers: OverviewMetric
    orders: OverviewMetric
    revenue: OverviewMetric
    responseRate: OverviewMetric
  }
  dailyData: { day: string; conversations: number; orders: number }[]
  topProducts: { name: string; orders: number }[]
}

function formatRupiah(num: number): string {
  if (num >= 1_000_000) return `Rp${(num / 1_000_000).toFixed(1)}jt`
  if (num >= 1_000) return `Rp${(num / 1_000).toFixed(0)}rb`
  return `Rp${num.toLocaleString("id-ID")}`
}

export default function ReportsPage() {
  const [period, setPeriod] = useState("7d")
  const [activeTab, setActiveTab] = useState("overview")

  const { data, isLoading } = useSWR<ReportData>(
    `/api/reports?period=${period}`,
    fetcher,
    { refreshInterval: 60000 }
  )

  const dailyData = data?.dailyData || []
  const maxConversations = Math.max(...dailyData.map((d) => d.conversations), 1)

  const metrics = data?.overview
    ? [
        { key: "conversations", label: "Percakapan", value: data.overview.conversations.value, icon: MessageSquare },
        { key: "customers", label: "Pelanggan Baru", value: data.overview.customers.value, icon: Users },
        { key: "orders", label: "Pesanan", value: data.overview.orders.value, icon: ShoppingCart },
        { key: "responseRate", label: "Response Rate", value: `${data.overview.responseRate.value}%`, icon: TrendingUp },
      ]
    : []

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1
          className="text-2xl font-semibold text-on-surface"
          style={{ fontFamily: "var(--font-outfit)" }}
        >
          Laporan & Analitik
        </h1>
        <div className="flex items-center gap-2">
          <select
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            className="px-3 py-2 rounded-lg border border-border bg-background text-on-surface text-sm"
          >
            <option value="7d">7 hari terakhir</option>
            <option value="30d">30 hari terakhir</option>
            <option value="90d">90 hari terakhir</option>
          </select>
          <a
            href={`/api/orders/export?period=${period}`}
            className="px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors flex items-center gap-2"
          >
            <Download size={14} />
            Export
          </a>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border mb-6">
        {["overview", "conversations", "customers", "orders"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors capitalize ${
              activeTab === tab
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-on-surface"
            }`}
          >
            {tab === "overview" ? "Ringkasan" : tab}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={24} className="animate-spin text-muted-foreground" />
        </div>
      ) : !data ? (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700">
          Gagal memuat laporan.
        </div>
      ) : (
        <>
          {/* Overview Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {metrics.map((m) => {
              const Icon = m.icon
              return (
                <div key={m.key} className="bg-card rounded-xl border border-border p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <Icon size={16} />
                    </div>
                  </div>
                  <p className="text-2xl font-semibold text-on-surface">{m.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{m.label}</p>
                </div>
              )
            })}
          </div>

          {/* Chart */}
          <div className="bg-card rounded-xl border border-border p-6 mb-6">
            <h2 className="text-sm font-semibold text-on-surface mb-4">Percakapan & Pesanan</h2>
            {dailyData.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Belum ada data untuk periode ini</p>
            ) : (
              <>
                <div className="flex items-end gap-4 h-48">
                  {dailyData.map((d) => (
                    <div key={d.day} className="flex-1 flex flex-col items-center gap-2">
                      <div className="w-full flex gap-2 items-end flex-1">
                        <div
                          className="flex-1 bg-primary/20 rounded-t-md relative"
                          style={{ height: `${Math.max((d.conversations / maxConversations) * 100, 4)}%` }}
                        >
                          <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs text-on-surface">
                            {d.conversations}
                          </div>
                        </div>
                        <div
                          className="flex-1 bg-primary rounded-t-md relative"
                          style={{ height: `${Math.max((d.orders / maxConversations) * 100, 4)}%` }}
                        >
                          <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-xs text-white">
                            {d.orders}
                          </div>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">{d.day}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-6 mt-4">
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-primary/20" />
                    <span className="text-xs text-muted-foreground">Percakapan</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-primary" />
                    <span className="text-xs text-muted-foreground">Pesanan</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Top Products */}
          {data.topProducts && data.topProducts.length > 0 && (
            <div className="bg-card rounded-xl border border-border p-6">
              <h2 className="text-sm font-semibold text-on-surface mb-4">Produk Teratas Minggu Ini</h2>
              <div className="space-y-3">
                {data.topProducts.map((product, index) => (
                  <div
                    key={product.name}
                    className="flex items-center justify-between py-2 border-b border-border last:border-0"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium text-muted-foreground w-4">{index + 1}</span>
                      <span className="text-sm font-medium text-on-surface">{product.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-on-surface">{product.orders} terjual</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
