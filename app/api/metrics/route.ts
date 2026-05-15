import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { recordRequest, getHealthStatus, getUptimeSeconds } from "@/lib/uptime"

// Track in-flight request timing via a simple ring buffer
const RESPONSE_TIMES_MS: number[] = []
const MAX_TIMES = 100

function addResponseTime(ms: number) {
  if (RESPONSE_TIMES_MS.length >= MAX_TIMES) RESPONSE_TIMES_MS.shift()
  RESPONSE_TIMES_MS.push(ms)
}

function avgResponseTime(): number {
  if (RESPONSE_TIMES_MS.length === 0) return 0
  const sum = RESPONSE_TIMES_MS.reduce((a, b) => a + b, 0)
  return Math.round(sum / RESPONSE_TIMES_MS.length)
}

// Re-export so other modules can call recordRequest
export { recordRequest }

export async function GET() {
  const start = Date.now()

  // DB connectivity check
  let dbConnected = false
  let dbPoolAvailable = true
  try {
    await prisma.$queryRaw`SELECT 1`
    dbConnected = true
  } catch {
    dbPoolAvailable = false
  }

  // Uptime + health from uptime tracker
  const uptime = getUptimeSeconds()
  const health = getHealthStatus()

  // Basic DB pool info via Prisma's connection state check
  // In serverless, each instance has its own pool; we report alive/degraded
  const poolInfo = {
    connected: dbConnected,
    available: dbPoolAvailable,
    // Prisma doesn't expose pool size in standard client;
    // mark degraded if DB is down or we have consecutive failures
    status: dbConnected && health.status !== "down" ? "ok" : "degraded",
  }

  // Prometheus-compatible metrics output
  const metrics = {
    // HTTP metrics
    http_requests_total: {
      value: health.status === "healthy" ? "1" : "0",
      labels: {
        status: health.status,
      },
    },
    // System uptime in seconds
    process_uptime_seconds: {
      value: uptime.toString(),
    },
    // Uptime percentage (0-100)
    uptime_percent: {
      value: health.uptimePercent.toString(),
    },
    // Consecutive failures (alert threshold: >=5)
    consecutive_failures: {
      value: health.consecutiveFailures.toString(),
    },
    // DB connection state
    database_connected: {
      value: dbConnected ? "1" : "0",
    },
    // DB pool status
    database_pool_status: {
      value: poolInfo.status,
    },
  }

  // Also include a human-readable summary in the JSON body
  const body = {
    metrics,
    summary: {
      uptimeSeconds: uptime,
      uptimePercent: health.uptimePercent,
      status: health.status,
      lastDown: health.lastDown,
      consecutiveFailures: health.consecutiveFailures,
      database: poolInfo,
    },
    timestamp: new Date().toISOString(),
  }

  const elapsed = Date.now() - start
  addResponseTime(elapsed)

  const status = health.status === "down" ? 503 : 200
  return NextResponse.json(body, { status })
}