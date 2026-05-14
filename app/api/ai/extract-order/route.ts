// Balas.ai — Customer Response & Order Handling Platform
// WhatsApp-first AI-powered platform for Indonesian MSMEs

import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { VertexAI } from "@google-cloud/vertexai"

const vertexai = new VertexAI({
  project: process.env.GCP_PROJECT_ID || "balas-ai",
  location: "asia-southeast1"
})

const EXTRACTION_PROMPT = `Kamu adalah AI order extractor untuk Balas.ai - platform customer response WhatsApp UMKM Indonesia.

Ekstrak informasi pesanan dari pesan chat customer.

Daftar produk yang tersedia:
{productList}

Pesan chat: "{messageContent}"

Jika customer tidak menyebutkan produk yang jelas, tetap ekstrak sesuai yang disebutkan.

Respons JSON:
{
  "items": [{"name": "nama produk", "qty": jumlah, "price": harga_per_unit}],
  "total": total_harga,
  "notes": "catatan tambahan",
  "confidence": 0.0-1.0
}

Jika tidak ada order yang jelas, return:
{"items": [], "total": 0, "notes": "Tidak ada order yang jelas", "confidence": 0}`

async function getProductList(businessId: string): Promise<string> {
  const products = await prisma.product.findMany({
    where: { businessId },
    select: { name: true, price: true }
  })
  if (products.length === 0) return "Tidak ada produk di database"
  return products.map(p => `- ${p.name}: Rp${Number(p.price).toLocaleString()}`).join("\n")
}

export async function POST(req: NextRequest) {
  try {
    const { messageId } = await req.json()

    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: { conversation: true }
    })

    if (!message) {
      return NextResponse.json({ error: "Message not found" }, { status: 404 })
    }

    // Check if order already exists for this conversation
    const existingOrder = await prisma.order.findUnique({
      where: { conversationId: message.conversationId }
    })

    if (existingOrder) {
      return NextResponse.json({ alreadyExtracted: true, orderId: existingOrder.id })
    }

    // Get product list for context
    const productList = await getProductList(message.conversation.businessId)

    // Extract order using Gemini
    const model = vertexai.getGenerativeModel({
      model: "gemini-2.0-flash",
    })

    const fullPrompt = EXTRACTION_PROMPT
      .replace("{productList}", productList)
      .replace("{messageContent}", message.content)

    const result = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: fullPrompt }] }]
    })

    const responseText = result.response?.candidates?.[0]?.content?.parts?.[0]?.text

    if (!responseText) {
      return NextResponse.json({ error: "No response from Gemini" }, { status: 500 })
    }

    const extracted = JSON.parse(responseText)

    // Only create order if we have items
    if (extracted.items && extracted.items.length > 0) {
      const order = await prisma.order.create({
        data: {
          conversationId: message.conversationId,
          customerId: message.conversation.customerId,
          businessId: message.conversation.businessId,
          type: "INCOME",
          amount: extracted.total,
          category: "sales",
          description: extracted.notes || null,
          items: extracted.items,
          paymentStatus: "recorded"
        }
      })

      // Notify customer via AI reply that order was recorded
      // (trigger auto-reply if not already done)

      return NextResponse.json({
        success: true,
        orderId: order.id,
        items: extracted.items,
        total: extracted.total,
        confidence: extracted.confidence
      })
    }

    return NextResponse.json({
      noOrderDetected: true,
      confidence: extracted.confidence
    })

  } catch (error: any) {
    console.error("Order extraction error:", error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

// GET - trigger extraction for all ORDER-classified messages that haven't been extracted
export async function GET() {
  try {
    // Find messages with ORDER intent that haven't been processed
    const pendingMessages = await prisma.message.findMany({
      where: {
        intent: "ORDER",
        direction: "INBOUND"
      },
      include: { conversation: true },
      take: 10
    })

    // For each, check if order already exists
    const results = []
    for (const msg of pendingMessages) {
      const existing = await prisma.order.findUnique({
        where: { conversationId: msg.conversationId }
      })

      if (!existing) {
        // Trigger extraction
        await fetch(`${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/ai/extract-order`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messageId: msg.id })
        })
        results.push(msg.id)
      }
    }

    return NextResponse.json({ processed: results.length, messageIds: results })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}