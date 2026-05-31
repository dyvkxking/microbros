import { NextRequest, NextResponse } from "next/server"
import { getSession, revokeSession } from "@/auth"
import { rateLimitAsync, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"

export async function GET(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "me-sessions-get")
  const { success, remaining, reset } = await rateLimitAsync(rateLimitKey, 30, 60000)
  const headers = {
    "X-RateLimit-Remaining": String(remaining),
    "X-RateLimit-Reset": String(reset),
    "X-API-Version": API_VERSION,
  }
  if (!success) {
    return NextResponse.json({ error: "Rate limit exceeded", code: "RATE_LIMIT_EXCEEDED" }, { status: 429, headers })
  }

  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  // Return the current session identified by its JTI (JWT ID) for revocation tracking.
  const currentSession = {
    id: session.jti || session.id,
    userAgent: req.headers.get("user-agent") || "Unknown",
    ip: req.headers.get("x-forwarded-for") || req.headers.get("x-real-ip") || "Unknown",
    lastActive: new Date().toISOString(),
    isCurrent: true,
  }

  return NextResponse.json({ sessions: [currentSession] }, { headers })
}

export async function DELETE(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "me-sessions-delete")
  const { success, remaining, reset } = await rateLimitAsync(rateLimitKey, 20, 60000)
  const headers = {
    "X-RateLimit-Remaining": String(remaining),
    "X-RateLimit-Reset": String(reset),
    "X-API-Version": API_VERSION,
  }
  if (!success) {
    return NextResponse.json({ error: "Rate limit exceeded", code: "RATE_LIMIT_EXCEEDED" }, { status: 429, headers })
  }

  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const sessionId = searchParams.get("sessionId")

  if (!sessionId) {
    return NextResponse.json({ error: "sessionId is required" }, { status: 400, headers })
  }

  const currentJti = session.jti || session.id
  if (sessionId === currentJti) {
    return NextResponse.json(
      { error: "Cannot revoke current session. Use logout instead." },
      { status: 400, headers }
    )
  }

  // Revoke the session by adding its JTI to the blocklist.
  await revokeSession(sessionId, session.id)

  return NextResponse.json({ success: true }, { headers })
}
