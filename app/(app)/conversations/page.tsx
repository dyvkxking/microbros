"use client"

import { useState, useEffect, useRef } from "react"
import { useParams } from "next/navigation"
import useSWR from "swr"
import { Search, MessageSquare, Phone, Send, CheckCircle2, Clock, AlertTriangle, X, Loader2 } from "lucide-react"
import Link from "next/link"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

interface Message {
  id: string
  direction: "INBOUND" | "OUTBOUND"
  content: string
  intent: string | null
  aiReplyUsed: boolean
  status: string | null
  createdAt: string
}

interface Conversation {
  id: string
  status: string
  lastMessageAt: string
  customer: {
    id: string
    name: string | null
    phone: string
  }
  _count: { messages: number }
}

interface MessagesResponse {
  messages: Message[]
}

interface ConversationsResponse {
  conversations: Conversation[]
}

const statusColors: Record<string, string> = {
  open: "bg-green-100 text-green-700",
  pending: "bg-yellow-100 text-yellow-700",
  closed: "bg-gray-100 text-gray-500",
  escalated: "bg-red-100 text-red-700",
}

const intentColors: Record<string, string> = {
  ORDER: "bg-green-100 text-green-700",
  COMPLAINT: "bg-red-100 text-red-700",
  PRODUCT_INQUIRY: "bg-blue-100 text-blue-700",
  FOLLOW_UP: "bg-yellow-100 text-yellow-700",
  GENERAL: "bg-gray-100 text-gray-700",
}

const statusIcons: Record<string, React.ReactNode> = {
  delivered: <CheckCircle2 size={12} className="text-green-600" />,
  pending: <Clock size={12} className="text-yellow-600" />,
  failed: <AlertTriangle size={12} className="text-red-500" />,
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1) return "Baru saja"
  if (diffMin < 60) return `${diffMin} min ago`
  const diffH = Math.floor(diffMin / 60)
  if (diffH < 24) return `${diffH} hour${diffH > 1 ? "s" : ""} ago`
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" })
}

function formatChatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
}

