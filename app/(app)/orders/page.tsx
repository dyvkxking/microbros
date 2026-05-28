"use client"

import { useState } from "react"
import Link from "next/link"
import useSWR from "swr"
import { Search, Plus, ShoppingCart, Clock, Loader2, X } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface Order {
  id: string
  type: "INCOME" | "EXPENSE"
  amount: string
  paymentStatus: "pending" | "recorded" | "confirmed" | "cancelled"
  category: string | null
  description: string | null
  createdAt: string
  customer: { id: string; name: string | null; phone: string }
  _count?: { items: number }
}

interface OrdersResponse {
  orders: Order[]
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function formatRelativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 60) return `${min}m ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  recorded: "bg-green-100 text-green-700",
  confirmed: "bg-blue-100 text-blue-700",
  cancelled: "bg-red-100 text-red-700",
}

const statusLabels: Record<string, string> = {
  pending: "Menunggu",
  recorded: "Lunas",
  confirmed: "Dikonfirmasi",
  cancelled: "Dibatalkan",
}

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState("all")
  const [search, setSearch] = useState("")
  const [showAddModal, setShowAddModal] = useState(false)

  const { data, isLoading, mutate } = useSWR<OrdersResponse>("/api/orders", fetcher)
  const orders = data?.orders || []

  const filtered = orders.filter((o) => {
    const matchesSearch =
      o.customer.name?.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase())
    const matchesTab =
      activeTab === "all" ||
      (activeTab === "delivered" && (o.paymentStatus === "recorded" || o.paymentStatus === "confirmed")) ||
      o.paymentStatus === activeTab
    return matchesSearch && matchesTab
  })

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center justify-between mb-4">
          <h1
            className="text-xl font-semibold text-on-surface"
            style={{ fontFamily: "Instrument Serif, serif" }}
          >
            Pesanan
          </h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Tambah Pesanan
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-border -mb-4 overflow-x-auto">
          {[
            { label: "Semua", value: "all" },
            { label: "Menunggu", value: "pending" },
            { label: "Lunas", value: "delivered" },
            { label: "Dibatalkan", value: "cancelled" },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                activeTab === tab.value
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-on-surface"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="px-6 py-3 border-b border-border bg-background">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari ID pesanan atau nama pelanggan..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {isLoading ? (
          <div className="flex items-center justify-center h-32">
            <Loader2 size={20} className="animate-spin text-muted-foreground" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-center px-6">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
              <ShoppingCart size={24} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-on-surface">Belum ada pesanan</p>
            <p className="text-xs text-muted-foreground mt-1">Pesanan akan muncul di sini setelah dibuat</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-background sticky top-0">
              <tr className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide border-b border-border">
                <th className="px-6 py-3">Pesanan</th>
                <th className="px-6 py-3">Pelanggan</th>
                <th className="px-6 py-3">Items</th>
                <th className="px-6 py-3">Total</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((order) => (
                <tr key={order.id} className="hover:bg-accent transition-colors">
                  <td className="px-6 py-4">
                    <Link
                      href={`/orders/${order.id}`}
                      className="text-sm font-medium text-primary hover:text-primary-600"
                    >
                      {order.id}
                    </Link>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-medium text-on-surface">
                      {order.customer.name || order.customer.phone}
                    </p>
                    <p className="text-xs text-muted-foreground">{order.customer.phone}</p>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5">
                      <ShoppingCart size={12} className="text-muted-foreground" />
                      <span className="text-sm text-on-surface-variant">
                        {order._count?.items || 0} items
                      </span>
                    </div>
                    {order.description && (
                      <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                        {order.description}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-on-surface">
                      {formatRupiah(Number(order.amount))}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        statusColors[order.paymentStatus] || "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {statusLabels[order.paymentStatus] || order.paymentStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5">
                      <Clock size={12} className="text-muted-foreground" />
                      <span className="text-sm text-on-surface-variant">
                        {formatRelativeTime(order.createdAt)}
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Add Order Modal Placeholder */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card rounded-xl border border-border p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-on-surface">Tambah Pesanan</h2>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded-lg hover:bg-accent text-muted-foreground"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-sm text-on-surface-variant">
              Form tambah pesanan — hubungkan ke percakapan untuk membuat pesanan dari pesan pelanggan.
            </p>
            <button
              onClick={() => setShowAddModal(false)}
              className="mt-4 w-full py-2.5 border border-border rounded-lg text-sm font-medium hover:bg-accent transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  )
}