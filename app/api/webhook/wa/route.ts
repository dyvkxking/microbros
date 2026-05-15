import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createHmac } from "crypto"
import { sendWhatsAppMessage } from "@/lib/whatsapp"
import { logger } from "@/lib/logger"

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams
  const mode = searchParams.get("hub.mode")
  const token = searchParams.get("hub.verify_token")
  const challenge = searchParams.get("hub.challenge")

  if (mode === "subscribe" && token === process.env.WHATSAPP_WEBHOOK_SECRET) {
    return new NextResponse(challenge, { status: 200 })
  }
  return new NextResponse("Forbidden", { status: 403 })
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text()

    // HMAC signature verification
    const signature = req.headers.get("X-Hub-Signature-256")
    if (!signature) {
      return new NextResponse("Unauthorized", { status: 401 })
    }
    const expectedSig = createHmac('sha256', process.env.WHATSAPP_APP_SECRET || '')
      .update(rawBody)
      .digest('hex')
    if (signature !== `sha256=${expectedSig}`) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const body = JSON.parse(rawBody)
    const entry = body.entry?.[0]
    const changes = entry?.changes?.[0]
    const message = changes?.value?.messages?.[0]

    if (!message) return new NextResponse("OK", { status: 200 })

    const from = message.from
    const waMsgId = message.id
    const content = message.text?.body || ""
    const timestamp = message.timestamp

    // Find WhatsApp account by phone number ID
    const waAccount = await prisma.whatsAppAccount.findFirst({
      where: { phoneNumberId: message.recipient_id || process.env.WHATSAPP_PHONE_ID! }
    })
    if (!waAccount) return new NextResponse("OK", { status: 200 })

    // Find or create customer
    let customer = await prisma.customer.findFirst({
      where: { businessId: waAccount.businessId, phone: from }
    })
    if (!customer) {
      customer = await prisma.customer.create({
        data: { name: from, phone: from, waId: from, businessId: waAccount.businessId }
      })
    }

    // Find or create conversation
    let conversation = await prisma.conversation.findFirst({
      where: { waAccountId: waAccount.id, customerId: customer.id }
    })
    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: { waAccountId: waAccount.id, customerId: customer.id, businessId: waAccount.businessId }
      })
    }

    // Save message
    await prisma.$transaction(async (tx) => {
      await tx.message.create({
        data: {
          conversationId: conversation.id,
          direction: "INBOUND",
          content,
          waMsgId,
          fromNumber: from,
          status: "pending"
        }
      })

      // Update conversation lastMessageAt
      await tx.conversation.update({
        where: { id: conversation.id },
        data: { lastMessageAt: new Date() }
      })

      // Update customer lastMessageAt
      await tx.customer.update({
        where: { id: customer.id },
        data: { lastMessageAt: new Date() }
      })
    })

    // Check for owner commands (rekap, laporan, summary)
    const lowerContent = content.toLowerCase().trim()
    const isCommand = lowerContent === "rekap" || lowerContent === "laporan" || lowerContent === "summary" || lowerContent === "/rekap" || lowerContent === "/laporan" || lowerContent === "/summary"

    if (isCommand && conversation) {
      // Build today's recap and send back to owner
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      const [todayOrders, todayMessages, todayNewCustomers, openConversations] = await Promise.all([
        prisma.order.findMany({
          where: { businessId: waAccount.businessId, createdAt: { gte: today, lt: tomorrow } }
        }),
        prisma.message.count({
          where: { conversation: { businessId: waAccount.businessId }, createdAt: { gte: today, lt: tomorrow } }
        }),
        prisma.customer.count({
          where: { businessId: waAccount.businessId, createdAt: { gte: today, lt: tomorrow } }
        }),
        prisma.conversation.count({
          where: { businessId: waAccount.businessId, status: "open" }
        })
      ])

      const totalRevenue = todayOrders
        .filter(o => o.type === "INCOME")
        .reduce((sum, o) => sum + (Number(o.amount) || 0), 0)

      const totalExpense = todayOrders
        .filter(o => o.type === "EXPENSE")
        .reduce((sum, o) => sum + (Number(o.amount) || 0), 0)

      const recapMessage = `📊 *Rekap Hari Ini - ${today.toLocaleDateString("id-ID")}*\n\n🏪 ${waAccount.businessName || "Bisnis Anda"}\n\n📦 Pesanan: ${todayOrders.length}\n💰 Penjualan: Rp${totalRevenue.toLocaleString("id-ID")}\n💸 Pengeluaran: Rp${totalExpense.toLocaleString("id-ID")}\n\n💬 Pesan: ${todayMessages}\n👥 Pelanggan Baru: ${todayNewCustomers}\n\n🔓 Terbuka: ${openConversations}`

      // Fire-and-forget: send recap back to owner via WhatsApp
      fetch(`${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/api/owner/command`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          content: `/rekap`,
          waAccountId: waAccount.id
        })
      }).catch(() => {
        // Fallback: send directly
        sendWhatsAppMessage(from, recapMessage, waAccount.accessToken).catch(() => {})
      })
    }

    return new NextResponse("OK", { status: 200 })
  } catch (error) {
    logger.error("Webhook error", { error: error instanceof Error ? error.message : String(error) })
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}