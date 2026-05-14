import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { VertexAI } from "@google-cloud/vertexai"
import { sendWhatsAppMessage } from "@/lib/whatsapp"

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

export async function POST(req: NextRequest) {
  try {
    const { messageId } = await req.json()

    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: { conversation: { include: { waAccount: true, customer: true } } }
    })

    if (!message) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 })
    }

    // Skip if already replied by AI or by staff
    if (message.aiReplyUsed || message.repliedBy) {
      return NextResponse.json({ alreadyReplied: true })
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
      const [start, end] = [hours.start, hours.end].map((t) => parseInt(t.split(":")[0]))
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
      return NextResponse.json({ error: "No reply generated" }, { status: 500 })
    }

    // Send via WhatsApp
    const sent = await sendWhatsAppMessage(
      message.fromNumber!,
      aiReply,
      message.conversation.waAccount.accessToken
    )

    // Save outbound message
    await prisma.message.create({
      data: {
        conversationId: message.conversationId,
        direction: "OUTBOUND",
        content: aiReply,
        waMsgId: sent.messages?.[0]?.id,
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
  } catch (error: any) {
    console.error("Auto-reply error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// GET endpoint to trigger auto-reply for all pending messages
export async function GET() {
  try {
    // Find messages that need auto-reply
    const pendingMessages = await prisma.message.findMany({
      where: {
        direction: "INBOUND",
        aiReplyUsed: false,
        repliedBy: null,
        intent: { not: null }
      },
      include: { conversation: { include: { waAccount: true } } },
      take: 10
    })

    const results = []
    for (const msg of pendingMessages) {
      // Call POST internally
      await fetch(
        `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/ai/reply`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messageId: msg.id })
        }
      )
      results.push(msg.id)
    }

    return NextResponse.json({ processed: results.length, messageIds: results })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}