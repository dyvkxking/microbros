"use client"

import { useState } from "react"
import Link from "next/link"
import { Search, Filter, MessageSquare, Phone } from "lucide-react"

interface Conversation {
  id: string
  customerName: string
  customerPhone: string
  lastMessage: string
  time: string
  status: "open" | "pending" | "closed"
  unread: number
  assignedAgent?: string
}

const mockConversations: Conversation[] = [
  {
    id: "1",
    customerName: "Siti Rahayu",
    customerPhone: "+6281234567890",
    lastMessage: "Apakah bisa pengiriman ke Bandung?",
    time: "2 min ago",
    status: "open",
    unread: 2,
  },
  {
    id: "2",
    customerName: "Budi Santoso",
    customerPhone: "+6289876543210",
    lastMessage: "Terima kasih atas bantuannya",
    time: "15 min ago",
    status: "closed",
    unread: 0,
  },
  {
    id: "3",
    customerName: "Dewi Lestari",
    customerPhone: "+6282345678901",
    lastMessage: "Kapan pesanan saya dikirim?",
    time: "32 min ago",
    status: "pending",
    unread: 1,
  },
  {
    id: "4",
    customerName: "Ahmad Rizki",
    customerPhone: "+6283456789012",
    lastMessage: "Mau tanya soal produk X",
    time: "1 hour ago",
    status: "open",
    unread: 3,
  },
  {
    id: "5",
    customerName: "Rina Marlina",
    customerPhone: "+6284567890123",
    lastMessage: "Terima kasih barangnya sudah sampai",
    time: "2 hours ago",
    status: "closed",
    unread: 0,
  },
  {
    id: "6",
    customerName: "Hendra Wijaya",
    customerPhone: "+6285678901234",
    lastMessage: "Ada discount untuk pembelian besar?",
    time: "3 hours ago",
    status: "pending",
    unread: 0,
  },
]

const statusTabs = [
  { label: "All", value: "all" },
  { label: "Open", value: "open" },
  { label: "Pending", value: "pending" },
  { label: "Closed", value: "closed" },
]

export default function ConversationsPage() {
  const [activeTab, setActiveTab] = useState("all")
  const [search, setSearch] = useState("")

  const filtered = mockConversations.filter((c) => {
    const matchesSearch =
      c.customerName.toLowerCase().includes(search.toLowerCase()) ||
      c.customerPhone.includes(search)
    const matchesTab = activeTab === "all" || c.status === activeTab
    return matchesSearch && matchesTab
  })

  const statusColors: Record<string, string> = {
    open: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    closed: "bg-gray-100 text-gray-500",
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-border bg-card">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-on-surface" style={{ fontFamily: "Instrument Serif, serif" }}>
            Conversations
          </h1>
          <Link
            href="/bulk-message"
            className="px-4 py-2 bg-primary hover:bg-primary-600 text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <MessageSquare size={16} />
            New Broadcast
          </Link>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-border -mb-4 px-0">
          {statusTabs.map((tab) => (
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
            placeholder="Search by name or phone number..."
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-6">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
              <MessageSquare size={24} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-on-surface">No conversations found</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your search or filter</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filtered.map((conv) => (
              <Link
                key={conv.id}
                href={`/conversations/${conv.id}`}
                className="flex items-start gap-3 px-6 py-4 hover:bg-accent transition-colors"
              >
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                    {conv.customerName.charAt(0)}
                  </div>
                  {conv.unread > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-xs font-medium rounded-full flex items-center justify-center">
                      {conv.unread}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-sm font-semibold text-on-surface">{conv.customerName}</span>
                    <span className="text-xs text-muted-foreground">{conv.time}</span>
                  </div>
                  <div className="flex items-center gap-1 mb-1">
                    <Phone size={10} className="text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{conv.customerPhone}</span>
                  </div>
                  <p className="text-sm text-on-surface-variant truncate">{conv.lastMessage}</p>
                </div>
                <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${statusColors[conv.status]}`}>
                    {conv.status}
                  </span>
                  {conv.assignedAgent && (
                    <span className="text-xs text-muted-foreground">{conv.assignedAgent}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}