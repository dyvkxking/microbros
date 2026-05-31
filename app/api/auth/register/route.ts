import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { signUp, signIn } from "@/auth"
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

    // Create business — either from provided name or default
    const business = await prisma.business.create({
      data: { name: businessName ?? `${name}'s Business` },
    })
    const businessId = business.id

    // Sign up with Supabase Auth
    const { data, error } = await signUp(email, password, { name, businessId })

    if (error) {
      return NextResponse.json(
        { error: error.message || "Registration failed", code: "REGISTRATION_ERROR" },
        { status: 400, headers }
      )
    }

    // Auto sign in after successful registration
    const { error: signInError } = await signIn(email, password)
    if (signInError) {
      return NextResponse.json(
        { success: true, user: { id: data.user?.id, email: data.user?.email }, redirectTo: "/login?registered=true" },
        { status: 201, headers }
      )
    }

    // Create Prisma User (Supabase Auth doesn't do this automatically)
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create Prisma user linked to the business
    await prisma.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        password: hashedPassword,
        name,
        role: "owner",
        business: { connect: { id: businessId } },
      },
    })

    // Return JSON so fetch() doesn't follow redirect and lose response body
    return NextResponse.json({ success: true, redirectTo: "/dashboard" }, { status: 200, headers })
  } catch (error) {
    const err = error instanceof Error ? error.message : String(error)
    console.error("[Register] Error:", err)
    return NextResponse.json(
      { error: "Registration failed", code: "INTERNAL_ERROR" },
      { status: 500, headers }
    )
  }
}