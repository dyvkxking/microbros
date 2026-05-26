import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"

/**
 * Custom login route that checks MFA status before establishing a session.
 * Frontend calls this first — if { mfaRequired: true }, redirect to MFA verification.
 * If { mfaRequired: false }, proceed with standard NextAuth signIn.
 */
const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export async function POST(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "auth-login-custom")
  const { success, remaining, reset } = rateLimit(rateLimitKey, 10, 15 * 60 * 1000)
  const headers = {
    "X-RateLimit-Limit": "10",
    "X-RateLimit-Remaining": String(remaining),
    "X-RateLimit-Reset": String(reset),
    "X-API-Version": API_VERSION,
  }

  if (!success) {
    return NextResponse.json(
      { error: "Rate limit exceeded", code: "RATE_LIMIT_EXCEEDED" },
      { status: 429, headers }
    )
  }

  try {
    const parsed = LoginSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", code: "VALIDATION_ERROR", details: parsed.error.flatten() },
        { status: 400, headers }
      )
    }

    const { email, password } = parsed.data

    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return NextResponse.json(
        { error: "Invalid credentials", code: "INVALID_CREDENTIALS" },
        { status: 401, headers }
      )
    }

    const validPassword = await bcrypt.compare(password, user.password)
    if (!validPassword) {
      return NextResponse.json(
        { error: "Invalid credentials", code: "INVALID_CREDENTIALS" },
        { status: 401, headers }
      )
    }

    // Return MFA status so frontend can decide next step
    return NextResponse.json(
      {
        mfaRequired: user.mfaEnabled,
        email: user.email,
        name: user.name,
        // Frontend should:
        // - If mfaRequired: false → call signIn("credentials", { email, password }) from next-auth/react
        // - If mfaRequired: true → redirect to /verify-mfa?email=email for TOTP verification
      },
      { status: 200, headers }
    )
  } catch (error) {
    const err = error instanceof Error ? error.message : String(error)
    console.error("[LoginCheck] Error:", err)
    return NextResponse.json(
      { error: "Login failed", code: "INTERNAL_ERROR" },
      { status: 500, headers }
    )
  }
}
