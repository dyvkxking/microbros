import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { VertexAI } from "@google-cloud/vertexai"

const vertexai = new VertexAI({ project: process.env.GCP_PROJECT_ID || "balas-ai", location: "asia-southeast1" })

export async function POST(req: NextRequest) {
  const { messageId } = await req.json()

  const message = await prisma.message.findUnique({ where: { id: messageId } })
  if (!message) return NextResponse.json({ error: "Message not found" }, { status: 404 })

  const model = vertexai.getGenerativeModel({ model: "gemini-2.0-flash" })

  const result = await model.generateContent({
    contents: [{
      role: "user",
      parts: [{ text: `Classify this WhatsApp message. Categories: ORDER, PRODUCT_INQUIRY, COMPLAINT, FOLLOW_UP, GENERAL\n\nMessage: "${message.content}"\n\nRespond with JSON: {"intent": "CATEGORY", "confidence": 0.0-1.0}` }]
    }],
    generationConfig: { responseMimeType: "application/json" }
  })

  const parsed = JSON.parse(result.response.candidates?.[0]?.content?.parts?.[0]?.text || "{}")

  await prisma.message.update({
    where: { id: messageId },
    data: { intent: parsed.intent, intentConfidence: parsed.confidence }
  })

  return NextResponse.json({ success: true, intent: parsed.intent })
}