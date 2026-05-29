import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { auth } from "@/auth"
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export async function POST(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "auth-login")
  const { success, remaining, reset } = rateLimit(rateLimitKey, 10, 15 * 60 * 1000)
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

    // Sign in via Neon Auth — sets the __Secure-neon-auth.session_token cookie
    const result = await auth.signIn.email({ email, password })

    if (result.error) {
      return NextResponse.json(
        { error: result.error.message || "Email atau password salah", code: "INVALID_CREDENTIALS" },
        { status: 401, headers }
      )
    }

    return NextResponse.json({ success: true }, { status: 200, headers })
  } catch (error) {
    const err = error instanceof Error ? error.message : String(error)
    console.error("[Login] Error:", err)
    return NextResponse.json(
      { error: "Login failed", code: "INTERNAL_ERROR" },
      { status: 500, headers }
    )
  }
}