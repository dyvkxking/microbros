"use client"

import { useState } from "react"
import Link from "next/link"
import { Search, Plus, Filter, ShoppingCart, Clock, ArrowRight } from "lucide-react"

interface Order {
  id: string
  customerName: string
  customerPhone: string
  items: string
  total: string
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled"
  date: string
  itemCount: number
}

const mockOrders: Order[] = [
  {
    id: "ORD-001",
    customerName: "Siti Rahayu",
    customerPhone: "+6281234567890",
    items: "2x Product A, 1x Product B",
    total: "Rp 450.000",
    status: "pending",
    date: "2 hours ago",
    itemCount: 3,
  },
  {
    id: "ORD-002",
    customerName: "Budi Santoso",
    customerPhone: "+6289876543210",
    items: "1x Product C",
    total: "Rp 125.000",
    status: "shipped",
    date: "5 hours ago",
    itemCount: 1,
  },
  {
    id: "ORD-003",
    customerName: "Dewi Lestari",
    customerPhone: "+6282345678901",
    items: "3x Product A, 2x Product B",
    total: "Rp 675.000",
    status: "processing",
    date: "1 day ago",
    itemCount: 5,
  },
  {
    id: "ORD-004",
    customerName: "Ahmad Rizki",
    customerPhone: "+6283456789012",
    items: "1x Product A",
    total: "Rp 150.000",
    status: "delivered",
    date: "2 days ago",
    itemCount: 1,
  },
  {
    id: "ORD-005",
    customerName: "Rina Marlina",
    customerPhone: "+6284567890123",
    items: "5x Product B",
    total: "Rp 375.000",
    status: "delivered",
    date: "3 days ago",
    itemCount: 5,
  },
]

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
}

const statusTabs = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Processing", value: "processing" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
]

export default function OrdersPage() {
  const [activeTab, setActiveTab] = useState("all")
  const [search, setSearch] = useState("")

  const filtered = mockOrders.filter((o) => {
    const matchesSearch =
      o.customerName.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase())
    const matchesTab = activeTab === "all" || o.status === activeTab
    return matchesSearch && matchesTab
  })

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
            Orders
          </h1>
          <Link
            href="/add-order"
            className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <Plus size={16} />
            Add Order
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-border -mb-4 overflow-x-auto">
          {statusTabs.map((tab) => (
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
            placeholder="Search by order ID or customer name..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        <table className="w-full">
          <thead className="bg-background sticky top-0">
            <tr className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wide border-b border-border">
              <th className="px-6 py-3">Order</th>
              <th className="px-6 py-3">Customer</th>
              <th className="px-6 py-3">Items</th>
              <th className="px-6 py-3">Total</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((order) => (
              <tr key={order.id} className="hover:bg-accent transition-colors">
                <td className="px-6 py-4">
                  <Link href={`/orders/${order.id}`} className="text-sm font-medium text-primary hover:text-primary-600">
                    {order.id}
                  </Link>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-on-surface">{order.customerName}</p>
                  <p className="text-xs text-muted-foreground">{order.customerPhone}</p>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5">
                    <ShoppingCart size={12} className="text-muted-foreground" />
                    <span className="text-sm text-on-surface-variant">{order.itemCount} items</span>
                  </div>
                  <p className="text-xs text-muted-foreground truncate max-w-[200px]">{order.items}</p>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-medium text-on-surface">{order.total}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColors[order.status]}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-1.5">
                    <Clock size={12} className="text-muted-foreground" />
                    <span className="text-sm text-on-surface-variant">{order.date}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center px-6">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
              <ShoppingCart size={24} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-on-surface">No orders found</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your search or filter</p>
          </div>
        )}
      </div>
    </div>
  )
}