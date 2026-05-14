import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendWhatsAppMessage } from "@/lib/whatsapp"

async function getEscalationConfig(businessId: string) {
  const rules = await prisma.escalationRule.findMany({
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

function shouldEscalate(content: string, intent: string, rules: any[], orderAmount?: number): boolean {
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
    if (rule.minOrderValue && orderAmount && orderAmount >= rule.minOrderValue) return true
  }

  return false
}

function buildEscalationMessage(conversation: any, message: any, customer: any, reason: string): string {
  const preview = message.content.length > 100
    ? message.content.substring(0, 100) + "..."
    : message.content

  return `🚨 [ESCALATION] Balas.ai

📩 Dari: ${customer.name || customer.phone}
🏷️ Alasan: ${reason}
💬 Pesan: "${preview}"
🕐 Waktu: ${new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}

🔗 Buka percakapan: ${process.env.NEXTAUTH_URL || "http://localhost:3000"}/inbox/${conversation.id}`
}

export async function POST(req: NextRequest) {
  try {
    const { conversationId, messageId, reason } = await req.json()

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        customer: true,
        waAccount: true,
        business: { include: { users: true } }
      }
    })

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 })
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
      console.log("No owner found for escalation")
      return NextResponse.json({ noOwner: true })
    }

    // Build escalation message
    const escMessage = buildEscalationMessage(
      conversation,
      message,
      conversation.customer,
      reason || "Escalation triggered"
    )

    // Send to owner via WhatsApp
    const sent = await sendWhatsAppMessage(
      owner.email, // owner phone or email mapped to WA
      escMessage,
      conversation.waAccount.accessToken
    )

    // Update conversation status to escalated
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { status: "escalated" }
    })

    // Create escalation log (optional future: EscalationLog model)
    console.log(`Escalation sent to owner ${owner.email}:`, sent)

    return NextResponse.json({
      success: true,
      sentTo: owner.email,
      escalationId: `esc_${Date.now()}`
    })

  } catch (error: any) {
    console.error("Escalation error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}