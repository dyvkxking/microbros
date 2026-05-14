import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { VertexAI } from "@google-cloud/vertexai"
import { sendWhatsAppMessage } from "@/lib/whatsapp"

const vertexai = new VertexAI({ project: process.env.GCP_PROJECT_ID || "balas-ai", location: "asia-southeast1" })

export async function POST(req: NextRequest) {
  const { messageId } = await req.json()

  const message = await prisma.message.findUnique({
    where: { id: messageId },
    include: { conversation: { include: { customer: true, waAccount: true } } }
  })

  if (!message) return NextResponse.json({ error: "Message not found" }, { status: 404 })

  const business = await prisma.business.findUnique({ where: { id: message.conversation.businessId } })
  const aiConfig = await prisma.aIAutoReplyConfig.findUnique({ where: { businessId: message.conversation.businessId } })

  if (!aiConfig?.isEnabled) {
    return NextResponse.json({ error: "AI auto-reply is disabled" }, { status: 400 })
  }

  const model = vertexai.getGenerativeModel({ model: "gemini-2.0-flash" })

  const prompt = `You are a ${aiConfig.tone} assistant for a WhatsApp business. ${aiConfig.sopContext ? `Follow these SOP guidelines: ${aiConfig.sopContext}` : ""}\n\nCustomer message: "${message.content}"\n\nGenerate a natural response reply in Indonesian. Keep it concise (max 200 chars).`

  const result = await model.generateContent({ contents: [{ role: "user", parts: [{ text: prompt }] }] })

  const reply = result.response.candidates?.[0]?.content?.parts?.[0]?.text || ""

  // Send reply via WhatsApp
  await sendWhatsAppMessage(message.conversation.customer.phone, reply, message.conversation.waAccount.accessToken)

  // Save outbound message
  await prisma.message.create({
    data: {
      conversationId: message.conversationId,
      direction: "OUTBOUND",
      content: reply,
      status: "sent",
      aiReplyUsed: true
    }
  })

  return NextResponse.json({ success: true, reply })
}