import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getSession } from "@/auth"
import { prisma } from "@/lib/prisma"
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"
import { can } from "@/lib/rbac"
import { encryptToken, decryptToken } from "@/lib/whatsapp"

const WhatsAppAccountSchema = z.object({
  phoneNumberId: z.string().min(1),
  wabaId: z.string().min(1),
  accessToken: z.string().min(1),
  appId: z.string().min(1),
  appSecret: z.string().min(1),
  displayPhoneNumber: z.string().min(1),
  businessName: z.string().optional(),
})

export async function GET(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "whatsapp-accounts-get")
  const { success, remaining, reset } = rateLimit(rateLimitKey, 60, 60000)
  const headers = {
    "X-RateLimit-Limit": "60",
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
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized", code: "UNAUTHORIZED" }, { status: 401 })
    }

    const userRole = (session as any)?.user?.role || ""
    if (!can(userRole, "channels:read")) {
      return NextResponse.json({ error: "Forbidden", code: "FORBIDDEN" }, { status: 403 })
    }

    const businessId = (session as any)?.user?.businessId || ""

    const accounts = await prisma.whatsAppAccount.findMany({
      where: { businessId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        phoneNumberId: true,
        displayPhoneNumber: true,
        businessName: true,
        isActive: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ accounts }, { headers })
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error))
    console.error("WhatsApp accounts GET error:", err.message)
    return NextResponse.json({ error: "Failed to fetch WhatsApp accounts", code: "INTERNAL_ERROR" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "whatsapp-accounts-post")
  const { success, remaining, reset } = rateLimit(rateLimitKey, 10, 60000)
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
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: "Unauthorized", code: "UNAUTHORIZED" }, { status: 401 })
    }

    const userRole = (session as any)?.user?.role || ""
    if (!can(userRole, "channels:write")) {
      return NextResponse.json({ error: "Forbidden", code: "FORBIDDEN" }, { status: 403 })
    }

    const businessId = (session as any)?.user?.businessId || ""

    const parsed = WhatsAppAccountSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", code: "VALIDATION_ERROR", details: parsed.error.flatten() },
        { status: 400, headers }
      )
    }

    const { phoneNumberId, wabaId, accessToken, appId, appSecret, displayPhoneNumber, businessName } = parsed.data

    // Check if phoneNumberId already registered
    const existing = await prisma.whatsAppAccount.findUnique({ where: { phoneNumberId } })
    if (existing) {
      return NextResponse.json(
        { error: "WhatsApp account already registered", code: "ALREADY_EXISTS" },
        { status: 409, headers }
      )
    }

    // Encrypt credentials before storing
    const encryptedAccessToken = encryptToken(accessToken)
    const encryptedAppSecret = encryptToken(appSecret)

    // Generate a webhook verify token
    const crypto = await import("crypto")
    const webhookVerifyToken = crypto.randomUUID()

    const account = await prisma.whatsAppAccount.create({
      data: {
        phoneNumberId,
        wabaId,
        accessToken: encryptedAccessToken,
        appId,
        appSecret: encryptedAppSecret,
        displayPhoneNumber,
        businessName,
        webhookVerifyToken,
        businessId,
      },
      select: {
        id: true,
        phoneNumberId: true,
        displayPhoneNumber: true,
        businessName: true,
        isActive: true,
        webhookVerifyToken: true,
        createdAt: true,
      },
    })

    return NextResponse.json({ account }, { status: 201, headers })
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error))
    console.error("WhatsApp accounts POST error:", err.message)
    return NextResponse.json(
      { error: "Failed to add WhatsApp account", code: "INTERNAL_ERROR" },
      { status: 500, headers }
    )
  }
}
