import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { parsePhone, verifyWhatsAppSignature, decryptToken } from "@/lib/whatsapp"

/**
 * WhatsApp inbound webhook — receives messages from customers via Meta Graph API.
 *
 * Meta sends a POST with JSON:
 * {
 *   object: "whatsapp_business_account",
 *   entry: [{
 *     changes: [{
 *       value: {
 *         messaging_product: "whatsapp",
 *         metadata: { display_phone_number, phone_number_id },
 *         messages: [{ id, from, text: { body }, timestamp, type }],
 *         contacts: [{ profile: { name }, wa_id }]
 *       }
 *     }]
 *   }]
 * }
 *
 * Signature verification:
 *   X-Hub-Signature-256 = sha256=<HMAC-SHA256(appSecret, rawBody)>
 */
export async function POST(req: NextRequest) {
  const rawBody = await req.text()
  const signature = req.headers.get("x-hub-signature-256") || ""

  let payload: unknown
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 })
  }

  const body = payload as {
    object?: string
    entry?: Array<{
      id?: string
      changes?: Array<{
        value?: {
          messaging_product?: string
          metadata?: { display_phone_number?: string; phone_number_id?: string }
          messages?: Array<{
            id: string
            from: string
            text?: { body: string }
            timestamp: string
            type: string
          }>
          contacts?: Array<{ profile?: { name?: string }; wa_id?: string }>
        }
      }>
    }>
  }

  // Only handle WhatsApp Business Account webhooks
  if (body.object !== "whatsapp_business_account") {
    return NextResponse.json({ status: "ok" }, { status: 200 })
  }

  const entry = body.entry?.[0]
  const change = entry?.changes?.[0]
  const value = change?.value

  if (!value?.metadata?.phone_number_id || !value?.messages?.[0]) {
    return NextResponse.json({ status: "ok" }, { status: 200 })
  }

  const phoneNumberId = value.metadata.phone_number_id
  const metaMessage = value.messages[0]

  // Skip non-text messages (images, documents, etc.) for now
  if (metaMessage.type !== "text" || !metaMessage.text?.body) {
    return NextResponse.json({ status: "ok" }, { status: 200 })
  }

  const from = parsePhone(metaMessage.from)
  const to = parsePhone(value.metadata.display_phone_number || "")
  const messageId = metaMessage.id
  const messageText = metaMessage.text.body
  const customerName = value.contacts?.[0]?.profile?.name || null

  // Find the WhatsApp account by phoneNumberId
  const waAccount = await prisma.whatsAppAccount.findUnique({
    where: { phoneNumberId },
    select: {
      id: true,
      appSecret: true,
      webhookVerifyToken: true,
      isActive: true,
      businessId: true,
    },
  })

  if (!waAccount) {
    console.warn("[WhatsApp] No account found for phoneNumberId:", phoneNumberId)
    return NextResponse.json({ status: "ok" }, { status: 200 })
  }

  if (!waAccount.isActive) {
    console.warn("[WhatsApp] Account is inactive:", phoneNumberId)
    return NextResponse.json({ status: "ok" }, { status: 200 })
  }

  // Verify webhook signature
  let appSecret: string
  try {
    appSecret = decryptToken(waAccount.appSecret)
  } catch {
    console.error("[WhatsApp] Failed to decrypt app secret for account:", phoneNumberId)
    return NextResponse.json({ error: "Account misconfigured" }, { status: 500 })
  }

  const valid = verifyWhatsAppSignature(rawBody, signature, appSecret)
  if (!valid) {
    console.warn("[WhatsApp] Invalid webhook signature for account:", phoneNumberId)
    return NextResponse.json({ error: "Invalid signature" }, { status: 403 })
  }

  try {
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
          name: customerName,
        },
      })
    } else if (customerName && !customer.name) {
      // Update name if we got one from contacts
      customer = await prisma.customer.update({
        where: { id: customer.id },
        data: { name: customerName },
      })
    }

    // Find or create conversation — prioritize open conversations to avoid thread fragmentation
    let conversation = await prisma.conversation.findFirst({
      where: { customerId: customer.id, businessId, status: "open" },
      orderBy: { createdAt: "desc" },
    })

    if (!conversation) {
      // No open conversation — look for any recent conversation for this customer
      conversation = await prisma.conversation.findFirst({
        where: { customerId: customer.id, businessId },
        orderBy: { createdAt: "desc" },
      })
    }

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: {
          customerId: customer.id,
          businessId,
          whatsAppAccountId: waAccount.id,
          status: "open",
        },
      })
    } else if (conversation.status !== "open") {
      // Reopen a closed conversation for new messages
      conversation = await prisma.conversation.update({
        where: { id: conversation.id },
        data: { status: "open", whatsAppAccountId: waAccount.id },
      })
    }

    // Deduplicate: if this waMsgId already exists for this business, skip processing (Meta retries on 2xx timeout)
    const existingMessage = await prisma.message.findFirst({
      where: { waMsgId: messageId, conversation: { businessId } },
    })
    if (existingMessage) {
      // Already processed — acknowledge to Meta without reprocessing
      return NextResponse.json({ status: "ok" }, { status: 200 })
    }

    // Create inbound message record
    const inboundMessage = await prisma.message.create({
      data: {
        conversationId: conversation.id,
        content: messageText,
        direction: "INBOUND",
        status: "received",
        waMsgId: messageId,
        fromNumber: from,
        toNumber: to,
      },
    })

    // Update conversation lastMessageAt
    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: new Date() },
    })

    // Trigger AI classification pipeline asynchronously
    triggerAIClassification(inboundMessage.id).catch((err) =>
      console.error("[WhatsApp] AI classification trigger failed:", err)
    )

    // Always respond 200 quickly (within 20 seconds)
    return NextResponse.json({ status: "ok" }, { status: 200 })
  } catch (error) {
    console.error("[WhatsApp] Inbound message processing error:", error)
    // Return 200 to acknowledge receipt — the at-least-once guarantee is provided by Meta's retry mechanism for5xx,
    // but returning 500 causes Meta to retry indefinitely for non-transient errors (e.g. bugs). Returning 200
    // with a unique waMsgId dedup handles true duplicates; transient errors are retried by Meta but eventually drain.
    return NextResponse.json({ status: "ok" }, { status: 200 })
  }
}

async function triggerAIClassification(messageId: string): Promise<void> {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000"
    const response = await fetch(`${baseUrl}/api/ai/classify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messageId }),
    })
    if (!response.ok) {
      console.error("[WhatsApp] AI classify call failed:", response.status)
    }
  } catch (err) {
    console.error("[WhatsApp] AI classify trigger error:", err)
  }
}
