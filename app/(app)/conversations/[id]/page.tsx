"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { Send, ArrowLeft, Phone, User, MoreVertical, Check, CheckCheck } from "lucide-react"

interface Message {
  id: string
  content: string
  time: string
  sender: "customer" | "agent"
  status: "sent" | "delivered" | "read"
}

const mockMessages: Message[] = [
  {
    id: "1",
    content: "Halo, saya mau tanya soal produk yang dijual",
    time: "10:30 AM",
    sender: "customer",
    status: "read",
  },
  {
    id: "2",
    content: "Halo Siti! Tentu, produk apa yang ingin Anda ketahui?",
    time: "10:32 AM",
    sender: "agent",
    status: "read",
  },
  {
    id: "3",
    content: "Saya lihat di Instagram ada produk A dan B. Apakah bisa kirim ke Bandung?",
    time: "10:33 AM",
    sender: "customer",
    status: "read",
  },
  {
    id: "4",
    content: "Bisa sekali! Untuk pengiriman ke Bandung dikenai tambahan biaya kirim Rp 15.000. Produk A Rp 150.000 dan Produk B Rp 75.000. Mau order berapa?",
    time: "10:35 AM",
    sender: "agent",
    status: "read",
  },
  {
    id: "5",
    content: "Apakah bisa pengiriman ke Bandung?",
    time: "10:36 AM",
    sender: "customer",
    status: "read",
  },
]

export default function ConversationDetailPage({ params }: { params: { id: string } }) {
  const [messages, setMessages] = useState<Message[]>(mockMessages)
  const [newMessage, setNewMessage] = useState("")
  const [customerName] = useState("Siti Rahayu")
  const [customerPhone] = useState("+6281234567890")
  const [customerStatus] = useState("Active customer since Jan 2024")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!newMessage.trim()) return

    const msg: Message = {
      id: Date.now().toString(),
      content: newMessage,
      time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true }),
      sender: "agent",
      status: "sent",
    }
    setMessages((prev) => [...prev, msg])
    setNewMessage("")
  }

  return (
    <div className="flex h-full">
      {/* Chat area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border bg-card flex items-center gap-3">
          <Link
            href="/conversations"
            className="p-1.5 rounded-lg hover:bg-accent transition-colors text-muted-foreground"
          >
            <ArrowLeft size={18} />
          </Link>
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-medium">
            {customerName.charAt(0)}
          </div>
          <div className="flex-1">
            <h2 className="text-sm font-semibold text-on-surface">{customerName}</h2>
            <div className="flex items-center gap-1.5">
              <Phone size={11} className="text-muted-foreground" />
              <span className="text-xs text-muted-foreground">{customerPhone}</span>
            </div>
          </div>
          <button className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground">
            <MoreVertical size={18} />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-auto px-6 py-4 space-y-4 bg-background">
          {messages.map((msg) => {
            const isAgent = msg.sender === "agent"
            return (
              <div key={msg.id} className={`flex ${isAgent ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[70%] ${isAgent ? "order-2" : "order-1"}`}>
                  <div
                    className={`px-4 py-2.5 rounded-2xl text-sm ${
                      isAgent
                        ? "bg-primary text-white rounded-br-md"
                        : "bg-card border border-border text-on-surface rounded-bl-md"
                    }`}
                  >
                    {msg.content}
                  </div>
                  <div className={`flex items-center gap-1 mt-1 ${isAgent ? "justify-end" : "justify-start"}`}>
                    <span className="text-xs text-muted-foreground">{msg.time}</span>
                    {isAgent && (
                      <span className="text-muted-foreground">
                        {msg.status === "read" ? (
                          <CheckCheck size={12} className="text-primary" />
                        ) : msg.status === "delivered" ? (
                          <CheckCheck size={12} />
                        ) : (
                          <Check size={12} />
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="px-6 py-4 border-t border-border bg-card">
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 px-4 py-2.5 rounded-lg border border-border bg-background text-on-surface text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-colors"
            />
            <button
              type="submit"
              disabled={!newMessage.trim()}
              className="p-2.5 bg-primary hover:bg-primary-600 disabled:bg-muted text-white rounded-lg transition-colors"
            >
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>

      {/* Sidebar - Customer Info */}
      <div className="w-72 border-l border-border bg-card flex flex-col">
        <div className="p-5 border-b border-border text-center">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xl font-medium mx-auto mb-3">
            {customerName.charAt(0)}
          </div>
          <h3 className="text-base font-semibold text-on-surface">{customerName}</h3>
          <div className="flex items-center justify-center gap-1.5 mt-1">
            <Phone size={12} className="text-muted-foreground" />
            <span className="text-xs text-muted-foreground">{customerPhone}</span>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5 space-y-5">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Status</p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-sm text-on-surface">{customerStatus}</span>
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Total Orders</p>
            <span className="text-sm font-medium text-on-surface">12 orders</span>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Last Order</p>
            <span className="text-sm text-on-surface">ORD-012 • Rp 320.000</span>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Conversation Started</p>
            <span className="text-sm text-on-surface">15 Jan 2024</span>
          </div>
        </div>

        <div className="p-4 border-t border-border space-y-2">
          <Link
            href={`/customers/${params.id}`}
            className="w-full py-2 px-4 border border-border bg-card hover:bg-accent text-on-surface text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <User size={15} />
            View Profile
          </Link>
          <button className="w-full py-2 px-4 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium rounded-lg transition-colors">
            Escalate
          </button>
        </div>
      </div>
    </div>
  )
}