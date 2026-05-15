import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const customerId = searchParams.get("customerId")
  const status = searchParams.get("status")
  const limit = Math.min(Math.max(parseInt(searchParams.get("limit") || "200") || 200, 1), 200)
  const offset = Math.max(parseInt(searchParams.get("offset") || "0") || 0, 0)

  const businessId = (session.user as { businessId?: string })?.businessId || ""

  const where: Record<string, unknown> = { businessId }
  if (customerId) where.customerId = customerId
  if (status) where.status = status

  const conversations = await prisma.conversation.findMany({
    where,
    include: {
      customer: true,
      waAccount: { select: { id: true, phoneNumberId: true, businessName: true } },
      _count: { select: { messages: true } }
    },
    orderBy: { lastMessageAt: "desc" },
    take: limit,
    skip: offset
  })

  return NextResponse.json({ conversations })
}