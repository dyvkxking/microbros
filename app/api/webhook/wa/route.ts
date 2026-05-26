import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import crypto from "crypto"

const APP_SECRET = process.env.WHATSAPP_APP_SECRET || ""

/** Verify HMAC-SHA256 signature from Meta webhook */
function verifyHMAC(body: string, signature: string): boolean {
  if (!signature || !APP_SECRET) return false
  const expected = crypto.createHmac("sha256", APP_SECRET).update(body).digest("hex")
  return `sha256=${expected}` === signature
}

function parsePhone(phone: string): string {
  // Ensure phone is in proper format (E.164-ish)
  if (phone.startsWith("0")) return "62" + phone.slice(1)
  if (phone.startsWith("8")) return "62" + phone
  return phone
}

/**
 * WhatsApp inbound webhook — receives messages from customers.
 * This is the core integration point where incoming WhatsApp messages enter the system.
 *
 * Frontend wire-up:
 * - GET  /api/webhook/wa/connect → webhook verification (for Meta Developer Console)
 * - POST /api/webhook/wa       → inbound message handler (this file)
 * - POST /api/webhook/wa/status → delivery receipt handler
 *
 * These three routes are registered in Meta Developer Console and should all point here.
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text()
  const signature = req.headers.get("x-hub-signature-256") || ""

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
  const msgValue = change?.value

  // Ignore status-only updates (no message)
  if (!msgValue?.messages?.[0]) {
    return NextResponse.json({ status: "ok" }, { status: 200 })
  }

  const message = msgValue.messages[0]
  const from = parsePhone(message.from)
  const waId = msgValue.metadata?.phone_number_id || ""
  const businessAccountId = msgValue.metadata?.wa_business_account_id || ""

  try {
    // Find WhatsApp account by phoneNumberId
    const waAccount = await prisma.whatsAppAccount.findFirst({
      where: { phoneNumberId: waId },
      select: { id: true, businessId: true },
    })

    if (!waAccount) {
      console.warn("[WhatsApp] No account found for phoneNumberId:", waId)
      return NextResponse.json({ status: "ok" }, { status: 200 })
    }

    const { businessId } = waAccount

    // Find or create customer
    let customer = await prisma.customer.findFirst({
      where: { phone: from, businessId },
    })

    if (!customer) {
      customer = await prisma.customer.create({
        data: {
          phone: from,
          businessId,
          waId: from,
          name: null, // Will be updated if name is discoverable
        },
      })
    }

    // Find or create conversation
    let conversation = await prisma.conversation.findFirst({
      where: { customerId: customer.id, businessId },
      orderBy: { createdAt: "desc" },
    })

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          customerId: customer.id,
          businessId,
          waAccountId: waAccount.id,
          status: "open",
        },
      })
    }

    // Create inbound message record
    const inboundMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        content: message.text?.body || "",
        direction: "INBOUND",
        status: "received",
        waMsgId: message.id,
      },
    })

    // Update conversation lastMessageAt
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: new Date() },
    })

    // Trigger AI classification pipeline asynchronously (fire-and-forget)
    triggerAIClassification(inboundMessage.id).catch((err) =>
      console.error("[WhatsApp] AI classification trigger failed:", err)
    )

    // Always respond 200 quickly to WhatsApp (within 20 seconds)
    return NextResponse.json({ status: "ok" }, { status: 200 })
  } catch (error) {
    console.error("[WhatsApp] Inbound message processing error:", error)
    // Still return 200 so WhatsApp doesn't retry
    return NextResponse.json({ status: "ok" }, { status: 200 })
  }
}

/** Fire-and-forget AI classification — runs after we already sent 200 to WhatsApp */
async function triggerAIClassification(messageId: string): Promise<void> {
  try {
    const response = await fetch(
      `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/ai/classify`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messageId }),
      }
    )
    if (!response.ok) {
      console.error("[WhatsApp] AI classify call failed:", response.status)
    }
  } catch (err) {
    console.error("[WhatsApp] AI classify trigger error:", err)
  }
}
