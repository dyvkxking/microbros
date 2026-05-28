import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"
import { signIn } from "@/auth"

/**
 * Custom login route that validates credentials against local Prisma database
 * and establishes a session using Neon Auth.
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

    // If MFA is enabled, return MFA required status
    if (user.mfaEnabled) {
      return NextResponse.json(
        {
          mfaRequired: true,
          email: user.email,
          name: user.name,
        },
        { status: 200, headers }
      )
    }

    // For non-MFA users, sign in using Neon Auth's email method
    const signInResult = await signIn.email({
      email,
      password,
    })

    // Check if there was an error
    if (signInResult && typeof signInResult === "object" && "error" in signInResult) {
      console.error("[Login] Neon Auth signIn error:", signInResult.error)
      return NextResponse.json(
        { error: "Authentication service error", code: "AUTH_ERROR" },
        { status: 401, headers }
      )
    }

    // Return success - session should be established via cookies
    return NextResponse.json(
      {
        success: true,
        mfaRequired: false,
        email: user.email,
        name: user.name,
      },
      { status: 200, headers }
    )
  } catch (error) {
    const err = error instanceof Error ? error.message : String(error)
    console.error("[Login] Error:", err)
    return NextResponse.json(
      { error: "Login failed", code: "INTERNAL_ERROR" },
      { status: 500, headers }
    )
  }
}
