import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { sendWhatsAppMessage } from "@/lib/whatsapp"
import { logger } from "@/lib/logger"

export async function POST(req: NextRequest) {
  try {
    // Verify cron secret
    const authHeader = req.headers.get("authorization") || ""
    const expected = `Bearer ${process.env.CRON_SECRET || ""}`
    if (!authHeader.startsWith("Bearer ") || authHeader !== expected) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const businessId = searchParams.get("businessId")

    if (!businessId) {
      return NextResponse.json({ error: "businessId is required" }, { status: 400 })
    }

    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)

    // Find conversations with no staff reply in 24h
    const pendingConversations = await prisma.conversation.findMany({
      where: {
        businessId,
        status: "open",
        lastMessageAt: { lt: twentyFourHoursAgo },
        messages: { some: { direction: "INBOUND" } }
      },
      include: { customer: true, waAccount: true }
    })

    const results = []
    for (const conversation of pendingConversations) {
      const lastMessage = await prisma.message.findFirst({
        where: { conversationId: conversation.id },
        orderBy: { createdAt: "desc" }
      })

      if (lastMessage?.direction === "INBOUND") {
        const reply = "Halo! Kami belum dapat balasan. Ada yang bisa kami bantu? 😊"
        await sendWhatsAppMessage(conversation.customer.phone, reply, conversation.waAccount.accessToken)

        await prisma.conversation.update({
          where: { id: conversation.id },
          data: { status: "pending" }
        })

        results.push({ conversationId: conversation.id, customer: conversation.customer.phone })
      }
    }

    return NextResponse.json({ success: true, followUpsSent: results.length, results })
  } catch (error) {
    logger.error("POST /api/cron/follow-up error", { error: error instanceof Error ? error.message : String(error) })
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}