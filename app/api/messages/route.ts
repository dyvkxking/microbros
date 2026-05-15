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
    const conversationId = searchParams.get("conversationId")
    const limit = Math.min(parseInt(searchParams.get("limit") || "200"), 200) || 200
    const offset = parseInt(searchParams.get("offset") || "0")

    if (!conversationId) {
      return NextResponse.json({ error: "conversationId is required" }, { status: 400 })
    }

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      select: { businessId: true }
    })

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 })
    }

const userBusinessId = (session.user as { businessId?: string })?.businessId
    if (!userBusinessId) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    if (conversation.businessId !== userBusinessId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: "asc" },
      take: limit,
      skip: offset
    })

    return NextResponse.json({ messages })
  } catch (error: any) {
    console.error("Messages GET error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { conversationId, content, direction = "OUTBOUND", waMsgId } = await req.json()

    if (!conversationId || !content) {
      return NextResponse.json({ error: "conversationId and content are required" }, { status: 400 })
    }

    if (direction !== "INBOUND" && direction !== "OUTBOUND") {
      return NextResponse.json({ error: "direction must be INBOUND or OUTBOUND" }, { status: 400 })
    }

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      select: { businessId: true }
    })

    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 })
    }

const userBusinessId = (session.user as { businessId?: string })?.businessId
    if (!userBusinessId) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    if (conversation.businessId !== userBusinessId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    // Idempotency: check if message with same waMsgId already exists
    if (waMsgId) {
      const existing = await prisma.message.findFirst({ where: { waMsgId } })
      if (existing) {
        return NextResponse.json({ message: existing, duplicate: true }, { status: 200 })
      }
    }

    const message = await prisma.message.create({
      data: { conversationId, content, direction, status: "sent" }
    })

    return NextResponse.json({ message }, { status: 201 })
  } catch (error: any) {
    console.error("Messages POST error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}