import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const health = {
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: "1.0.0",
    services: {
      database: "unknown",
    }
  }

  try {
    await prisma.$queryRaw`SELECT 1`
    health.services.database = "ok"
  } catch {
    health.services.database = "error"
    health.status = "degraded"
  }

  const status = health.status === "ok" ? 200 : 503
  return NextResponse.json(health, { status })
}