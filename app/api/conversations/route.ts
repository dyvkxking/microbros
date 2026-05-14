import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const businessId = searchParams.get("businessId")
  const status = searchParams.get("status")
  const limit = parseInt(searchParams.get("limit") || "50")
  const offset = parseInt(searchParams.get("offset") || "0")

  const where: Record<string, unknown> = {}
  if (businessId) where.businessId = businessId
  if (status) where.status = status

  const conversations = await prisma.conversation.findMany({
    where,
    include: { customer: true, waAccount: true, _count: { select: { messages: true } } },
    orderBy: { lastMessageAt: "desc" },
    take: limit,
    skip: offset
  })

  return NextResponse.json({ conversations })
}