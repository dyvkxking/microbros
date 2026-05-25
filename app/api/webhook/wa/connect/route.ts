import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  const businessId = (session as any)?.user?.businessId || ""
  const body = await req.json()
  const { phoneNumberId, waBusinessAcct, accessToken } = body
  const account = await prisma.whatsAppAccount.create({ data: { phoneNumberId, waBusinessAcct, accessToken, businessId, businessName: "", webhookVerifyToken: crypto.randomUUID() } })
  return NextResponse.json({ account }, { status: 201 })
}