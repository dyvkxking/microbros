import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const { reason } = await req.json()

    const conversation = await prisma.conversation.findUnique({ where: { id } })
    if (!conversation) {
      return NextResponse.json({ error: "Not found" }, { status: 404 })
    }

const userBusinessId = (session.user as { businessId?: string })?.businessId
    if (!userBusinessId) return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    if (conversation.businessId !== userBusinessId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 })
    }

    const res = await fetch(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/ai/escalate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: id, reason: reason || "Manual escalation by staff" })
    }).catch((err) => {
      throw new Error(`Escalation fetch failed: ${err instanceof Error ? err.message : String(err)}`)
    })

    const data = await res.json()
    return NextResponse.json(data)
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error))
    console.error("Manual escalate error:", err.message)
    return NextResponse.json({ error: "Failed to escalate conversation" }, { status: 500 })
  }
}