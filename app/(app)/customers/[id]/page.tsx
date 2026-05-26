"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeft, Phone, Mail, MessageSquare, ShoppingCart, Clock, MapPin, MoreVertical } from "lucide-react"

const mockCustomer = {
  id: "1",
  name: "Siti Rahayu",
  phone: "+6281234567890",
  email: "siti.rahayu@email.com",
  status: "active",
  joinedAt: "15 January 2024",
  totalOrders: 12,
  totalSpent: "Rp 4.250.000",
  address: "Jl. Sudirman No. 45, Bandung, Jawa Barat",
  note: "Preferred customer, usually orders on weekends",
}

const mockOrders = [
  {
    id: "ORD-001",
    date: "24 May 2026",
    items: "2x Product A, 1x Product B",
    total: "Rp 450.000",
    status: "delivered",
  },
  {
    id: "ORD-002",
    date: "18 May 2026",
    items: "1x Product C",
    total: "Rp 125.000",
    status: "delivered",
  },
  {
    id: "ORD-003",
    date: "10 May 2026",
    items: "3x Product A",
    total: "Rp 375.000",
    status: "delivered",
  },
]

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  processing: "bg-blue-100 text-blue-700",
  shipped: "bg-purple-100 text-purple-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
}

export default function CustomerDetailPage({ params }: { params: { id: string } }) {
  const [customer] = useState(mockCustomer)

  return (
    <div className="flex-1 overflow-auto">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center gap-3">
          <Link
            href="/customers"
            className="p-1.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="flex-1">
            <h1 className="text-lg font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
              Customer Details
            </h1>
          </div>
          <button className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground">
            <MoreVertical size={18} />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Customer Info Card */}
        <div className="bg-card rounded-xl border border-border p-6">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-2xl font-medium">
              {customer.name.charAt(0)}
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h2 className="text-xl font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
                    {customer.name}
                  </h2>
                  <div className="flex items-center gap-2 mt-1">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                        customer.status === "active"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {customer.status}
                    </span>
                    <span className="text-xs text-muted-foreground">Since {customer.joinedAt}</span>
                  </div>
                </div>
                <Link
                  href={`/conversations/${customer.id}`}
                  className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
                >
                  <MessageSquare size={15} />
                  Message
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-muted-foreground" />
                  <span className="text-sm text-on-surface">{customer.phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-muted-foreground" />
                  <span className="text-sm text-on-surface">{customer.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin size={14} className="text-muted-foreground" />
                  <span className="text-sm text-on-surface">{customer.address}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-card rounded-xl border border-border p-5 text-center">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <ShoppingCart size={18} className="text-primary" />
            </div>
            <p className="text-2xl font-semibold text-on-surface">{customer.totalOrders}</p>
            <p className="text-xs text-muted-foreground mt-1">Total Orders</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-5 text-center">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" className="text-primary">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <p className="text-xl font-semibold text-on-surface">{customer.totalSpent}</p>
            <p className="text-xs text-muted-foreground mt-1">Total Spent</p>
          </div>
          <div className="bg-card rounded-xl border border-border p-5 text-center">
            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <Clock size={18} className="text-primary" />
            </div>
            <p className="text-sm font-semibold text-on-surface">2 days ago</p>
            <p className="text-xs text-muted-foreground mt-1">Last Order</p>
          </div>
        </div>

        {/* Orders */}
        <div className="bg-card rounded-xl border border-border">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h3 className="text-sm font-semibold text-on-surface">Recent Orders</h3>
            <Link href="/orders" className="text-xs text-primary hover:text-primary-600 font-medium">
              View all
            </Link>
          </div>
          <div className="divide-y divide-border">
            {mockOrders.map((order) => (
              <div key={order.id} className="px-5 py-4 flex items-center gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-medium text-on-surface">{order.id}</span>
                    <span className="text-xs text-muted-foreground">• {order.date}</span>
                  </div>
                  <p className="text-xs text-on-surface-variant">{order.items}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-on-surface">{order.total}</p>
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColors[order.status]}`}>
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div className="bg-card rounded-xl border border-border p-5">
          <h3 className="text-sm font-semibold text-on-surface mb-2">Notes</h3>
          <p className="text-sm text-on-surface-variant">{customer.note}</p>
        </div>
      </div>
    </div>
  )
}