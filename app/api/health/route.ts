import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { recordRequest } from "@/lib/uptime"

export async function GET() {
  const health = {
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: "1.0.0",
    services: {
      database: "unknown",
    },
  }

  try {
    await prisma.$queryRaw`SELECT 1`
    health.services.database = "ok"
    recordRequest(true)
  } catch {
    health.services.database = "error"
    health.status = "degraded"
    recordRequest(false)
  }

  const status = health.status === "ok" ? 200 : 503
  return NextResponse.json(health, { status })
}