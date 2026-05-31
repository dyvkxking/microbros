import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/auth"
import { prisma } from "@/lib/prisma"
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"
import { can } from "@/lib/rbac"

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const rateLimitKey = getRateLimitKey(req, "whatsapp-setup-get")
  const { success, remaining, reset } = rateLimit(rateLimitKey, 30, 60000)
  const headers = {
    "X-RateLimit-Limit": "30",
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

    const account = await prisma.whatsAppAccount.findFirst({
      where: { id, businessId },
      select: {
        id: true,
        phoneNumberId: true,
        displayPhoneNumber: true,
        webhookVerifyToken: true,
        isActive: true,
      },
    })

    if (!account) {
      return NextResponse.json({ error: "Not found", code: "NOT_FOUND" }, { status: 404, headers })
    }

    // Build the webhook URL from env
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || "https://your-domain.com"
    const webhookUrl = `${appUrl.replace(/\/$/, "")}/api/webhook/wa`

    return NextResponse.json({
      accountId: account.id,
      webhookUrl,
      verifyToken: account.webhookVerifyToken,
      displayPhoneNumber: account.displayPhoneNumber,
    }, { headers })
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error))
    console.error("WhatsApp setup GET error:", err.message)
    return NextResponse.json(
      { error: "Failed to fetch setup info", code: "INTERNAL_ERROR" },
      { status: 500, headers }
    )
  }
}
