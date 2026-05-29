/**
 * GET /api/auth/session — get active session info for client
 * POST /api/auth/session — logout (clear session cookie)
 */
import { NextRequest, NextResponse } from "next/server"
import { getSessionFromCookie, clearSessionCookie } from "@/lib/session"

export async function GET(_req: NextRequest) {
  const session = await getSessionFromCookie()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized", code: "UNAUTHORIZED" }, { status: 401 })
  }

  return NextResponse.json({
    name: session.name,
    email: session.email,
    role: session.role,
  })
}

export async function POST(_req: NextRequest) {
  const response = NextResponse.json({ success: true })
  clearSessionCookie(response)
  return response
}
