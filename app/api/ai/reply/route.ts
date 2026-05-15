// Balas.ai — Customer Response & Order Handling Platform
// WhatsApp-first AI-powered platform for Indonesian MSMEs

import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"
import type { Prisma } from "@prisma/client"
import { logger } from "@/lib/logger"

const ReplySchema = z.object({
  messageId: z.string().min(1),
})

export async function POST(req: NextRequest) {
  // Rate limiting
  const rateLimitKey = getRateLimitKey(req, "reply-post")
  const { success, remaining, reset } = rateLimit(rateLimitKey, 50, 60000)
  if (!success) {
    return NextResponse.json(
      { error: "Rate limit exceeded", code: "RATE_LIMIT_EXCEEDED" },
      { status: 429, headers: { "X-RateLimit-Remaining": String(remaining), "X-RateLimit-Reset": String(reset), "X-API-Version": API_VERSION } }
    )
  }

  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized", code: "UNAUTHORIZED" }, { status: 401 })
    }

    const parsed = ReplySchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", code: "VALIDATION_ERROR", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { messageId } = parsed.data

    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: { conversation: { include: { waAccount: { select: { accessToken: true } }, customer: true } } }
    })

    if (!message) {
      return NextResponse.json({ error: "Message not found", code: "NOT_FOUND" }, { status: 404 })
    }

    const userBusinessId = (session.user as { businessId?: string })?.businessId
    if (!userBusinessId) return NextResponse.json({ error: "Forbidden", code: "FORBIDDEN" }, { status: 403 })
    if (message.conversation.businessId !== userBusinessId) {
      return NextResponse.json({ error: "Forbidden", code: "FORBIDDEN" }, { status: 403 })
    }

    // Skip if already replied by AI or by staff
    if (message.aiReplyUsed || message.repliedBy) {
      return NextResponse.json({ alreadyReplied: true })
    }

    const { VertexAI } = await import("@google-cloud/vertexai")
    const vertexai = new VertexAI({
      project: process.env.GCP_PROJECT_ID || "balas-ai",
      location: "asia-southeast1"
    })

    const AUTO_REPLY_PROMPT = `Kamu adalah AI customer service untuk Balas.ai - platform response WhatsApp UMKM Indonesia.

    Nama bisnis: {businessName}
    Tone: {tone} (friendly/formal/casual)
    SOP: {sopContext}

    Aturan:
    - Balas dalam Bahasa Indonesia yang natural, bukan template
    - Jangan terlalu formal, sound like manusia
    - Kalau tidak tahu produk, bilang "Sebentar kami cek dulu ya"
    - Kalau ORDER, arahkan ke follow up dengan manusia
    - Maksimal 160 karakter per pesan (batas WA)

    Konteks percakapan:
    {conversationHistory}

    Pesan customer: "{messageContent}"

    Balas:`

    async function getConversationHistory(conversationId: string, limit = 5): Promise<string> {
      const messages = await prisma.message.findMany({
        where: { conversationId },
        orderBy: { createdAt: "desc" },
        take: limit,
        select: { content: true, direction: true }
      })
      return messages
        .reverse()
        .map((m) => `${m.direction === "INBOUND" ? "Customer" : "Bot"}: ${m.content}`)
        .join("\n")
    }

    async function getBusinessContext(businessId: string) {
      const config = await prisma.aIAutoReplyConfig.findUnique({
        where: { businessId }
      })
      const business = await prisma.business.findUnique({
        where: { id: businessId }
      })
      const products = await prisma.product.findMany({
        where: { businessId },
        take: 10,
        select: { name: true, price: true, qty: true }
      })
      return { config, business, products }
    }

    // Get business context
    const { config, business, products } = await getBusinessContext(message.conversation.businessId)

    if (!config?.isEnabled) {
      return NextResponse.json({ aiDisabled: true })
    }

    // Check working hours
    if (config.workingHours) {
      const hours = config.workingHours as { start: string; end: string; timezone?: string }
      const now = new Date()
      const hour = now.getHours()
      const [start, end] = [hours.start, hours.end].map((t) => parseInt(t.split(":")[0]) || 0)
      if (hour < start || hour > end) {
        return NextResponse.json({ outsideWorkingHours: true })
      }
    }

    // Build conversation history
    const history = await getConversationHistory(message.conversationId)

    // Build product list for context
    const productList = products
      .map((p) => `- ${p.name}: Rp${Number(p.price).toLocaleString()} (stok: ${p.qty})`)
      .join("\n")

    // Generate AI reply
    const model = vertexai.getGenerativeModel({ model: "gemini-2.0-flash" })

    const fullPrompt = AUTO_REPLY_PROMPT.replace("{businessName}", business?.name || "Bisnis")
      .replace("{tone}", config?.tone || "friendly")
      .replace(
        "{sopContext}",
        config?.sopContext
          ? `${config.sopContext}\n\nProduk:\n${productList || "Tidak ada produk"}`
          : "Balas dengan ramah dan helpful"
      )
      .replace("{conversationHistory}", history || "Tidak ada percakapan sebelumnya")
      .replace("{messageContent}", message.content)

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: fullPrompt }] }]
    })

    const aiReply =
      result.response?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || ""

    if (!aiReply) {
      return NextResponse.json({ error: "No reply generated", code: "AI_ERROR" }, { status: 500 })
    }

    if (!message.fromNumber) {
      return NextResponse.json({ error: "Message has no fromNumber", code: "INVALID_MESSAGE" }, { status: 400 })
    }

    const { sendWhatsAppMessage } = await import("@/lib/whatsapp")

    // Send via WhatsApp
    const sent = await sendWhatsAppMessage(
      message.fromNumber,
      aiReply,
      message.conversation.waAccount.accessToken
    )

    // Save outbound message
    const waResponse = sent as { messages?: { id: string }[] }
    await prisma.message.create({
      data: {
        conversationId: message.conversationId,
        direction: "OUTBOUND",
        content: aiReply,
        waMsgId: waResponse.messages?.[0]?.id,
        status: "sent",
        aiReplyUsed: false,
        repliedBy: null
      }
    })

    // Mark original message
    await prisma.message.update({
      where: { id: messageId },
      data: { aiReplyUsed: true }
    })

    return NextResponse.json({ success: true, reply: aiReply })
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error))
    logger.error("Auto-reply error", { error: err.message })
    return NextResponse.json({ error: "Failed to generate reply", code: "INTERNAL_ERROR" }, { status: 500 })
  }
}

