import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { reason } = await req.json()

    // Fetch conversation and escalate
    const conv = await prisma.conversation.findUnique({ where: { id } })
    if (!conv) return NextResponse.json({ error: "Not found" }, { status: 404 })

    // Call escalation API
    const res = await fetch(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/ai/escalate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conversationId: id, reason: reason || "Manual escalation by staff" })
    })

    const data = await res.json()
    return NextResponse.json(data)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}