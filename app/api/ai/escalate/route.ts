import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import type { Prisma } from "@prisma/client"
import { sendWhatsAppMessage } from "@/lib/whatsapp"

interface EscalationRule {
  id: string
  businessId: string
  keywords: string[]
  minOrderValue: number | Prisma.Decimal | null
  isActive: boolean
  createdAt: Date
}

interface ConversationForEscalation {
  id: string
  businessId: string
  status: string
  customer: { name: string | null; phone: string }
  waAccount: { accessToken: string }
}

interface MessageForEscalation {
  id: string
  content: string
  direction: string
  conversationId: string
}

async function getEscalationConfig(businessId: string) {
  const rules: EscalationRule[] = await prisma.escalationRule.findMany({
    where: { businessId, isActive: true }
  })
  const config = await prisma.aIAutoReplyConfig.findUnique({
    where: { businessId }
  })
  const owner = await prisma.user.findFirst({
    where: { businessId, role: "owner" }
  })
  return { rules, config, owner }
}

function shouldEscalate(content: string, intent: string, rules: EscalationRule[], orderAmount?: number): boolean {
  // COMPLAINT always escalates
  if (intent === "COMPLAINT") return true

  // Check keyword rules
  for (const rule of rules) {
    if (rule.keywords && rule.keywords.length > 0) {
      const lowerContent = content.toLowerCase()
      for (const keyword of rule.keywords) {
        if (lowerContent.includes(keyword.toLowerCase())) return true
      }
    }
    // High value order
    if (rule.minOrderValue && orderAmount && Number(orderAmount) >= Number(rule.minOrderValue)) return true
  }

  return false
}

function buildEscalationMessage(conversation: ConversationForEscalation, message: MessageForEscalation, customer: { name: string | null; phone: string }, reason: string): string {
  const content = message?.content || ""
  const preview = content.length > 100
    ? content.substring(0, 100) + "..."
    : content

  return `🚨 [ESCALATION] Balas.ai

📩 Dari: ${customer.name || customer.phone}
🏷️ Alasan: ${reason}
💬 Pesan: "${preview}"
🕐 Waktu: ${new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}

🔗 Buka percakapan: ${process.env.NEXTAUTH_URL || "http://localhost:3000"}/inbox/${conversation.id}`
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { conversationId, messageId, reason } = await req.json()

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        customer: true,
        waAccount: { select: { accessToken: true, phoneNumberId: true } },
        business: { include: { users: true } }
      }
    })

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 })
    }

const userBusinessId = (session.user as { businessId?: string })?.businessId
    if (!userBusinessId) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    if (conversation.businessId !== userBusinessId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const message = messageId
      ? await prisma.message.findUnique({ where: { id: messageId } })
      : await prisma.message.findFirst({
          where: { conversationId, direction: "INBOUND" },
          orderBy: { createdAt: "desc" }
        })

    if (!message) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 })
    }

    // Get escalation config
    const { config, owner } = await getEscalationConfig(conversation.businessId)

    if (!owner) {
      console.error("Escalation error: No owner found")
      return NextResponse.json({ noOwner: true })
    }

    // Build escalation message
    const escMessage = buildEscalationMessage(
      conversation,
      message,
      conversation.customer,
      reason || "Escalation triggered"
    )

    // Send to owner via WhatsApp using WhatsApp account phone number
    const sent = await sendWhatsAppMessage(
      conversation.waAccount.phoneNumberId,
      escMessage,
      conversation.waAccount.accessToken
    )

    // Update conversation status to escalated
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { status: "escalated" }
    })

    // Create escalation log (optional future: EscalationLog model)
    console.error("Escalation sent:", { sentAt: new Date().toISOString() })

    return NextResponse.json({
      success: true,
      escalationId: `esc_${Date.now()}`
    })

  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error))
    console.error("Escalation error:", { error: err.message })
    return NextResponse.json({ error: "Failed to escalate conversation" }, { status: 500 })
  }
}