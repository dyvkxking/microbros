"use client"
import React, { useState } from "react"
import useSWR from "swr"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { Instrument_Serif, Inter } from "next/font/google"

const instrumentSerif = Instrument_Serif({ subsets: ["latin"], weight: ["400"], style: ["normal", "italic"], variable: "--font-instrument-serif", display: "swap" })
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" })

const fetcher = (url: string) => fetch(url).then(r => r.json())

type Conversation = {
  id: string
  customer?: { name?: string; phone?: string }
  status: string
  lastMessageAt?: string
  _count?: { messages: number }
}

function ConversationListItem({ conversation, isActive, onClick }: { conversation: Conversation; isActive?: boolean; onClick?: () => void }) {
  const customer = conversation.customer
  const initials = (customer?.name || customer?.phone || "?").slice(0, 2).toUpperCase()

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl px-4 py-3 cursor-pointer transition-all duration-150",
        isActive ? "bg-[#111]" : "hover:bg-[#f7f5f2]"
      )}
      onClick={onClick}
    >
      <Avatar className="h-10 w-10 shrink-0">
        <AvatarFallback
          className={cn(
            "text-xs font-semibold",
            isActive ? "bg-white/20 text-white" : "bg-[#f0ede8] text-[#888]"
          )}
        >
          {initials}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 overflow-hidden">
        <div className="flex items-center justify-between mb-0.5">
          <p
            className={cn(
              "truncate text-sm font-semibold",
              isActive ? "text-white" : "text-[#111]"
            )}
          >
            {customer?.name || customer?.phone || "Unknown"}
          </p>
          <span
            className={cn(
              "text-xs",
              isActive ? "text-white/50" : "text-[#aaa]"
            )}
          >
            {conversation.lastMessageAt
              ? new Date(conversation.lastMessageAt).toLocaleDateString("id-ID", { day: "numeric", month: "short" })
              : ""}
          </span>
        </div>
        <p
          className={cn(
            "truncate text-xs",
            isActive ? "text-white/60" : "text-[#888]"
          )}
        >
          {conversation._count?.messages || 0} pesan · {conversation.status}
        </p>
      </div>
      {conversation.status === "open" && (
        <div className="w-2 h-2 rounded-full bg-[#3a7a55] shrink-0" />
      )}
    </div>
  )
}