// GET endpoint to trigger auto-reply for all pending messages
export async function GET(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "reply-get")
  const { success, remaining, reset } = rateLimit(rateLimitKey, 10, 60000)
  if (!success) {
    return NextResponse.json(
      { error: "Rate limit exceeded", code: "RATE_LIMIT_EXCEEDED" },
      { status: 429, headers: { "X-RateLimit-Remaining": String(remaining), "X-RateLimit-Reset": String(reset), "X-API-Version": API_VERSION } }
    )
  }

  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized", code: "UNAUTHORIZED" }, { status: 401 })
    }

    const businessId = (session.user as { businessId?: string })?.businessId || ""

    // Find messages that need auto-reply scoped to business
    const pendingMessages = await prisma.message.findMany({
      where: {
        direction: "INBOUND",
        aiReplyUsed: false,
        repliedBy: null,
        intent: { not: null },
        conversation: { businessId }
      },
      include: { conversation: { include: { waAccount: { select: { accessToken: true } } } } },
      take: 10
    })

    const results = []
    for (const msg of pendingMessages) {
      // Call POST internally - fire and forget
      fetch(
        `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/ai/reply`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messageId: msg.id })
        }
      ).catch(err => logger.error("Auto-reply trigger failed", { error: err instanceof Error ? err.message : String(err) }))
      results.push(msg.id)
    }

    return NextResponse.json({ processed: results.length, messageIds: results })
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error))
    logger.error("Auto-reply GET error", { error: err.message })
    return NextResponse.json({ error: "Failed to process messages", code: "INTERNAL_ERROR" }, { status: 500 })
  }
}