"use client"

import { useState } from "react"
import Link from "next/link"
import useSWR from "swr"
import { Search, Plus, Phone, Mail, Loader2, MessageSquare } from "lucide-react"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface Customer {
  id: string
  name: string | null
  phone: string
  lastMessageAt: string | null
  createdAt: string
  _count: { conversations: number; orders: number }
}

interface CustomersResponse {
  customers: Customer[]
  total: number
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function formatRelativeTime(dateStr: string | null): string {
  if (!dateStr) return "Never"
  const diff = Date.now() - new Date(dateStr).getTime()
  const min = Math.floor(diff / 60000)
  if (min < 60) return `${min}m ago`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h}h ago`
  const d = Math.floor(h / 24)
  return `${d}d ago`
}

export default function CustomersPage() {
  const [search, setSearch] = useState("")
  const [activeTab, setActiveTab] = useState("all")

  const { data, isLoading } = useSWR<CustomersResponse>(
    `/api/customers?search=${encodeURIComponent(search)}`,
    fetcher
  )

  const customers = data?.customers || []

  const filtered = customers.filter((c) => {
    const matchesSearch =
      (c.name || c.phone).toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search)
    const hasActivity = c._count.conversations > 0 || c._count.orders > 0
    const matchesTab =
      activeTab === "all" ||
      (activeTab === "active" && hasActivity) ||
      (activeTab === "inactive" && !hasActivity)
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
            Pelanggan
          </h1>
          <button className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2">
            <Plus size={16} />
            Tambah Pelanggan
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-border -mb-4">
          {[
            { label: "Semua", value: "all" },
            { label: "Aktif", value: "active" },
            { label: "Nonaktif", value: "inactive" },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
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
            placeholder="Cari nama atau nomor telepon..."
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
              <MessageSquare size={24} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-on-surface">Belum ada pelanggan</p>
            <p className="text-xs text-muted-foreground mt-1">Pelanggan akan muncul setelah ada percakapan</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-background sticky top-0">
              <tr className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide border-b border-border">
                <th className="px-6 py-3">Pelanggan</th>
                <th className="px-6 py-3">Kontak</th>
                <th className="px-6 py-3">Pesanan</th>
                <th className="px-6 py-3">Percakapan</th>
                <th className="px-6 py-3">Terakhir Aktif</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((customer) => {
                const hasActivity = customer._count.conversations > 0 || customer._count.orders > 0
                return (
                  <tr key={customer.id} className="hover:bg-accent transition-colors">
                    <td className="px-6 py-4">
                      <Link
                        href={`/customers/${customer.id}`}
                        className="flex items-center gap-3"
                      >
                        <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                          {(customer.name || customer.phone).charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-on-surface">
                            {customer.name || customer.phone}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Sejak {formatDate(customer.createdAt)}
                          </p>
                        </div>
                      </Link>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5">
                        <Phone size={12} className="text-muted-foreground" />
                        <span className="text-sm text-on-surface">{customer.phone}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-on-surface">
                        {customer._count.orders}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-on-surface">
                        {customer._count.conversations}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-on-surface-variant">
                        {formatRelativeTime(customer.lastMessageAt)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          hasActivity
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {hasActivity ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}