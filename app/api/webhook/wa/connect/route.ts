import { NextRequest, NextResponse } from "next/server"
import { verifyWhatsAppChallenge } from "@/lib/whatsapp"

/**
 * WhatsApp webhook verification endpoint.
 * Called by Meta when you register the webhook URL in the Meta Developer Console.
 *
 * WABA sends a GET with query params:
 *   hub.mode     — should be "subscribe"
 *   hub.verify_token  — must match our stored verify token
 *   hub.challenge     — must be echoed back
 */
export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams
  const mode = searchParams.get("hub.mode") || ""
  const token = searchParams.get("hub.verify_token") || ""
  const challenge = searchParams.get("hub.challenge") || ""

  if (!mode || !token || !challenge) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 })
  }

  // Find the verify token for this account — use a shared system token for webhook verification
  // The shared TWILIO_WEBHOOK_VERIFY_TOKEN is repurposed as the WhatsApp webhook verify token
  const SYSTEM_VERIFY_TOKEN = process.env.TWILIO_WEBHOOK_VERIFY_TOKEN || ""

  if (!SYSTEM_VERIFY_TOKEN) {
    console.error("[WhatsApp] No webhook verify token configured")
    return NextResponse.json({ error: "Server misconfigured" }, { status: 500 })
  }

  const valid = verifyWhatsAppChallenge(mode, token, challenge, SYSTEM_VERIFY_TOKEN)
  if (!valid) {
    return NextResponse.json({ error: "Invalid verify token" }, { status: 403 })
  }

  // Echo back the challenge as plain text (not JSON)
  return new NextResponse(challenge, { status: 200 })
}
