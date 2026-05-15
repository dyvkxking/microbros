import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params

    const conversation = await prisma.conversation.findUnique({
      where: { id },
      include: {
        customer: true,
        waAccount: { select: { id: true, phoneNumberId: true, businessName: true } },
        messages: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            content: true,
            direction: true,
            createdAt: true,
            intent: true,
            intentConfidence: true,
            aiReplyUsed: true,
            repliedBy: true
          }
        }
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

    return NextResponse.json({ conversation })
  } catch (error: any) {
    console.error("Conversation GET error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const { status, assigneeId } = await req.json()

    const conversation = await prisma.conversation.findUnique({ where: { id } })
    if (!conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 })
    }

const userBusinessId = (session.user as { businessId?: string })?.businessId
    if (!userBusinessId) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    if (conversation.businessId !== userBusinessId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const updateData: Record<string, unknown> = {}
    if (status) updateData.status = status
    if (assigneeId !== undefined) updateData.assigneeId = assigneeId

    const updated = await prisma.conversation.update({
      where: { id },
      data: updateData
    })

    return NextResponse.json({ conversation: updated })
  } catch (error: any) {
    console.error("Conversation PATCH error:", error)
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 })
  }
}