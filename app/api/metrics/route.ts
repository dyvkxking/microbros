import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/auth"
import { prisma } from "@/lib/prisma"
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"

function getTrend(current: number, previous: number): { trend: string; positive: boolean } {
  if (previous === 0) return { trend: current > 0 ? "↑ baru" : "—", positive: true }
  const pct = Math.round(((current - previous) / previous) * 100)
  if (pct === 0) return { trend: "0%", positive: true }
  const arrow = pct > 0 ? "↑" : "↓"
  return { trend: `${arrow} ${Math.abs(pct)}%`, positive: pct > 0 }
}

function getPeriodRange(days: number) {
  const now = new Date()
  const currentStart = new Date(now)
  currentStart.setDate(currentStart.getDate() - days)
  currentStart.setHours(0, 0, 0, 0)

  const previousStart = new Date(currentStart)
  previousStart.setDate(previousStart.getDate() - days)

  return { currentStart, previousStart }
}

async function generateAIInsight(params: {
  totalOrders: number
  totalRevenue: number
  openConversations: number
  aiDeflectionRate: number
  orderTrend: string
  revenueTrend: string
  pendingCount: number
}): Promise<string> {
  const { totalOrders, totalRevenue, openConversations, aiDeflectionRate, orderTrend, revenueTrend, pendingCount } = params

  const insights: string[] = []

  // Order performance
  if (totalOrders > 0) {
    insights.push(`${totalOrders} pesanan masuk minggu ini${orderTrend !== "0%" ? ` (${orderTrend})` : ""}`)
  } else {
    insights.push("Belum ada pesanan minggu ini")
  }

  // Revenue
  if (totalRevenue > 0) {
    const formatted = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(totalRevenue)
    insights.push(`Revenue ${formatted}${revenueTrend !== "0%" ? ` (${revenueTrend})` : ""}`)
  }

  // Open conversations
  if (openConversations > 0) {
    insights.push(`${openConversations} percakapan aktif`)
  }

  // Pending
  if (pendingCount > 0) {
    insights.push(`${pendingCount} menunggu respons`)
  }

  // AI deflection
  if (aiDeflectionRate > 70) {
    insights.push(`AI menangani ${aiDeflectionRate}% pesan secara otomatis`)
  } else if (aiDeflectionRate > 0) {
    insights.push(`${aiDeflectionRate}% pesan ditangani AI`)
  }

  if (insights.length === 0) {
    return "Mulai terima pesan WhatsApp untuk melihat insights AI."
  }

  return insights.join(" • ") + "."
}

export async function GET(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "metrics-get")
  const { success, remaining, reset } = rateLimit(rateLimitKey, 60, 60000)
  const headers = {
    "X-RateLimit-Limit": "60",
    "X-RateLimit-Remaining": String(remaining),
    "X-RateLimit-Reset": String(reset),
    "X-API-Version": API_VERSION,
  }

  if (!success) {
    return NextResponse.json(
      { error: "Rate limit exceeded", code: "RATE_LIMIT_EXCEEDED" },
      { status: 429, headers }
    )
  }

  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized", code: "UNAUTHORIZED" }, { status: 401 })
    }

    const businessId = (session as any)?.user?.businessId || ""

    // Period ranges: last 7 days vs previous 7 days
    const { currentStart: curr7Start, previousStart: prev7Start } = getPeriodRange(7)

    // Current period metrics
    const [
      totalOrdersCurrent,
      revenueCurrentAgg,
      openConversationsAgg,
      pendingConversationsAgg,
      messageAgg,
      aiReplyAgg,
    ] = await Promise.all([
      // Orders this week
      prisma.order.aggregate({
        where: { businessId, createdAt: { gte: curr7Start } },
        _count: true,
      }),
      // Revenue this week (INCOME orders)
      prisma.order.aggregate({
        where: { businessId, type: "INCOME", createdAt: { gte: curr7Start } },
        _sum: { amount: true },
      }),
      // Open conversations
      prisma.conversation.aggregate({
        where: { businessId, status: "open", deletedAt: null },
        _count: true,
      }),
      // Pending conversations
      prisma.conversation.aggregate({
        where: { businessId, status: "pending", deletedAt: null },
        _count: true,
      }),
      // All messages
      prisma.message.aggregate({
        where: { conversation: { businessId } },
        _count: true,
      }),
      // AI replies
      prisma.message.aggregate({
        where: { conversation: { businessId }, aiReplyUsed: true },
        _count: true,
      }),
    ])

    // Previous period metrics (for trend comparison)
    const [totalOrdersPrev, revenuePrevAgg] = await Promise.all([
      prisma.order.aggregate({
        where: { businessId, createdAt: { gte: prev7Start, lt: curr7Start } },
        _count: true,
      }),
      prisma.order.aggregate({
        where: { businessId, type: "INCOME", createdAt: { gte: prev7Start, lt: curr7Start } },
        _sum: { amount: true },
      }),
    ])

    const totalOrders = totalOrdersCurrent._count
    const totalRevenue = revenueCurrentAgg._sum.amount ? Number(revenueCurrentAgg._sum.amount) : 0
    const openConversations = openConversationsAgg._count
    const pendingCount = pendingConversationsAgg._count

    const totalMessages = messageAgg._count
    const aiReplies = aiReplyAgg._count
    const aiDeflectionRate = totalMessages > 0 ? Math.round((aiReplies / totalMessages) * 100) : 0

    // Trends (compare current 7 days vs previous 7 days)
    const ordersTrendData = getTrend(totalOrders, totalOrdersPrev._count)
    const revenueTrendData = getTrend(totalRevenue, revenuePrevAgg._sum.amount ? Number(revenuePrevAgg._sum.amount) : 0)

    const aiInsight = await generateAIInsight({
      totalOrders,
      totalRevenue,
      openConversations,
      aiDeflectionRate,
      orderTrend: ordersTrendData.trend,
      revenueTrend: revenueTrendData.trend,
      pendingCount,
    })

    return NextResponse.json({
      totalOrders,
      totalOrdersTrend: `${ordersTrendData.trend}`,
      totalRevenue,
      revenueTrend: `${revenueTrendData.trend}`,
      openConversations,
      conversationsTrend: "—",
      aiDeflectionRate: String(aiDeflectionRate),
      deflectionTrend: "—",
      waitingCount: pendingCount,
      aiInsight,
      aiResolutionRate: String(aiDeflectionRate),
    }, { headers })
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error))
    console.error("Metrics GET error:", err.message)
    return NextResponse.json({ error: "Failed to fetch metrics", code: "INTERNAL_ERROR" }, { status: 500 })
  }
}
