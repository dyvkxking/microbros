import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { signIn } from "@/auth"
import { rateLimitAsync, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"
import { prisma } from "@/lib/prisma"

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export async function POST(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "auth-login")
  const { success, remaining, reset } = await rateLimitAsync(rateLimitKey, 10, 15 * 60 * 1000)
  const headers = {
    "X-RateLimit-Limit": "10",
    "X-RateLimit-Remaining": String(remaining),
    "X-RateLimit-Reset": String(reset),
    "X-API-Version": API_VERSION,
  }

  if (!success) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later.", code: "RATE_LIMIT_EXCEEDED" },
      { status: 429, headers }
    )
  }

  try {
    const parsed = LoginSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid credentials", code: "VALIDATION_ERROR" },
        { status: 400, headers }
      )
    }

    const { email, password } = parsed.data

    const { data, error } = await signIn(email, password)

    if (error) {
      return NextResponse.json(
        { error: error.message || "Email atau password salah", code: "INVALID_CREDENTIALS" },
        { status: 401, headers }
      )
    }

    // Check if user has MFA enabled — if so, require TOTP verification before session creation
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, mfaEnabled: true },
    })

    if (user?.mfaEnabled) {
      // Don't create a session yet — require second factor
      return NextResponse.json(
        { mfaRequired: true, email },
        { status: 200, headers }
      )
    }

    // No MFA — redirect to dashboard as before
    return NextResponse.redirect(new URL("/dashboard", req.url), { status: 302, headers })
  } catch (error) {
    const err = error instanceof Error ? error.message : String(error)
    console.error("[Login] Error:", err)
    return NextResponse.json(
      { error: "Login failed", code: "INTERNAL_ERROR" },
      { status: 500, headers }
    )
  }
}
