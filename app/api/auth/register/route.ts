import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { signUp } from "@/auth"
import { prisma } from "@/lib/prisma"
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  businessName: z.string().min(1).optional(),
})

export async function POST(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "auth-register")
  const { success, remaining, reset } = rateLimit(rateLimitKey, 5, 15 * 60 * 1000)
  const headers = {
    "X-RateLimit-Limit": "5",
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
    const parsed = RegisterSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid data", code: "VALIDATION_ERROR", details: parsed.error.flatten() },
        { status: 400, headers }
      )
    }

    const { email, password, name, businessName } = parsed.data

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } })
    if (existingUser) {
      return NextResponse.json(
        { error: "Email already registered", code: "EMAIL_EXISTS" },
        { status: 409, headers }
      )
    }

    // Create business first if businessName provided
    let businessId: string | undefined
    if (businessName) {
      const business = await prisma.business.create({
        data: { name: businessName },
      })
      businessId = business.id
    }

    // Sign up with Supabase Auth
    const { data, error } = await signUp(email, password, { name, businessId })

    if (error) {
      return NextResponse.json(
        { error: error.message || "Registration failed", code: "REGISTRATION_ERROR" },
        { status: 400, headers }
      )
    }

    // If no business was created, create one now
    if (!businessId && data.user) {
      const business = await prisma.business.create({
        data: { name: `${name}'s Business` },
      })

      // Link user to business
      await prisma.user.update({
        where: { email },
        data: { businessId: business.id, role: "owner" },
      })
    }

    return NextResponse.json(
      { success: true, user: { id: data.user?.id, email: data.user?.email } },
      { status: 201, headers }
    )
  } catch (error) {
    const err = error instanceof Error ? error.message : String(error)
    console.error("[Register] Error:", err)
    return NextResponse.json(
      { error: "Registration failed", code: "INTERNAL_ERROR" },
      { status: 500, headers }
    )
  }
}