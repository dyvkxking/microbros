import { NextRequest, NextResponse } from "next/server"

/**
 * WhatsApp webhook verification endpoint.
 * Called by Meta's servers when you register/update the webhook URL in the Developer Console.
 * Query params: hub.mode, hub.verify_token, hub.challenge
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)

  const mode = searchParams.get("hub.mode")
  const token = searchParams.get("hub.verify_token")
  const challenge = searchParams.get("hub.challenge")

  if (!mode || !token || !challenge) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 })
  }

  if (mode !== "subscribe") {
    return NextResponse.json({ error: "Unknown mode" }, { status: 400 })
  }

  // Verify token matches the shared secret configured in Meta Developer Console + .env
  const expectedToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN
  if (token !== expectedToken) {
    return NextResponse.json({ error: "Invalid token" }, { status: 403 })
  }

  // Return challenge to confirm subscription
  return new NextResponse(challenge, { status: 200 })
}
