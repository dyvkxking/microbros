import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { id } = await params

  const customer = await prisma.customer.findUnique({
    where: { id },
    include: {
      conversations: {
        orderBy: { lastMessageAt: "desc" },
        take: 10,
        select: { id: true, status: true, lastMessageAt: true, createdAt: true },
      },
      orders: {
        orderBy: { createdAt: "desc" },
        take: 5,
        select: { id: true, type: true, amount: true, paymentStatus: true, createdAt: true },
      },
    },
  })

  if (!customer) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ customer })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const { id } = await params

  const body = await req.json()
  const { name, phone } = body

  const customer = await prisma.customer.update({
    where: { id },
    data: { name, phone },
  })
  return NextResponse.json({ customer })
}