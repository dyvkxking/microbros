"use client"
import { useState, useCallback } from "react"
import useSWR from "swr"
import { OrderListItem } from "@/components/order/list-item"
import { OrderPreviewPanel } from "@/components/order/preview-panel"
import { Skeleton } from "@/components/ui/skeleton"

const fetcher = (url: string) => fetch(url).then(r => r.json())
const customerFetcher = (url: string) => fetch(url).then(r => r.json())

const statusOptions = ["Semua", "Menunggu", "Diproses", "Dikirim", "Selesai"]
const paymentOptions = ["Semua", "Lunas", "Belum Bayar", "Refund"]
const categoryOptions = ["sales", "expense"]

function AddOrderModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const { data: customerData } = useSWR("/api/customers", customerFetcher)
  const [customerId, setCustomerId] = useState("")
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("sales")
  const [description, setDescription] = useState("")
  const [items, setItems] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!customerId || !amount) {
      setError("Pelanggan dan jumlah harus diisi.")
      return
    }
    setLoading(true)
    setError("")
    try {
      const itemsJson = items ? JSON.parse(items) : {}
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId, amount: Number(amount), category, description, items: itemsJson }),
      })
      if (!res.ok) {
        const d = await res.json()
        throw new Error(d.error || "Gagal membuat pesanan")
      }
      onSuccess()
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl w-full max-w-lg mx-4 overflow-hidden">
        <div className="px-6 py-5 border-b border-[#f0ede8] flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#111]">Tambah Pesanan Baru</h2>
          <button onClick={onClose} className="text-[#aaa] hover:text-[#111] transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="px-4 py-3 rounded-lg bg-[#ffdad6] text-[#ba1a1a] text-sm">{error}</div>}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] mb-1.5">Pelanggan</label>
            <select
              value={customerId}
              onChange={e => setCustomerId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#e0ddd8] text-sm text-[#111] bg-[#f7f5f2] outline-none cursor-pointer"
              required
            >
              <option value="">Pilih pelanggan...</option>
              {(customerData?.customers || []).map((c: any) => (
                <option key={c.id} value={c.id}>{c.name || c.phone || c.id}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] mb-1.5">Jumlah (Rp)</label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              placeholder="0"
              className="w-full px-3 py-2.5 rounded-lg border border-[#e0ddd8] text-sm text-[#111] bg-[#f7f5f2] outline-none"
              required
              min="0"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] mb-1.5">Kategori</label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-[#e0ddd8] text-sm text-[#111] bg-[#f7f5f2] outline-none cursor-pointer"
            >
              <option value="sales">Penjualan</option>
              <option value="expense">Pengeluaran</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] mb-1.5">Deskripsi</label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Opsional"
              className="w-full px-3 py-2.5 rounded-lg border border-[#e0ddd8] text-sm text-[#111] bg-[#f7f5f2] outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] mb-1.5">Items (JSON)</label>
            <textarea
              value={items}
              onChange={e => setItems(e.target.value)}
              placeholder='[{"name": "Produk A", "qty": 1, "price": 50000}]'
              rows={3}
              className="w-full px-3 py-2.5 rounded-lg border border-[#e0ddd8] text-sm text-[#111] bg-[#f7f5f2] outline-none resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-[#e0ddd8] text-sm font-medium text-[#111] hover:bg-[#f7f5f2] transition-colors">
              Batal
            </button>
            <button type="submit" disabled={loading} className="px-4 py-2 rounded-lg bg-[#111] text-sm font-medium text-white hover:bg-[#333] transition-colors disabled:opacity-50">
              {loading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function OrdersPage() {
  const { data, isLoading, mutate } = useSWR("/api/orders", fetcher)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("Semua")
  const [paymentFilter, setPaymentFilter] = useState("Semua")
  const [dateRange, setDateRange] = useState("")
  const [showAddModal, setShowAddModal] = useState(false)
  const selectedOrder = data?.orders?.find((o: any) => o.id === selectedId)

  // Compute stats from orders
  const orders = data?.orders || []
  const stats = {
    delivered: orders.filter((o: any) => o.paymentStatus === "recorded" || o.paymentStatus === "confirmed").length,
    pending: orders.filter((o: any) => o.paymentStatus === "pending").length,
    cancelled: orders.filter((o: any) => o.paymentStatus === "cancelled").length,
  }

  // Filter orders
  const filtered = orders.filter((o: any) => {
    if (search && !`${o.id} ${o.customer?.name || ""} ${o.customer?.phone || ""}`.toLowerCase().includes(search.toLowerCase())) return false
    if (statusFilter !== "Semua" && o.paymentStatus !== statusFilter) return false
    if (paymentFilter !== "Semua") {
      if (paymentFilter === "Lunas" && o.paymentStatus !== "recorded" && o.paymentStatus !== "confirmed") return false
      if (paymentFilter === "Belum Bayar" && o.paymentStatus !== "pending") return false
    }
    return true
  })

  return (
    <div className="flex h-full">
      {/* Main content */}
      <div className="flex-1 overflow-auto">
        {/* Page header */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <span className="block w-5 h-px bg-[#9a6800]" />
            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#9a6800]">Logistik &amp; Penjualan</span>
          </div>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-[26px] font-serif font-normal tracking-[-0.02em] text-[#111] mb-1" style={{ fontFamily: "'Instrument Serif', serif" }}>
                Manajemen <em className="not-italic text-[#9a6800]">Pesanan</em>
              </h1>
              <p className="text-sm text-[#888] italic">Kelola siklus hidup pesanan pelanggan Anda.</p>
            </div>
            <div className="flex gap-2.5 mt-1">
              <button
                onClick={() => {
                  const params = new URLSearchParams()
                  if (statusFilter !== "Semua") params.set("status", statusFilter)
                  if (dateRange) params.set("dateFrom", dateRange)
                  if (search) params.set("search", search)
                  const url = "/api/orders/export" + (params.toString() ? "?" + params.toString() : "")
                  window.open(url, "_blank")
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#e0ddd8] text-sm font-medium text-[#111] bg-white hover:bg-[#f7f5f2] transition-colors"
              >
                <span className="material-symbols-outlined text-base">download</span>
                Ekspor CSV
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#111] text-sm font-medium text-white hover:bg-[#333] transition-colors"
              >
                <span className="material-symbols-outlined text-base">add</span>
                Tambah Pesanan
              </button>
            </div>
          </div>
        </div>

        {/* Filters card */}
        <div className="bg-white rounded-xl border border-[#f0ede8] p-5 mb-5">
          <div className="grid grid-cols-4 gap-4">
            {/* Search */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] mb-1.5">Cari Pesanan</div>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[17px] text-[#aaa]">search</span>
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="ID pesanan, nama pelanggan..."
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-[#e0ddd8] text-sm text-[#111] bg-[#f7f5f2] outline-none placeholder:text-[#aaa]"
                  style={{ fontFamily: "'Inter', sans-serif" }}
                />
              </div>
            </div>
            {/* Status filter */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] mb-1.5">Status Pesanan</div>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#e0ddd8] text-sm text-[#111] bg-[#f7f5f2] outline-none cursor-pointer appearance-none"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {statusOptions.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            {/* Payment filter */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] mb-1.5">Status Pembayaran</div>
              <select
                value={paymentFilter}
                onChange={e => setPaymentFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#e0ddd8] text-sm text-[#111] bg-[#f7f5f2] outline-none cursor-pointer appearance-none"
                style={{ fontFamily: "'Inter', sans-serif" }}
              >
                {paymentOptions.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            {/* Date range */}
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#999] mb-1.5">Rentang Tanggal</div>
              <input
                type="date"
                value={dateRange}
                onChange={e => setDateRange(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border border-[#e0ddd8] text-sm text-[#111] bg-[#f7f5f2] outline-none"
                style={{ fontFamily: "'Inter', sans-serif" }}
              />
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-4 mb-5">
          {[
            { label: "Selesai", value: stats.delivered, color: "#1a7a42", bg: "#dcf5e7" },
            { label: "Menunggu", value: stats.pending, color: "#9a6800", bg: "#fdecc8" },
            { label: "Dibatalkan", value: stats.cancelled, color: "#ba1a1a", bg: "#ffdad6" },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-xl border border-[#f0ede8] px-4 py-3 flex items-center gap-3">
              <div className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-sm text-[#888]">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Table card */}
        <div className="bg-white rounded-xl border border-[#f0ede8] overflow-hidden mb-5">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#f0ede8]">
            <div className="text-sm font-bold text-[#111]">Daftar Pesanan</div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold" style={{ background: "#f0ede8", color: "#666" }}>
              {filtered.length} pesanan
            </span>
          </div>

          <table className="w-full" style={{ borderCollapse: "collapse" }}>
            <thead>
              <tr className="border-b border-[#e5e2dd]" style={{ background: "#f7f5f2" }}>
                {["ID Pesanan", "Tanggal", "Pelanggan", "Items", "Total", "Status", "Aksi"].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-[11px] font-bold text-[#999] tracking-[0.08em] uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i} className="border-b border-[#f0ede8]">
                    {Array.from({ length: 7 }).map((_, j) => <td key={j} className="px-5 py-4"><Skeleton className="h-4" /></td>)}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-[#f0ede8] flex items-center justify-center">
                        <span className="material-symbols-outlined text-2xl text-[#bbb]">shopping_bag</span>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#111] mb-1">Belum Ada Pesanan</div>
                        <div className="text-sm text-[#888]">Pesanan yang masuk melalui WhatsApp akan ditampilkan otomatis di sini.</div>
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((o: any) => (
                  <OrderListItem
                    key={o.id}
                    order={o}
                    isActive={o.id === selectedId}
                    onClick={() => setSelectedId(o.id === selectedId ? null : o.id)}
                  />
                ))
              )}
            </tbody>
          </table>

          {/* Pagination */}
          <div className="flex items-center justify-between px-5 py-3.5 border-t border-[#f0ede8]">
            <p className="text-[13px] text-[#aaa]">Menampilkan {filtered.length} pesanan</p>
            <div className="flex items-center gap-1">
              <button className="w-8 h-8 flex items-center justify-center rounded-md border border-[#e0ddd8] text-[13px] text-[#aaa] bg-white hover:bg-[#f7f5f2] transition-colors">
                <span className="material-symbols-outlined text-sm">chevron_left</span>
              </button>
              <button className="w-8 h-8 flex items-center justify-center rounded-md border border-[#111] bg-[#111] text-[13px] text-white">1</button>
              <button className="w-8 h-8 flex items-center justify-center rounded-md border border-[#e0ddd8] text-[13px] text-[#aaa] bg-white hover:bg-[#f7f5f2] transition-colors">
                <span className="material-symbols-outlined text-sm">chevron_right</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Preview panel - slide in from right when order selected */}
      <div className={`w-[480px] border-l border-[#f0ede8] bg-white overflow-auto transition-all duration-300 ${selectedOrder ? "block" : "hidden"}`}>
        <OrderPreviewPanel order={selectedOrder} onViewDetail={() => window.location.href = `/orders/${selectedId}`} />
      </div>

      {/* Add Order Modal */}
      {showAddModal && (
        <AddOrderModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => mutate()}
        />
      )}
    </div>
  )
}