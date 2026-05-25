import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { auth } from "./auth"

export default auth.middleware({
  loginUrl: "/login",
})

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/auth|api/webhook|api/cron|api/owner|api/health|api/ready).*)",
  ],
}