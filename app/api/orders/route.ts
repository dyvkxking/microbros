import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const customerId = searchParams.get("customerId")
    const status = searchParams.get("status")
    const limit = Math.min(parseInt(searchParams.get("limit") || "200") || 200, 200)
    const offset = Math.max(parseInt(searchParams.get("offset") || "0") || 0, 0)

const businessId = (session.user as { businessId?: string })?.businessId || ""

    const where: Record<string, unknown> = { businessId }
    if (customerId) where.customerId = customerId
    if (status) where.status = status

    const orders = await prisma.order.findMany({
      where,
      include: { customer: true, conversation: true },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset
    })

    return NextResponse.json({ orders })
  } catch (error: any) {
    console.error("Orders GET error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { conversationId, customerId, amount, category, description, items } = await req.json()

    if (!conversationId || !customerId || !amount || !category) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    if (typeof amount !== "number" || amount <= 0) {
      return NextResponse.json({ error: "Invalid amount: must be a positive number" }, { status: 400 })
    }

const businessId = (session.user as { businessId?: string })?.businessId || ""

    // Verify conversation belongs to user's business
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      select: { businessId: true }
    })

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 })
    }

    if (conversation.businessId !== businessId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Verify customer belongs to user's business
    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
      select: { businessId: true }
    })

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 })
    }

    if (customer.businessId !== businessId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const order = await prisma.order.create({
      data: {
        conversationId,
        customerId,
        businessId,
        type: "INCOME",
        amount,
        category,
        description,
        items,
        paymentStatus: "recorded"
      }
    })

    return NextResponse.json({ order }, { status: 201 })
  } catch (error: any) {
    console.error("Orders POST error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}