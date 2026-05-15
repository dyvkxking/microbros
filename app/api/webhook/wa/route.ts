import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { createHmac } from "crypto"

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams
  const mode = searchParams.get("hub.mode")
  const token = searchParams.get("hub.verify_token")
  const challenge = searchParams.get("hub.challenge")

  if (mode === "subscribe" && token === process.env.WHATSAPP_WEBHOOK_SECRET) {
    return new NextResponse(challenge, { status: 200 })
  }
  return new NextResponse("Forbidden", { status: 403 })
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text()

    // HMAC signature verification
    const signature = req.headers.get("X-Hub-Signature-256")
    if (!signature) {
      return new NextResponse("Unauthorized", { status: 401 })
    }
    const expectedSig = createHmac('sha256', process.env.WHATSAPP_APP_SECRET || '')
      .update(rawBody)
      .digest('hex')
    if (signature !== `sha256=${expectedSig}`) {
      return new NextResponse("Unauthorized", { status: 401 })
    }

    const body = JSON.parse(rawBody)
    const entry = body.entry?.[0]
    const changes = entry?.changes?.[0]
    const message = changes?.value?.messages?.[0]

    if (!message) return new NextResponse("OK", { status: 200 })

    const from = message.from
    const waMsgId = message.id
    const content = message.text?.body || ""
    const timestamp = message.timestamp

    // Find WhatsApp account by phone number ID
    const waAccount = await prisma.whatsAppAccount.findFirst({
      where: { phoneNumberId: message.recipient_id || process.env.WHATSAPP_PHONE_ID! }
    })
    if (!waAccount) return new NextResponse("OK", { status: 200 })

    // Find or create customer
    let customer = await prisma.customer.findFirst({
      where: { businessId: waAccount.businessId, phone: from }
    })
    if (!customer) {
      customer = await prisma.customer.create({
        data: { name: from, phone: from, waId: from, businessId: waAccount.businessId }
      })
    }

    // Find or create conversation
    let conversation = await prisma.conversation.findFirst({
      where: { waAccountId: waAccount.id, customerId: customer.id }
    })
    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: { waAccountId: waAccount.id, customerId: customer.id, businessId: waAccount.businessId }
      })
    }

    // Save message
    await prisma.$transaction(async (tx) => {
      await tx.message.create({
        data: {
          conversationId: conversation.id,
          direction: "INBOUND",
          content,
          waMsgId,
          fromNumber: from,
          status: "pending"
        }
      })

      // Update conversation lastMessageAt
      await tx.conversation.update({
        where: { id: conversation.id },
        data: { lastMessageAt: new Date() }
      })

      // Update customer lastMessageAt
      await tx.customer.update({
        where: { id: customer.id },
        data: { lastMessageAt: new Date() }
      })
    })

    return new NextResponse("OK", { status: 200 })
  } catch (error) {
    console.error("Webhook error:", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}