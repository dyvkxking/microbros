import { NextRequest, NextResponse } from "next/server"
import { z } from "zod"
import { getSession } from "@/auth"
import { prisma } from "@/lib/prisma"
import { rateLimitAsync, getRateLimitKey } from "@/lib/rate-limit"
import { API_VERSION } from "@/lib/api-version"
import { can } from "@/lib/rbac"
import { sendWhatsAppMessage, getDecryptedWhatsAppAccount } from "@/lib/whatsapp"

const SendBulkMessageSchema = z.object({
  customerIds: z.array(z.string().min(1)).min(1).max(100),
  message: z.string().min(1).max(1600),
})

export async function GET(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "bulk-message-get")
  const { success, remaining, reset } = await rateLimitAsync(rateLimitKey, 30, 60000)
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

    const userRole = session.role
    if (!can(userRole, "conversations:write")) {
      return NextResponse.json({ error: "Forbidden", code: "FORBIDDEN" }, { status: 403 })
    }

    const businessId = session.businessId

    const customers = await prisma.customer.findMany({
      where: { businessId, deletedAt: null },
      select: { id: true, name: true, phone: true },
      take: 100,
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({ customers }, { headers })
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error))
    console.error("Bulk message GET error:", err.message)
    return NextResponse.json({ error: "Failed to fetch customers", code: "INTERNAL_ERROR" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const rateLimitKey = getRateLimitKey(req, "bulk-message-post")
  const { success, remaining, reset } = await rateLimitAsync(rateLimitKey, 10, 60000)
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

    const userRole = session.role
    if (!can(userRole, "conversations:write")) {
      return NextResponse.json({ error: "Forbidden", code: "FORBIDDEN" }, { status: 403 })
    }

    const businessId = session.businessId

    const parsed = SendBulkMessageSchema.safeParse(await req.json())
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request", code: "VALIDATION_ERROR", details: parsed.error.flatten() },
        { status: 400, headers }
      )
    }

    const { customerIds, message } = parsed.data

    // Get WhatsApp account for this business
    const waAccount = await getDecryptedWhatsAppAccount({ businessId })
    if (!waAccount) {
      return NextResponse.json(
        { error: "WhatsApp account not configured", code: "NOT_FOUND" },
        { status: 404, headers }
      )
    }

    // Fetch customers to send to
    const customers = await prisma.customer.findMany({
      where: { id: { in: customerIds }, businessId, deletedAt: null },
      select: { id: true, phone: true, name: true },
    })

    if (customers.length === 0) {
      return NextResponse.json(
        { error: "No valid customers found", code: "NOT_FOUND" },
        { status: 400, headers }
      )
    }

    // Send messages to each customer
    const results: Array<{ customerId: string; phone: string; success: boolean; error?: string }> = []
    for (const customer of customers) {
      try {
        const sent = await sendWhatsAppMessage(customer.phone, message, waAccount)
        if (sent.success) {
          results.push({ customerId: customer.id, phone: customer.phone, success: true })
        } else {
          results.push({ customerId: customer.id, phone: customer.phone, success: false, error: sent.error || "Send failed" })
        }
      } catch (err) {
        results.push({
          customerId: customer.id,
          phone: customer.phone,
          success: false,
          error: err instanceof Error ? err.message : "Unknown error",
        })
      }
    }

    const sentCount = results.filter((r) => r.success).length
    return NextResponse.json(
      { success: true, sent: sentCount, failed: results.length - sentCount, results },
      { headers }
    )
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error))
    console.error("Bulk message POST error:", err.message)
    return NextResponse.json({ error: "Failed to send bulk messages", code: "INTERNAL_ERROR" }, { status: 500 })
  }
}
