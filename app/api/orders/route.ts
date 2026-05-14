import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const businessId = searchParams.get("businessId")
  const customerId = searchParams.get("customerId")
  const limit = parseInt(searchParams.get("limit") || "50")
  const offset = parseInt(searchParams.get("offset") || "0")

  const where: Record<string, unknown> = {}
  if (businessId) where.businessId = businessId
  if (customerId) where.customerId = customerId

  const orders = await prisma.order.findMany({
    where,
    include: { customer: true, conversation: true },
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: offset
  })

  return NextResponse.json({ orders })
}

export async function POST(req: NextRequest) {
  const { conversationId, customerId, businessId, type, amount, category, description, items, paymentStatus } = await req.json()

  if (!conversationId || !customerId || !businessId || !type || !amount || !category) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  const order = await prisma.order.create({
    data: {
      conversationId,
      customerId,
      businessId,
      type,
      amount,
      category,
      description,
      items,
      paymentStatus: paymentStatus || "recorded"
    }
  })

  return NextResponse.json({ order }, { status: 201 })
}