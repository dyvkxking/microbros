import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { VertexAI } from "@google-cloud/vertexai"
import { sendWhatsAppMessage } from "@/lib/whatsapp"
import { logger } from "@/lib/logger"

const vertexai = new VertexAI({ project: process.env.GCP_PROJECT_ID || "balas-ai", location: "asia-southeast1" })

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

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const tomorrow = new Date(today)
    tomorrow.setDate(tomorrow.getDate() + 1)

    // Get business data
    const business = await prisma.business.findUnique({ where: { id: businessId } })
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 })
    }

    // Get owner user
    const owner = await prisma.user.findFirst({
      where: { businessId, role: "owner" }
    })

    // Get WA account for sending
    const waAccount = await prisma.whatsAppAccount.findFirst({
      where: { businessId }
    })

    // Count today's stats
    const [todayOrders, todayMessages, todayNewCustomers, openConversations] = await Promise.all([
      prisma.order.findMany({
        where: { businessId, createdAt: { gte: today, lt: tomorrow } }
      }),
      prisma.message.findMany({
        where: { conversation: { businessId }, createdAt: { gte: today, lt: tomorrow } }
      }),
      prisma.customer.findMany({
        where: { businessId, createdAt: { gte: today, lt: tomorrow } }
      }),
      prisma.conversation.count({
        where: { businessId, status: "open" }
      })
    ])

    const totalRevenue = todayOrders
      .filter(o => o.type === "INCOME")
      .reduce((sum, o) => sum + (Number(o.amount) || 0), 0)

    const totalExpense = todayOrders
      .filter(o => o.type === "EXPENSE")
      .reduce((sum, o) => sum + (Number(o.amount) || 0), 0)

    // Generate insight with Gemini
    const model = vertexai.getGenerativeModel({ model: "gemini-2.0-flash" })
    const insightResult = await model.generateContent({
      contents: [{
        role: "user",
        parts: [{ text: `Generate a brief daily insight in Indonesian for business owner. Context: ${business.name}, ${todayOrders.length} orders today, revenue Rp${totalRevenue.toLocaleString()}, ${todayMessages.length} messages, ${todayNewCustomers.length} new customers, ${openConversations} open conversations. Keep it under 100 characters.` }]
      }]
    })

    const insightText = insightResult.response.candidates?.[0]?.content?.parts?.[0]?.text || ""

    // Save daily summary
    const summary = await prisma.dailySummary.upsert({
      where: { businessId_date: { businessId, date: today } },
      create: {
        businessId,
        date: today,
        totalOrders: todayOrders.length,
        totalRevenue,
        totalExpense,
        totalMessages: todayMessages.length,
        newCustomers: todayNewCustomers.length,
        openConversations,
        insightText,
        sentAt: new Date()
      },
      update: {
        totalOrders: todayOrders.length,
        totalRevenue,
        totalExpense,
        totalMessages: todayMessages.length,
        newCustomers: todayNewCustomers.length,
        openConversations,
        insightText,
        sentAt: new Date()
      }
    })

    // Send recap to owner via WA if we have their phone
    if (owner && waAccount) {
      const recapMessage = `📊 *Daily Recap - ${today.toLocaleDateString("id-ID")}*\n\n🏪 ${business.name}\n\n📦 Orders: ${todayOrders.length}\n💰 Revenue: Rp${totalRevenue.toLocaleString()}\n💸 Expense: Rp${totalExpense.toLocaleString()}\n\n💬 Messages: ${todayMessages.length}\n👥 New Customers: ${todayNewCustomers.length}\n\n🔓 Open: ${openConversations}\n\n💡 ${insightText}`

      // Would send WA message here to owner.phone
      // await sendWhatsAppMessage(owner.phone, recapMessage, waAccount.accessToken)
    }

    return NextResponse.json({ success: true, summary })
  } catch (error) {
    logger.error("POST /api/cron/daily-recap error", { error: error instanceof Error ? error.message : String(error) })
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}