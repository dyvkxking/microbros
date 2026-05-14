const WA_API_VERSION = "v21.0"
const WA_BASE_URL = "https://graph.facebook.com"

export async function sendWhatsAppMessage(to: string, body: string, accessToken: string) {
  const response = await fetch(`${WA_BASE_URL}/${WA_API_VERSION}/${to}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ messaging_product: "whatsapp", to, text: { body } })
  })
  return response.json()
}