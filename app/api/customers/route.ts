import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const businessId = (session as any)?.user?.businessId || ""

  const { searchParams } = new URL(req.url)
  const search = searchParams.get("search") || ""
  const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 100)
  const offset = parseInt(searchParams.get("offset") || "0")

  const where: any = { businessId }
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { phone: { contains: search, mode: "insensitive" } },
    ]
  }

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where,
      orderBy: { updatedAt: "desc" },
      skip: offset,
      take: limit,
      select: { id: true, name: true, phone: true, waId: true, lastMessageAt: true, createdAt: true },
    }),
    prisma.customer.count({ where }),
  ])

  return NextResponse.json({ customers, total })
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const businessId = (session as any)?.user?.businessId || ""

  const body = await req.json()
  const { name, phone, waId } = body

  const customer = await prisma.customer.create({
    data: { name, phone, waId, businessId },
  })
  return NextResponse.json({ customer }, { status: 201 })
}
