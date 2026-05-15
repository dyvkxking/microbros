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

    // Get business and WA account
    const business = await prisma.business.findUnique({ where: { id: businessId } })
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 })
    }

    const waAccount = await prisma.whatsAppAccount.findFirst({
      where: { businessId }
    })

    // Get today's stats
    const [todayOrders, todayMessages, todayNewCustomers, openConversations] = await Promise.all([
      prisma.order.findMany({
        where: { businessId, createdAt: { gte: today, lt: tomorrow } }
      }),
      prisma.message.count({
        where: { conversation: { businessId }, createdAt: { gte: today, lt: tomorrow } }
      }),
      prisma.customer.count({
        where: { businessId, createdAt: { gte: today, lt: tomorrow } }
      }),
      prisma.conversation.count({
        where: { businessId, status: "open" }
      })
    ])

    const totalRevenue = todayOrders
      .filter(o => o.type === "INCOME")
      .reduce((sum, o) => sum + (Number(o.amount) || 0), 0)

    // Analyze with Gemini - why was today slow?
    const model = vertexai.getGenerativeModel({ model: "gemini-2.0-flash" })

    let insightText = ""
    try {
      const insightResult = await model.generateContent({
        contents: [{
          role: "user",
          parts: [{ text: `Anda adalah konsultan bisnis untuk pemilik MSM di Indonesia. Analisa hari ini untuk bisnis "${business.name}": ${todayOrders.length} pesanan, revenue Rp${totalRevenue.toLocaleString()}, ${todayMessages} pesan masuk, ${todayNewCustomers} pelanggan baru, ${openConversations} percakapan terbuka.

Jika angka-angka rendah (sepi), jelaskan kemungkinan penyebab dan saran perbaikan dalam maksimal 120 karakter bahasa Indonesia yang casual. Jika angka baik, berikan pujian singkat dan saran untuk besok. Jawaban dalam bahasa Indonesia.` }]
        }]
      })

      insightText = insightResult.response.candidates?.[0]?.content?.parts?.[0]?.text || ""
    } catch (aiError) {
      logger.error("AI insight generation error", { error: aiError instanceof Error ? aiError.message : String(aiError) })
      // Fallback insight
      if (todayOrders.length < 3 && todayMessages < 5) {
        insightText = "Hari ini terlihat sepi. Coba promosikan produk di WA story atau perluas jam operasional."
      } else {
        insightText = "Hari yang baik! Tetap konsisten melayani pelanggan."
      }
    }

    // Update or create DailySummary with insight
    const summary = await prisma.dailySummary.upsert({
      where: { businessId_date: { businessId, date: today } },
      create: {
        businessId,
        date: today,
        totalOrders: todayOrders.length,
        totalRevenue,
        totalExpense: todayOrders.filter(o => o.type === "EXPENSE").reduce((sum, o) => sum + (Number(o.amount) || 0), 0),
        totalMessages: todayMessages,
        newCustomers: todayNewCustomers,
        openConversations,
        insightText,
        sentAt: new Date()
      },
      update: {
        insightText
      }
    })

    // Optionally send insight to owner via WA
    if (waAccount && insightText) {
      // Find owner user to send notification (but we don't have their phone)
      // For cron-triggered insight, we don't know owner's phone - skip WA send
      // The owner can request rekap anytime via WA
    }

    return NextResponse.json({ success: true, summary })
  } catch (error) {
    logger.error("POST /api/cron/ai-insight error", { error: error instanceof Error ? error.message : String(error) })
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}