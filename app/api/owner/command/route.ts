import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { VertexAI } from "@google-cloud/vertexai"
import { sendWhatsAppMessage } from "@/lib/whatsapp"
import { auth } from "@/auth"

const vertexai = new VertexAI({ project: process.env.GCP_PROJECT_ID || "balas-ai", location: "asia-southeast1" })

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { from, content, waAccountId } = await req.json()

    if (!from || !content) {
      return NextResponse.json({ error: "from and content are required" }, { status: 400 })
    }

    // Normalize command
    const command = content.toLowerCase().trim()

    if (!command.startsWith("/")) {
      return NextResponse.json({ error: "Not a command" }, { status: 400 })
    }

    const account = waAccountId
      ? await prisma.whatsAppAccount.findUnique({ where: { id: waAccountId } })
      : await prisma.whatsAppAccount.findFirst()

    if (!account) {
      return NextResponse.json({ error: "WhatsApp account not found" }, { status: 404 })
    }

    let response = ""

    if (command === "/rekap" || command === "/rekap hari ini") {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      const [orders, messages, newCustomers] = await Promise.all([
        prisma.order.findMany({
          where: { businessId: account.businessId, createdAt: { gte: today, lt: tomorrow } }
        }),
        prisma.message.count({
          where: { conversation: { businessId: account.businessId }, createdAt: { gte: today, lt: tomorrow } }
        }),
        prisma.customer.count({
          where: { businessId: account.businessId, createdAt: { gte: today, lt: tomorrow } }
        })
      ])

      const totalRevenue = orders
        .filter(o => o.type === "INCOME")
        .reduce((sum, o) => sum + (Number(o.amount) || 0), 0)

      response = `📊 *Rekap Hari Ini*\n\n📦 Total Pesanan: ${orders.length}\n💰 Total Penjualan: Rp${totalRevenue.toLocaleString("id-ID")}\n💬 Pesan Masuk: ${messages}\n👥 Pelanggan Baru: ${newCustomers}`

    } else if (command === "/bantuan" || command === "/help") {
      response = `📋 *Daftar Perintah*\n\n/rekap - Rekap hari ini\n/bantuan - Daftar perintah`

    } else {
      response = `Perintah tidak dikenal. Ketik /bantuan untuk melihat daftar perintah.`
    }

    // Send response back to owner via WhatsApp
    await sendWhatsAppMessage(from, response, account.accessToken)

    return NextResponse.json({ success: true, response })
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error))
    console.error("Owner command error:", err.message)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}