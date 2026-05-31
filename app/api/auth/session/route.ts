/**
 * GET /api/auth/session — get active session
 * POST /api/auth/session — sign out (redirect to /)
 */
import { NextRequest, NextResponse } from "next/server"
import { getSession, signOut } from "@/auth"

export async function GET(req: NextRequest) {
  const session = await getSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized", code: "UNAUTHORIZED" }, { status: 401 })
  }
  return NextResponse.json({
    user: {
      id: session.id,
      name: session.name,
      email: session.email,
      role: session.role,
      businessId: session.businessId,
    },
  })
}

export async function POST(req: NextRequest) {
  await signOut()
  return NextResponse.redirect(new URL("/", req.url))
}