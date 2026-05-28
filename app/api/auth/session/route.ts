/**
 * GET /api/auth/session — get active session count + user role for client
 * POST /api/auth/session — logout all devices
 */
import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/auth"
import { logoutAllDevices, getActiveSessionsCount } from "@/lib/session-manager"

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized", code: "UNAUTHORIZED" }, { status: 401 })
  }

  const userId = (session as any)?.user?.id || ""
  const role = (session as any)?.user?.role || "staff"
  const name = (session as any)?.user?.name || ""
  const email = (session as any)?.user?.email || ""
  const count = await getActiveSessionsCount(userId)

  return NextResponse.json({ activeSessions: count, role, name, email })
}

export async function POST(req: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized", code: "UNAUTHORIZED" }, { status: 401 })
  }

  const userId = (session as any)?.user?.id || ""
  await logoutAllDevices(userId)

  return NextResponse.json({ success: true, message: "All devices logged out" })
}