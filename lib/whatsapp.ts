import { createCircuitBreaker } from "./circuit-breaker"

const waCircuitBreaker = createCircuitBreaker("whatsapp-api", {
  failureThreshold: 5,
  resetTimeoutMs: 30000,
})

const WA_API_VERSION = "v21.0"
const WA_BASE_URL = "https://graph.facebook.com"

export async function sendWhatsAppMessage(to: string, body: string, accessToken: string) {
  return waCircuitBreaker.execute(async () => {
    const response = await fetch(`${WA_BASE_URL}/${WA_API_VERSION}/${to}/messages`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", to, text: { body } }),
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Unknown error")
      throw new Error(`WhatsApp API error ${response.status}: ${errorText}`)
    }

    let data: Record<string, unknown>
    try {
      data = await response.json()
    } catch (parseError) {
      throw new Error("Failed to parse WhatsApp API response")
    }

    if (!data || typeof data !== "object") {
      throw new Error("Invalid WhatsApp API response structure")
    }

    return data
  })
}