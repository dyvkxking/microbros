import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const conversation = await prisma.conversation.findUnique({
    where: { id },
    include: { customer: true, waAccount: true, messages: { orderBy: { createdAt: "asc" } }, order: true }
  })

  if (!conversation) {
    return NextResponse.json({ error: "Conversation not found" }, { status: 404 })
  }

  return NextResponse.json({ conversation })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { status, assigneeId } = await req.json()

  const updateData: Record<string, unknown> = {}
  if (status) updateData.status = status
  if (assigneeId !== undefined) updateData.assigneeId = assigneeId

  const conversation = await prisma.conversation.update({
    where: { id },
    data: updateData
  })

  return NextResponse.json({ conversation })
}