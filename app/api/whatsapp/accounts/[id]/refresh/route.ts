import { NextRequest, NextResponse } from "next/server"
import { getSession } from "@/auth"
import { prisma } from "@/lib/prisma"
import { rateLimit, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"
import { can } from "@/lib/rbac"
import { getDecryptedWhatsAppAccount } from "@/lib/whatsapp"

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const rateLimitKey = getRateLimitKey(req, "whatsapp-refresh-post")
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

    const account = await prisma.whatsAppAccount.findFirst({
      where: { id, businessId },
    })

    if (!account) {
      return NextResponse.json({ error: "Not found", code: "NOT_FOUND" }, { status: 404, headers })
    }

    const decrypted = await getDecryptedWhatsAppAccount({ id })
    if (!decrypted) {
      return NextResponse.json(
        { error: "Failed to decrypt credentials", code: "TOKEN_ERROR" },
        { status: 500, headers }
      )
    }

    // Test the Meta Graph API — verify credentials are valid
    const metaRes = await fetch(
      `https://graph.facebook.com/v18.0/${decrypted.phoneNumberId}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${decrypted.accessToken}`,
          "Content-Type": "application/json",
        },
      }
    )

    if (!metaRes.ok) {
      const err = await metaRes.json().catch(() => ({}))
      return NextResponse.json(
        {
          error: err?.error?.message || "WhatsApp credentials invalid or expired. Please reconnect your account.",
          code: "TOKEN_EXPIRED",
        },
        { status: 401, headers }
      )
    }

    const metaData = await metaRes.json()

    return NextResponse.json({
      success: true,
      message: "WhatsApp connection is active",
      phoneNumberId: account.phoneNumberId,
      displayPhoneNumber: account.displayPhoneNumber,
      verifiedName: metaData.verified_name || null,
    })
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error))
    console.error("WhatsApp refresh error:", err.message)
    return NextResponse.json(
      { error: "Failed to refresh WhatsApp connection", code: "INTERNAL_ERROR" },
      { status: 500, headers }
    )
  }
}