function ChatPanel({ conversation }: { conversation?: Conversation }) {
  if (!conversation) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        <div
          className="w-[72px] h-[72px] bg-[#f0ede8] rounded-2xl flex items-center justify-center mb-5"
          style={{ margin: "0 auto 20px" }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 32, color: "#bbb" }}>
            chat_bubble_outline
          </span>
        </div>
        <h3 className="text-base font-bold text-[#333] mb-2">Tidak ada percakapan dipilih</h3>
        <p className="text-sm text-[#999] max-w-[280px] leading-relaxed">
          Pilih pesan dari daftar untuk melihat dan membalas percakapan.
        </p>
      </div>
    )
  }

  const customer = conversation.customer

  return (
    <div className="flex-1 flex flex-col">
      {/* Chat Header */}
      <div
        className="flex items-center gap-3 px-6 py-4 border-b"
        style={{ borderColor: "#f0ede8" }}
      >
        <Avatar className="h-10 w-10 shrink-0">
          <AvatarFallback className="bg-[#f0ede8] text-xs text-[#888] font-semibold">
            {(customer?.name || customer?.phone || "?").slice(0, 2).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 overflow-hidden">
          <p className="text-sm font-bold text-[#111] truncate">
            {customer?.name || customer?.phone || "Unknown"}
          </p>
          <p className="text-xs text-[#888]">{customer?.phone || "—"}</p>
        </div>
        <span
          className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold"
          style={{
            background: conversation.status === "open" ? "#dcf5e7" : "#f0ede8",
            color: conversation.status === "open" ? "#1a7a42" : "#888",
          }}
        >
          {conversation.status === "open" ? "Aktif" : "Selesai"}
        </span>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-auto p-6">
        <div className="space-y-5">
          {/* AI Message */}
          <div className="flex gap-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5"
              style={{ background: "#f0ede8" }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 14, color: "#aaa" }}>smart_toy</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-[#111]">AI Assistant</span>
                <span className="text-[11px] text-[#aaa]">10:24 AM</span>
              </div>
              <div
                className="px-4 py-3 rounded-br-xl rounded-tr-xl rounded-tl-sm text-sm text-[#444] leading-relaxed"
                style={{ background: "#f7f5f2" }}
              >
                Halo! Terima kasih sudah menghubungi kami. Ada yang bisa saya bantu hari ini?
              </div>
            </div>
          </div>

          {/* Customer Message */}
          <div className="flex gap-3">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5"
              style={{ background: "#dcf5e7" }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 14, color: "#3a7a55" }}>person</span>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-bold text-[#111]">
                  {customer?.name || "Customer"}
                </span>
                <span className="text-[11px] text-[#aaa]">10:25 AM</span>
              </div>
              <div
                className="px-4 py-3 rounded-br-xl rounded-tr-xl rounded-tl-sm text-sm text-[#444] leading-relaxed"
                style={{ background: "#fff", border: "1px solid #e5e2dd" }}
              >
                Halo, saya mau tanya soal produk terbaru Anda.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reply Box */}
      <div
        className="p-4 border-t"
        style={{ borderColor: "#f0ede8", background: "#fafaf8" }}
      >
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-xl border text-sm"
          style={{ borderColor: "#e5e2dd", background: "#fff" }}
        >
          <span className="material-symbols-outlined" style={{ fontSize: 18, color: "#bbb" }}>sentiment_satisfied</span>
          <span className="flex-1 text-[#aaa]">Ketik pesan...</span>
          <button className="bb-btn bb-btn-sm bb-btn-dark">
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>send</span>
            Kirim
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ConversationsPage() {
  const [activeTab, setActiveTab] = React.useState<"all" | "active" | "resolved">("all")

  const statusParam = activeTab === "active" ? "open" : activeTab === "resolved" ? "resolved" : undefined
  const conversationsUrl = statusParam ? `/api/conversations?status=${statusParam}` : "/api/conversations"
  const { data, isLoading } = useSWR(conversationsUrl, fetcher)
  const [activeId, setActiveId] = React.useState<string | null>(null)

  const conversations: Conversation[] = data?.conversations || []
  const activeConversation = conversations.find(c => c.id === activeId)

  return (
    <div
      className={`${instrumentSerif.variable} ${inter.variable} flex h-full`}
      style={{ fontFamily: "var(--font-inter, 'Inter', sans-serif)" }}
    >
      <style>{`
        .bb-card { background: #fff; border: 1px solid #e5e2dd; border-radius: 14px; box-shadow: 0 2px 12px rgba(0,0,0,0.04); }
        .bb-card-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid #f0ede8; }
        .bb-card-title { font-size: 14px; font-weight: 700; color: #111; }

        .bb-tabs { display: flex; gap: 4px; padding: 4px; background: #f0ede8; border-radius: 10px; }
        .bb-tab { padding: 7px 16px; border-radius: 7px; font-size: 13px; font-weight: 500; color: #777; cursor: pointer; transition: all 0.15s; }
        .bb-tab:hover { color: #111; }
        .bb-tab.active { background: #fff; color: #111; font-weight: 600; box-shadow: 0 1px 4px rgba(0,0,0,0.08); }

        .bb-btn { display: inline-flex; align-items: center; gap: 6px; padding: 9px 20px; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.15s; border: none; font-family: var(--font-inter, 'Inter', sans-serif); }
        .bb-btn-dark { background: #111; color: #fff; }
        .bb-btn-dark:hover { background: #222; }
        .bb-btn-outline { background: transparent; color: #111; border: 1.5px solid #e0ddd8; }
        .bb-btn-outline:hover { border-color: #111; background: #f0ede8; }
        .bb-btn-sm { padding: 7px 14px; font-size: 13px; }

        .bb-empty { padding: 80px 32px; text-align: center; }
        .bb-empty-icon { width: 72px; height: 72px; background: #f0ede8; border-radius: 16px; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; }
        .bb-empty-icon .material-symbols-outlined { font-size: 32px; color: #bbb; }
        .bb-empty h3 { font-size: 16px; font-weight: 700; color: #333; margin-bottom: 8px; }
        .bb-empty p { font-size: 14px; color: #999; max-width: 320px; margin: 0 auto; line-height: 1.6; }

        .bb-section-label { font-size: 11px; font-weight: 700; letter-spacing: 0.15em; color: #3a7a55; text-transform: uppercase; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
        .bb-section-label::before { content: ''; width: 20px; height: 1px; background: #3a7a55; }

        .bb-page-title { font-family: var(--font-instrument-serif), 'Instrument Serif', serif; font-size: 32px; font-weight: 400; color: #111; letter-spacing: -0.02em; margin-bottom: 24px; }
        .bb-page-title em { font-style: italic; color: #3a7a55; }

        .bb-stat-val { font-family: var(--font-instrument-serif), 'Instrument Serif', serif; font-size: 36px; font-weight: 400; color: #111; line-height: 1; margin-bottom: 6px; }
        .bb-stat-label { font-size: 12px; color: #888; font-weight: 500; }
        .bb-stat-trend { font-size: 11px; color: #3a7a55; font-weight: 600; margin-top: 8px; }
      `}</style>

      {/* Left Panel — Conversation List */}
      <div
        className="w-80 shrink-0 flex flex-col border-r overflow-hidden"
        style={{ borderColor: "#e5e2dd", background: "#fff" }}
      >
        {/* List Header */}
        <div className="px-6 pt-6 pb-4">
          <div className="bb-section-label" style={{ marginBottom: 8 }}>Percakapan</div>
          <h2 className="bb-page-title" style={{ fontSize: 24, marginBottom: 0 }}>
            Semua <em>Pesan</em>
          </h2>
        </div>

        {/* Filter Tabs */}
        <div className="px-4 mb-3">
          <div className="bb-tabs">
            <button className={`bb-tab ${activeTab === "all" ? "active" : ""}`} onClick={() => setActiveTab("all")}>Semua</button>
            <button className={`bb-tab ${activeTab === "active" ? "active" : ""}`} onClick={() => setActiveTab("active")}>Aktif</button>
            <button className={`bb-tab ${activeTab === "resolved" ? "active" : ""}`} onClick={() => setActiveTab("resolved")}>Selesai</button>
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-auto px-3 pb-4 space-y-1">
          {isLoading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex items-center gap-3 px-4 py-3">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-2.5 w-32" />
                </div>
              </div>
            ))
          ) : conversations.length === 0 ? (
            <div className="bb-empty" style={{ padding: "48px 24px" }}>
              <div className="bb-empty-icon">
                <span className="material-symbols-outlined">chat_bubble_outline</span>
              </div>
              <h3>Belum ada percakapan</h3>
              <p>Percakapan baru akan muncul di sini.</p>
            </div>
          ) : (
            conversations.map(c => (
              <ConversationListItem
                key={c.id}
                conversation={c}
                isActive={c.id === activeId}
                onClick={() => setActiveId(c.id)}
              />
            ))
          )}
        </div>
      </div>

      {/* Right Panel — Chat */}
      <div
        className="flex-1 flex flex-col overflow-hidden"
        style={{ background: "#fafaf8" }}
      >
        <ChatPanel conversation={activeConversation} />
      </div>
    </div>
  )
}
