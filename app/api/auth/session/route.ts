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
      id: (session as any).id,
      name: (session as any).name,
      email: (session as any).email,
      role: (session as any).role,
      businessId: (session as any).businessId,
    },
  })
}

export async function POST(req: NextRequest) {
  await signOut()
  return NextResponse.redirect(new URL("/", req.url))
}