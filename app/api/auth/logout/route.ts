/**
 * POST /api/auth/logout — sign out via Supabase Auth
 */
import { NextRequest, NextResponse } from "next/server"
import { signOut } from "@/auth"

export async function POST(req: NextRequest) {
  await signOut()
  return NextResponse.redirect(new URL("/", req.url))
}

export async function GET(req: NextRequest) {
  return POST(req)
}