"use client"
import { useParams } from "next/navigation"
import { useCallback } from "react"
import useSWR, { mutate } from "swr"
import { ChatPanel } from "@/components/conversation/chat-panel"
import { AIReplyPanel } from "@/components/conversation/ai-reply-panel"
import { Skeleton } from "@/components/ui/skeleton"

const fetcher = (url: string) => fetch(url).then(r => r.json())

export default function ConversationDetailPage() {
  const { id } = useParams()
  const { data: conversation } = useSWR(id ? `/api/conversations/${id}` : null, fetcher)

  const handleSend = useCallback(async (content: string, extra?: { aiReplyUsed?: boolean }) => {
    await fetch("/api/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: id, content, direction: "OUTBOUND", aiReplyUsed: extra?.aiReplyUsed ?? false }),
    })
    mutate(`/api/conversations/${id}/messages`)
    if (conversation?.status === "resolved") {
      await fetch(`/api/conversations/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "open" }),
      })
    }
  }, [id, conversation?.status])

  return (
    <div className="flex h-full">
      <div className="flex-1 border-r">
        <div className="border-b px-4 py-2 flex items-center gap-2">
          <span className="font-medium">{conversation?.customer?.name || conversation?.customer?.phone || "..."}</span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${conversation?.status === "open" ? "bg-green-100 text-green-700" : "bg-muted"}`}>{conversation?.status}</span>
        </div>
        {conversation ? <ChatPanel conversationId={id as string} /> : <Skeleton className="m-4 h-96" />}
      </div>
      <div className="w-80">
        <AIReplyPanel conversationId={id as string} onSend={handleSend} />
      </div>
    </div>
  )
}