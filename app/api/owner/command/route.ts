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

    // Normalize command - strip leading slash, lowercase
    const rawCmd = content.toLowerCase().trim()
    const command = rawCmd.startsWith("/") ? rawCmd : `/${rawCmd}`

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

    // Handle rekap (daily recap)
    if (command === "/rekap" || command === "/rekap hari ini" || command === "/laporan" || command === "/summary") {
      const today = new Date()
      today.setHours(0, 0, 0, 0)
      const tomorrow = new Date(today)
      tomorrow.setDate(tomorrow.getDate() + 1)

      const [orders, messages, newCustomers, openConversations] = await Promise.all([
        prisma.order.findMany({
          where: { businessId: account.businessId, createdAt: { gte: today, lt: tomorrow } }
        }),
        prisma.message.count({
          where: { conversation: { businessId: account.businessId }, createdAt: { gte: today, lt: tomorrow } }
        }),
        prisma.customer.count({
          where: { businessId: account.businessId, createdAt: { gte: today, lt: tomorrow } }
        }),
        prisma.conversation.count({
          where: { businessId: account.businessId, status: "open" }
        })
      ])

      const totalRevenue = orders
        .filter(o => o.type === "INCOME")
        .reduce((sum, o) => sum + (Number(o.amount) || 0), 0)

      const totalExpense = orders
        .filter(o => o.type === "EXPENSE")
        .reduce((sum, o) => sum + (Number(o.amount) || 0), 0)

      response = `📊 *Rekap Hari Ini - ${today.toLocaleDateString("id-ID")}*\n\n🏪 ${account.businessName || "Bisnis Anda"}\n\n📦 Pesanan: ${orders.length}\n💰 Penjualan: Rp${totalRevenue.toLocaleString("id-ID")}\n💸 Pengeluaran: Rp${totalExpense.toLocaleString("id-ID")}\n\n💬 Pesan: ${messages}\n👥 Pelanggan Baru: ${newCustomers}\n\n🔓 Terbuka: ${openConversations}`

    } else if (command === "/bantuan" || command === "/help") {
      response = `📋 *Daftar Perintah*\n\n/rekap - Rekap hari ini\n/laporan - Laporan hari ini\n/summary - Summary hari ini\n/bantuan - Daftar perintah\n/help - Help`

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