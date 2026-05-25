import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const businessId = (session as any)?.user?.businessId || ""
  const business = await prisma.business.findUnique({ where: { id: businessId } })
  return NextResponse.json({ business })
}

export async function PATCH(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const businessId = (session as any)?.user?.businessId || ""
  const body = await req.json()
  const { name, industry, address, phone } = body
  const business = await prisma.business.update({
    where: { id: businessId },
    data: { name, industry, address, phone }
  })
  return NextResponse.json({ business })
}