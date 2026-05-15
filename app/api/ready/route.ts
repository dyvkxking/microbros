import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { recordRequest } from "@/lib/uptime"

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`
    recordRequest(true)
    return NextResponse.json({ ready: true })
  } catch {
    recordRequest(false)
    return NextResponse.json({ ready: false }, { status: 503 })
  }
}