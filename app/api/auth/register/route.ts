import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"

const RegisterSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  businessName: z.string().min(2, "Business name must be at least 2 characters"),
})

export async function POST(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "auth-register")
  const { success, remaining, reset } = rateLimit(rateLimitKey, 5, 15 * 60 * 1000) // 5 per 15 min
  const headers = {
    "X-RateLimit-Limit": "5",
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
    const parsed = RegisterSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid input", code: "VALIDATION_ERROR", details: parsed.error.flatten() },
        { status: 400 }
      )
    }

    const { name, email, password, businessName } = parsed.data

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json(
        { error: "Email already registered", code: "EMAIL_EXISTS" },
        { status: 400 }
      )
    }

    // Create business first
    const business = await prisma.business.create({
      data: { name: businessName },
    })

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create owner user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: "owner",
        businessId: business.id,
      },
    })

    // Note: Auto-login after registration disabled pending Neon Auth credentials flow verification
    // Frontend should redirect to login page after successful registration
    // TODO: Verify signIn("credentials") works with Neon Auth before re-enabling

    return NextResponse.json(
      {
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
        business: { id: business.id, name: business.name },
      },
      { status: 201, headers }
    )
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error))
    console.error("Register error:", err.message)
    return NextResponse.json(
      { error: "Registration failed", code: "INTERNAL_ERROR" },
      { status: 500 }
    )
  }
}
