"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import {
  MessageSquare,
  Users,
  ShoppingCart,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Loader2,
} from "lucide-react"

interface Metrics {
  todayConversations: number
  todayConversationsChange: number
  activeCustomers: number
  activeCustomersChange: number
  todayOrders: number
  todayOrdersChange: number
  responseRate: number
  responseRateChange: number
}

const mockMetrics: Metrics = {
  todayConversations: 47,
  todayConversationsChange: 12.5,
  activeCustomers: 124,
  activeCustomersChange: 8.2,
  todayOrders: 15,
  todayOrdersChange: -3.1,
  responseRate: 94.7,
  responseRateChange: 2.4,
}

interface RecentConversation {
  id: string
  customerName: string
  customerPhone: string
  lastMessage: string
  time: string
  status: "open" | "pending" | "closed"
}

const mockRecentConversations: RecentConversation[] = [
  {
    id: "1",
    customerName: "Siti Rahayu",
    customerPhone: "+6281234567890",
    lastMessage: "Apakah bisa pengiriman ke Bandung?",
    time: "2 min ago",
    status: "open",
  },
  {
    id: "2",
    customerName: "Budi Santoso",
    customerPhone: "+6289876543210",
    lastMessage: "Terima kasih atas bantuannya",
    time: "15 min ago",
    status: "closed",
  },
  {
    id: "3",
    customerName: "Dewi Lestari",
    customerPhone: "+6282345678901",
    lastMessage: "Kapan pesanan saya dikirim?",
    time: "32 min ago",
    status: "pending",
  },
  {
    id: "4",
    customerName: "Ahmad Rizki",
    customerPhone: "+6283456789012",
    lastMessage: "Mau tanya soal produk X",
    time: "1 hour ago",
    status: "open",
  },
]

interface Order {
  id: string
  customerName: string
  items: string
  total: string
  status: "pending" | "processing" | "shipped" | "delivered"
}

const mockRecentOrders: Order[] = [
  {
    id: "ORD-001",
    customerName: "Siti Rahayu",
    items: "2x Product A, 1x Product B",
    total: "Rp 450.000",
    status: "pending",
  },
  {
    id: "ORD-002",
    customerName: "Budi Santoso",
    items: "1x Product C",
    total: "Rp 125.000",
    status: "shipped",
  },
  {
    id: "ORD-003",
    customerName: "Dewi Lestari",
    items: "3x Product A",
    total: "Rp 375.000",
    status: "processing",
  },
]

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<Metrics | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setMetrics(mockMetrics)
      setLoading(false)
    }, 800)
    return () => clearTimeout(timer)
  }, [])

  const kpiCards = metrics
    ? [
        {
          label: "Today's Conversations",
          value: metrics.todayConversations,
          change: metrics.todayConversationsChange,
          icon: MessageSquare,
        },
        {
          label: "Active Customers",
          value: metrics.activeCustomers,
          change: metrics.activeCustomersChange,
          icon: Users,
        },
        {
          label: "Today's Orders",
          value: metrics.todayOrders,
          change: metrics.todayOrdersChange,
          icon: ShoppingCart,
        },
        {
          label: "Response Rate",
          value: `${metrics.responseRate}%`,
          change: metrics.responseRateChange,
          icon: TrendingUp,
        },
      ]
    : []

  const statusColors: Record<string, string> = {
    open: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    closed: "bg-gray-100 text-gray-500",
  }

  const orderStatusColors: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    processing: "bg-blue-100 text-blue-700",
    shipped: "bg-purple-100 text-purple-700",
    delivered: "bg-green-100 text-green-700",
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
            Dashboard
          </h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Monday, 26 May 2026
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/bulk-message"
            className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="12" y1="8" x2="12" y2="16" strokeLinecap="round" />
              <line x1="8" y1="12" x2="16" y2="12" strokeLinecap="round" />
            </svg>
            Bulk Message
          </Link>
          <Link
            href="/add-order"
            className="px-4 py-2 border border-border bg-card hover:bg-accent text-on-surface text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" strokeLinecap="round" />
              <line x1="5" y1="12" x2="19" y2="12" strokeLinecap="round" />
            </svg>
            Add Order
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      {loading ? (
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-card rounded-xl border border-border p-5 animate-pulse">
              <div className="h-4 bg-muted rounded w-24 mb-3" />
              <div className="h-8 bg-muted rounded w-16 mb-2" />
              <div className="h-3 bg-muted rounded w-20" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-4">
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
              <div className="text-2xl font-semibold text-on-surface mb-1">
                {card.value}
              </div>
              <div className="flex items-center gap-1">
                {card.change >= 0 ? (
                  <TrendingUp size={14} className="text-green-600" />
                ) : (
                  <TrendingDown size={14} className="text-red-500" />
                )}
                <span className={`text-xs font-medium ${card.change >= 0 ? "text-green-600" : "text-red-500"}`}>
                  {card.change >= 0 ? "+" : ""}{card.change}%
                </span>
                <span className="text-xs text-muted-foreground">vs yesterday</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Two column layout */}
      <div className="grid grid-cols-2 gap-6">
        {/* Recent Conversations */}
        <div className="bg-card rounded-xl border border-border">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-on-surface">Recent Conversations</h2>
            <Link href="/conversations" className="text-xs text-primary hover:text-primary-600 font-medium flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {mockRecentConversations.map((conv) => (
              <Link
                key={conv.id}
                href={`/conversations/${conv.id}`}
                className="flex items-start gap-3 px-5 py-3.5 hover:bg-accent transition-colors"
              >
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium flex-shrink-0">
                  {conv.customerName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-medium text-on-surface">{conv.customerName}</span>
                    <span className="text-xs text-muted-foreground">{conv.time}</span>
                  </div>
                  <p className="text-xs text-on-surface-variant truncate">{conv.lastMessage}</p>
                </div>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${statusColors[conv.status]}`}>
                  {conv.status}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-card rounded-xl border border-border">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="text-sm font-semibold text-on-surface">Recent Orders</h2>
            <Link href="/orders" className="text-xs text-primary hover:text-primary-600 font-medium flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div className="divide-y divide-border">
            {mockRecentOrders.map((order) => (
              <Link
                key={order.id}
                href={`/orders/${order.id}`}
                className="flex items-center gap-3 px-5 py-3.5 hover:bg-accent transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-medium text-on-surface">{order.id}</span>
                    <span className="text-xs text-muted-foreground">• {order.customerName}</span>
                  </div>
                  <p className="text-xs text-on-surface-variant truncate">{order.items}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-sm font-medium text-on-surface">{order.total}</span>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ml-2 ${orderStatusColors[order.status]}`}>
                    {order.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}