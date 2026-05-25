import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const businessId = (session as any)?.user?.businessId || ""
  const accounts = await prisma.whatsAppAccount.findMany({ where: { businessId }, select: { id: true, phoneNumberId: true, businessName: true, isActive: true, createdAt: true } })
  return NextResponse.json({ accounts })
}