import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const body = await req.json()
  const { conversationId, content, direction = "OUTBOUND", aiReplyUsed = false } = body
  const userId = (session as any)?.user?.id || ""
  const conversation = await prisma.conversation.findFirst({ where: { id: conversationId } })
  if (!conversation) return NextResponse.json({ error: "Not found" }, { status: 404 })
  const message = await prisma.message.create({
    data: { conversationId, content, direction, repliedBy: direction === "OUTBOUND" ? userId : null, aiReplyUsed: direction === "OUTBOUND" ? aiReplyUsed : false }
  })
  await prisma.conversation.update({ where: { id: conversationId }, data: { lastMessageAt: new Date() } })
  return NextResponse.json({ message }, { status: 201 })
}