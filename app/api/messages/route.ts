import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const conversationId = searchParams.get("conversationId")
  const limit = parseInt(searchParams.get("limit") || "50")
  const offset = parseInt(searchParams.get("offset") || "0")

  if (!conversationId) {
    return NextResponse.json({ error: "conversationId is required" }, { status: 400 })
  }

  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    take: limit,
    skip: offset
  })

  return NextResponse.json({ messages })
}

export async function POST(req: NextRequest) {
  const { conversationId, content, direction = "OUTBOUND" } = await req.json()

  if (!conversationId || !content) {
    return NextResponse.json({ error: "conversationId and content are required" }, { status: 400 })
  }

  const message = await prisma.message.create({
    data: { conversationId, content, direction, status: "sent" }
  })

  return NextResponse.json({ message }, { status: 201 })
}