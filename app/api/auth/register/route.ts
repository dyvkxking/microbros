import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import bcrypt from "bcryptjs"
import { signUp, signIn } from "@/auth"
import { prisma } from "@/lib/prisma"
import { rateLimitAsync, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  businessName: z.string().min(1).optional(),
})

export async function POST(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "auth-register")
  const { success, remaining, reset } = await rateLimitAsync(rateLimitKey, 5, 15 * 60 * 1000)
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
        { error: "Email sudah terdaftar. Gunakan email lain atau login.", code: "EMAIL_EXISTS" },
        { status: 409, headers }
      )
    }

    // Create business — either from provided name or default
    console.log("[Register] Creating business for:", name, "businessName:", businessName)
    const business = await prisma.business.create({
      data: { name: businessName ?? `${name}'s Business` },
    })
    const businessId = business.id
    console.log("[Register] Business created:", businessId)

    // Sign up with Supabase Auth
    console.log("[Register] Attempting signUp for:", email)
    const { data, error } = await signUp(email, password, { name, businessId })
    console.log("[Register] signUp result:", JSON.stringify({ hasData: !!data, hasError: !!error, userId: data?.user?.id, sessionExists: !!data?.session, errorMsg: error?.message }))

    if (error) {
      console.error("[Register] Supabase signUp error:", JSON.stringify(error))
      return NextResponse.json(
        { error: error.message || "Registration failed", code: "REGISTRATION_ERROR" },
        { status: 400, headers }
      )
    }

    // Auto sign in after successful registration
    console.log("[Register] Attempting signIn for:", email)
    const { error: signInError } = await signIn(email, password)
    console.log("[Register] signIn result:", JSON.stringify({ error: signInError?.message }))
    if (signInError) {
      // Supabase may require email confirmation — sign-up succeeded but auto-login failed
      if (data.user) {
        return NextResponse.json(
          {
            success: true,
            needsEmailConfirmation: true,
            user: { id: data.user.id, email: data.user.email },
            message: "Akun berhasil dibuat. Silakan cek email untuk verifikasi sebelum login.",
          },
          { status: 201, headers }
        )
      }
      return NextResponse.json(
        { success: true, user: { id: data.user?.id, email: data.user?.email }, redirectTo: "/login?registered=true" },
        { status: 201, headers }
      )
    }

    // Create Prisma User (Supabase Auth doesn't do this automatically)
    const hashedPassword = await bcrypt.hash(password, 12)

    // Create Prisma user linked to the business
    console.log("[Register] Creating Prisma user for:", email, "businessId:", businessId)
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
    console.log("[Register] Prisma user created")

    console.log("[Register] Success for:", email)
    // Return JSON so fetch() doesn't follow redirect and lose response body
    return NextResponse.json({ success: true, redirectTo: "/dashboard" }, { status: 200, headers })
  } catch (error) {
    const err = error instanceof Error ? error.message : String(error)
    console.error("[Register] Uncaught error:", err, "\nStack:", error instanceof Error ? error.stack : "")
    return NextResponse.json(
      { error: "Registration failed", code: "INTERNAL_ERROR" },
      { status: 500, headers }
    )
  }
}