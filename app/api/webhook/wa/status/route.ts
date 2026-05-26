import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import crypto from "crypto"

const APP_SECRET = process.env.WHATSAPP_APP_SECRET || ""

/**
 * Verify HMAC-SHA256 signature from Meta webhook.
 * Meta signs the raw request body with the app secret using HMAC-SHA256.
 */
function verifyHMAC(body: string, signature: string): boolean {
  if (!signature || !APP_SECRET) return false
  const expected = crypto.createHmac("sha256", APP_SECRET).update(body).digest("hex")
  return `sha256=${expected}` === signature
}

function mapWhatsAppStatus(waStatus: string): string {
  switch (waStatus) {
    case "sent": return "sent"
    case "delivered": return "delivered"
    case "read": return "read"
    case "failed": return "failed"
    default: return "sent"
  }
}

/**
 * WhatsApp status webhook — receives delivery receipts.
 * Called by Meta when message status changes (sent, delivered, read, failed).
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text()
  const signature = req.headers.get("x-hub-signature-256") || ""

  // HMAC verification (skip in dev if no secret configured)
  if (APP_SECRET && !verifyHMAC(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 403 })
  }

  let payload: any
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const entry = payload.entry?.[0]
  const change = entry?.changes?.[0]
  const waStatus = change?.value?.status

  if (!waStatus) {
    // Acknowledging - not a status update
    return NextResponse.json({ status: "ok" }, { status: 200 })
  }

  const msgId = change?.value?.statuses?.[0]?.id
  const recipient = change?.value?.statuses?.[0]?.recipient_id

  if (!msgId) {
    return NextResponse.json({ status: "ok" }, { status: 200 })
  }

  try {
    await prisma.message.updateMany({
      where: { waMsgId: msgId },
      data: { status: mapWhatsAppStatus(waStatus) },
    })
  } catch (error) {
    console.error("Failed to update message status:", error)
  }

  return NextResponse.json({ status: "ok" }, { status: 200 })
}