export default function ConversationsPage() {
  const params = useParams()
  const conversationId = params?.id as string | undefined

  const [activeTab, setActiveTab] = useState("all")
  const [search, setSearch] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(conversationId || null)
  const [replyText, setReplyText] = useState("")
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { data: conversationsData, isLoading: convLoading } = useSWR<ConversationsResponse>(
    "/api/conversations",
    fetcher
  )

  const { data: messagesData, isLoading: msgLoading, mutate: mutateMessages } = useSWR<MessagesResponse>(
    selectedId ? `/api/conversations/${selectedId}/messages` : null,
    fetcher,
    { refreshInterval: selectedId ? 5000 : 0 }
  )

  const conversations = conversationsData?.conversations || []

  const filtered = conversations.filter((c) => {
    const matchesSearch =
      (c.customer.name || c.customer.phone).toLowerCase().includes(search.toLowerCase()) ||
      c.customer.phone.includes(search)
    const matchesTab = activeTab === "all" || c.status === activeTab
    return matchesSearch && matchesTab
  })

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (messagesData?.messages) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [messagesData?.messages])

  async function handleSendReply() {
    if (!replyText.trim() || !selectedId || sending) return
    setSending(true)
    try {
      await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId: selectedId, content: replyText, direction: "OUTBOUND" }),
      })
      setReplyText("")
      mutateMessages()
    } finally {
      setSending(false)
    }
  }

  const selectedConversation = conversations.find((c) => c.id === selectedId)

  return (
    <div className="flex h-full">
      {/* Left: Conversation List */}
      <div className="w-80 flex flex-col border-r border-border bg-card flex-shrink-0">
        {/* Header */}
        <div className="px-4 py-4 border-b border-border">
          <div className="flex items-center justify-between mb-3">
            <h1
              className="text-lg font-semibold text-on-surface"
              style={{ fontFamily: "Instrument Serif, serif" }}
            >
              Percakapan
            </h1>
            <Link
              href="/bulk-message"
              className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground transition-colors"
            >
              <MessageSquare size={16} />
            </Link>
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 border-b border-border -mb-3">
            {["all", "open", "pending", "closed"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors capitalize ${
                  activeTab === tab
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-on-surface"
                }`}
              >
                {tab === "all" ? "Semua" : tab === "open" ? "Aktif" : tab === "pending" ? "Tunda" : "Selesai"}
              </button>
            ))}
          </div>
        </div>

        {/* Search */}
        <div className="px-4 py-3 border-b border-border">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari pelanggan..."
              className="w-full pl-8 pr-3 py-2 rounded-lg border border-border bg-background text-on-surface text-xs placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-auto">
          {convLoading ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-muted" />
                    <div className="flex-1">
                      <div className="h-3 bg-muted rounded w-24 mb-2" />
                      <div className="h-2 bg-muted rounded w-40" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center px-4 py-8">
              <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-3">
                <MessageSquare size={20} className="text-muted-foreground" />
              </div>
              <p className="text-xs font-medium text-on-surface">Belum ada percakapan</p>
              <p className="text-xs text-muted-foreground mt-1">Hubungkan saluran WhatsApp Anda</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {filtered.map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => setSelectedId(conv.id)}
                  className={`w-full flex items-start gap-3 px-4 py-3.5 hover:bg-accent transition-colors text-left ${
                    selectedId === conv.id ? "bg-accent" : ""
                  }`}
                >
                  <div className="relative flex-shrink-0">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-medium">
                      {(conv.customer.name || conv.customer.phone).charAt(0)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-semibold text-on-surface truncate">
                        {conv.customer.name || conv.customer.phone}
                      </span>
                      <span className="text-xs text-muted-foreground ml-2 flex-shrink-0">
                        {formatTime(conv.lastMessageAt)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mb-1">
                      <Phone size={10} className="text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">{conv.customer.phone}</span>
                    </div>
                  </div>
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full flex-shrink-0 ${statusColors[conv.status] || "bg-gray-100 text-gray-700"}`}
                  >
                    {conv.status === "open" ? "Aktif" : conv.status === "pending" ? "Tunda" : "Selesai"}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Chat Panel */}
      <div className="flex-1 flex flex-col bg-background">
        {selectedId ? (
          <>
            {/* Chat Header */}
            <div className="px-6 py-4 border-b border-border bg-card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
                    {(selectedConversation?.customer.name || selectedConversation?.customer.phone || "?").charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-on-surface">
                      {selectedConversation?.customer.name || selectedConversation?.customer.phone}
                    </p>
                    <p className="text-xs text-muted-foreground">{selectedConversation?.customer.phone}</p>
                  </div>
                </div>
                {selectedConversation && (
                  <span
                    className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                      statusColors[selectedConversation.status] || "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {selectedConversation.status === "open"
                      ? "Aktif"
                      : selectedConversation.status === "pending"
                      ? "Tunda"
                      : "Selesai"}
                  </span>
                )}
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-auto px-6 py-4 space-y-4">
              {msgLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 size={20} className="animate-spin text-muted-foreground" />
                </div>
              ) : messagesData?.messages?.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <p className="text-sm text-on-surface-variant">Belum ada pesan</p>
                </div>
              ) : (
                messagesData?.messages?.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.direction === "OUTBOUND" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-2xl px-4 py-2.5 ${
                        msg.direction === "OUTBOUND"
                          ? "bg-primary text-white rounded-br-md"
                          : "bg-card border border-border rounded-bl-md"
                      }`}
                    >
                      {msg.intent && msg.direction === "INBOUND" && (
                        <span
                          className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mb-1.5 ${
                            intentColors[msg.intent] || "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {msg.intent.replace("_", " ")}
                        </span>
                      )}
                      <p className={`text-sm ${msg.direction === "OUTBOUND" ? "text-white" : "text-on-surface"}`}>
                        {msg.content}
                      </p>
                      <div
                        className={`flex items-center gap-1.5 mt-1.5 ${
                          msg.direction === "OUTBOUND" ? "justify-end" : "justify-start"
                        }`}
                      >
                        <span
                          className={`text-xs ${
                            msg.direction === "OUTBOUND" ? "text-white/70" : "text-muted-foreground"
                          }`}
                        >
                          {formatChatTime(msg.createdAt)}
                        </span>
                        {msg.direction === "OUTBOUND" && msg.status && (
                          <span className={msg.direction === "OUTBOUND" ? "text-white/70" : "text-muted-foreground"}>
                            {statusIcons[msg.status] || null}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply Box */}
            <div className="px-6 py-4 border-t border-border bg-card">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSendReply())}
                  placeholder="Ketik pesan..."
                  disabled={sending}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
                />
                <button
                  onClick={handleSendReply}
                  disabled={!replyText.trim() || sending}
                  className="w-10 h-10 rounded-xl bg-primary hover:bg-primary-600 disabled:bg-muted text-white flex items-center justify-center transition-colors"
                >
                  {sending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center px-6">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-3">
              <MessageSquare size={24} className="text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-on-surface">Pilih percakapan</p>
            <p className="text-xs text-muted-foreground mt-1">Klik percakapan di sebelah kiri untuk melihat pesan</p>
          </div>
        )}
      </div>
    </div>
  )
}