/**
 * [...nextauth] route — Supabase Auth handles sessions client-side
 * No server-side NextAuth handler needed
 */
import { NextResponse } from "next/server"

export async function GET() {
  return NextResponse.json({ error: "Auth handled by Supabase" }, { status: 404 })
}

export async function POST() {
  return NextResponse.json({ error: "Auth handled by Supabase" }, { status: 404 })
}