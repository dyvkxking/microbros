import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { VertexAI } from "@google-cloud/vertexai"

const vertexai = new VertexAI({ project: process.env.GCP_PROJECT_ID || "balas-ai", location: "asia-southeast1" })

export async function POST(req: NextRequest) {
  const { messageId } = await req.json()

  const message = await prisma.message.findUnique({
    where: { id: messageId },
    include: { conversation: { include: { customer: true } } }
  })

  if (!message) return NextResponse.json({ error: "Message not found" }, { status: 404 })

  const model = vertexai.getGenerativeModel({ model: "gemini-2.0-flash" })

  const result = await model.generateContent({
    contents: [{
      role: "user",
      parts: [{ text: `Extract order information from this WhatsApp message. If this is not an order, respond with null.\n\nMessage: "${message.content}"\n\nRespond with JSON: {"type": "INCOME|EXPENSE", "amount": number, "category": "sales|expense", "description": "string", "items": [{"productId": "string", "name": "string", "qty": number, "price": number}]}` }]
    }],
    generationConfig: { responseMimeType: "application/json" }
  })

  const parsed = JSON.parse(result.response.candidates?.[0]?.content?.parts?.[0]?.text || "null")

  if (!parsed || !parsed.amount) {
    return NextResponse.json({ success: true, extracted: false })
  }

  // Create order from extracted data
  const order = await prisma.order.create({
    data: {
      conversationId: message.conversationId,
      customerId: message.conversation.customerId,
      businessId: message.conversation.businessId,
      type: parsed.type || "INCOME",
      amount: parsed.amount,
      category: parsed.category || "sales",
      description: parsed.description || "",
      items: parsed.items || [],
      paymentStatus: "recorded"
    }
  })

  // Link order to conversation
  await prisma.conversation.update({
    where: { id: message.conversationId },
    data: { order: { connect: { id: order.id } } }
  })

  return NextResponse.json({ success: true, extracted: true, order })
}