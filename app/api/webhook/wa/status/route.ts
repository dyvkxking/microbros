import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * WhatsApp status webhook — receives delivery receipts from Meta Graph API.
 *
 * Meta sends statuses as JSON:
 * {
 *   object: "whatsapp_business_account",
 *   entry: [{
 *     changes: [{
 *       value: {
 *         statuses: [{
 *           id: string,           // Meta message ID
 *           status: string,        // "sent" | "delivered" | "read" | "failed"
 *           timestamp: string,
 *           recipient_id: string
 *         }]
 *       }
 *     }]
 *   }]
 * }
 */
export async function POST(req: NextRequest) {
  let payload: unknown
  try {
    payload = JSON.parse(await req.text())
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const body = payload as {
    object?: string
    entry?: Array<{
      changes?: Array<{
        value?: {
          statuses?: Array<{
            id: string
            status: string
            timestamp?: string
            recipient_id?: string
          }>
        }
      }>
    }>
  }

  if (body.object !== "whatsapp_business_account") {
    return NextResponse.json({ status: "ok" }, { status: 200 })
  }

  const statuses = body.entry?.[0]?.changes?.[0]?.value?.statuses || []

  if (statuses.length === 0) {
    return NextResponse.json({ status: "ok" }, { status: 200 })
  }

  try {
    // Update all matching messages by Meta message ID
    for (const statusUpdate of statuses) {
      const mappedStatus = mapWhatsAppStatus(statusUpdate.status)
      await prisma.message.updateMany({
        where: { waMsgId: statusUpdate.id },
        data: { status: mappedStatus },
      })
    }
  } catch (error) {
    console.error("[WhatsApp] Failed to update message statuses:", error)
  }

  return NextResponse.json({ status: "ok" }, { status: 200 })
}

function mapWhatsAppStatus(status: string): string {
  switch (status) {
    case "sent":
      return "sent"
    case "delivered":
      return "delivered"
    case "read":
      return "read"
    case "failed":
    case "undelivered":
      return "failed"
    default:
      return "sent"
  }
}
