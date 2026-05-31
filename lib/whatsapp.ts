import crypto from "crypto"
import { prisma } from "@/lib/prisma"

const ALGORITHM = "aes-256-gcm"

function getEncryptionKey(): Buffer {
  const hexKey =
    process.env.TWILIO_AUTH_TOKEN_ENCRYPTION_KEY ||
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    ""
  if (hexKey.length < 32) {
    throw new Error("TWILIO_AUTH_TOKEN_ENCRYPTION_KEY must be at least 32 hex characters")
  }
  return Buffer.from(hexKey.slice(0, 32), "hex")
}

export function encryptToken(plainToken: string): string {
  const key = getEncryptionKey()
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv)
  const encrypted = Buffer.concat([cipher.update(plainToken, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return Buffer.concat([iv, tag, encrypted]).toString("base64")
}

export function decryptToken(encryptedBlob: string): string {
  const key = getEncryptionKey()
  const data = Buffer.from(encryptedBlob, "base64")
  const iv = data.subarray(0, 16)
  const tag = data.subarray(16, 32)
  const encrypted = data.subarray(32)
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv)
  decipher.setAuthTag(tag)
  return decipher.update(encrypted) + decipher.final("utf8")
}

export interface WhatsAppAccountData {
  id: string
  phoneNumberId: string
  wabaId: string
  accessToken: string
  appId: string
  appSecret: string
  displayPhoneNumber: string
  businessName: string | null
  webhookVerifyToken: string
  isActive: boolean
  businessId: string
}

export interface DecryptedWhatsAppAccount {
  id: string
  phoneNumberId: string
  wabaId: string
  accessToken: string
  appId: string
  appSecret: string
  displayPhoneNumber: string
  businessName: string | null
  businessId: string
}

/**
 * Get a WhatsApp account with its access token decrypted.
 */
export async function getDecryptedWhatsAppAccount(
  where: { id?: string; phoneNumberId?: string; businessId?: string }
): Promise<DecryptedWhatsAppAccount | null> {
  const account = await prisma.whatsAppAccount.findFirst({
    where,
    select: {
      id: true,
      phoneNumberId: true,
      wabaId: true,
      accessToken: true,
      appId: true,
      appSecret: true,
      displayPhoneNumber: true,
      businessName: true,
      webhookVerifyToken: true,
      isActive: true,
      businessId: true,
    },
  })
  if (!account) return null

  try {
    const decryptedToken = decryptToken(account.accessToken)
    const decryptedSecret = decryptToken(account.appSecret)
    return {
      id: account.id,
      phoneNumberId: account.phoneNumberId,
      wabaId: account.wabaId,
      accessToken: decryptedToken,
      appId: account.appId,
      appSecret: decryptedSecret,
      displayPhoneNumber: account.displayPhoneNumber,
      businessName: account.businessName,
      businessId: account.businessId,
    }
  } catch {
    // Legacy unencrypted — return as-is
    return {
      id: account.id,
      phoneNumberId: account.phoneNumberId,
      wabaId: account.wabaId,
      accessToken: account.accessToken,
      appId: account.appId,
      appSecret: account.appSecret,
      displayPhoneNumber: account.displayPhoneNumber,
      businessName: account.businessName,
      businessId: account.businessId,
    }
  }
}

export interface SendResult {
  waMsgId: string | null
  success: boolean
  error?: string
}

/**
 * Send a WhatsApp text message via Meta Graph API.
 * POST https://graph.facebook.com/v18.0/{phone-number-id}/messages
 */
export async function sendWhatsAppMessage(
  phone: string,
  content: string,
  account: DecryptedWhatsAppAccount
): Promise<SendResult> {
  const endpoint = `https://graph.facebook.com/v18.0/${account.phoneNumberId}/messages`

  const to = parsePhone(phone)
  const from = parsePhone(account.displayPhoneNumber)

  const payload = {
    messaging_product: "whatsapp",
    to,
    type: "text",
    text: { body: content },
  }

  let attempt = 0
  const maxAttempts = 3
  let delay = 1000

  while (attempt < maxAttempts) {
    attempt++
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${account.accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (res.status === 429 || res.status === 503) {
        await sleep(delay)
        delay *= 2
        continue
      }

      if (!res.ok) {
        console.error(`[WhatsApp] Send attempt ${attempt} failed:`, data)
        if (attempt >= maxAttempts) {
          return { waMsgId: null, success: false, error: data?.error?.message || "Send failed" }
        }
        await sleep(delay)
        delay *= 2
        continue
      }

      const msgId: string | null = data.messages?.[0]?.id || null

      if (msgId) {
        await logOutboundMessage(to, content, msgId, from, to)
      }

      return { waMsgId: msgId, success: true }
    } catch (err) {
      console.error(`[WhatsApp] Send attempt ${attempt} exception:`, err)
      if (attempt >= maxAttempts) {
        return { waMsgId: null, success: false, error: String(err) }
      }
      await sleep(delay)
      delay *= 2
    }
  }

  return { waMsgId: null, success: false, error: "Max retries exceeded" }
}

/**
 * Send a WhatsApp message using raw credentials.
 * Convenience overload for when we don't have a full account object.
 */
export async function sendWhatsAppMessageRaw(
  phone: string,
  content: string,
  phoneNumberId: string,
  accessToken: string
): Promise<SendResult> {
  return sendWhatsAppMessage(phone, content, {
    id: "",
    phoneNumberId,
    wabaId: "",
    accessToken,
    appId: "",
    appSecret: "",
    displayPhoneNumber: "",
    businessName: null,
    businessId: "",
  })
}

/**
 * Verify HMAC-SHA256 signature from WhatsApp Business webhook.
 * X-Hub-Signature-256 = sha256=<hex-digest>
 * We compute HMAC-SHA256(appSecret, rawBody) and compare.
 */
export function verifyWhatsAppSignature(
  rawBody: string,
  signature: string,
  appSecret: string
): boolean {
  if (!signature || !appSecret) return false

  const expected = "sha256=" + crypto
    .createHmac("sha256", appSecret)
    .update(rawBody, "utf8")
    .digest("hex")

  return timingSafeEqual(expected, signature)
}

/**
 * Verify WhatsApp webhook verification challenge (GET request).
 * WABA sends hub.mode, hub.verify_token, hub.challenge query params.
 */
export function verifyWhatsAppChallenge(
  mode: string,
  token: string,
  challenge: string,
  verifyToken: string
): boolean {
  return mode === "subscribe" && token === verifyToken
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false
  let mismatch = 0
  for (let i = 0; i < a.length; i++) {
    mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i)
  }
  return mismatch === 0
}

/**
 * Normalize phone number to E.164 Indonesian format (with + prefix).
 * Input: "+6281234567890", "081234567890", "6281234567890", "+62 812 3456 7890"
 * Output: "+6281234567890" (with + prefix, as required by Meta Graph API)
 */
export function parsePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "")
  let e164: string
  if (digits.startsWith("0")) {
    e164 = "62" + digits.slice(1)
  } else if (digits.startsWith("62")) {
    e164 = digits
  } else if (digits.startsWith("8")) {
    e164 = "62" + digits
  } else {
    e164 = digits
  }
  return "+" + e164
}

/**
 * Returns digits only (no +) — use for database storage where + causes issues.
 */
export function parsePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "")
  if (digits.startsWith("0")) return "62" + digits.slice(1)
  if (digits.startsWith("62")) return digits
  if (digits.startsWith("8")) return "62" + digits
  return digits
}

async function logOutboundMessage(
  phone: string,
  content: string,
  waMsgId: string,
  fromNumber: string,
  toNumber: string
): Promise<void> {
  try {
    // Use digits-only phone for DB lookup (phone stored without +)
    const phoneDigits = parsePhoneDigits(phone)
    const customer = await prisma.customer.findFirst({
      where: { phone: phoneDigits },
      select: { id: true, businessId: true },
    })

    if (!customer) return

    const conversation = await prisma.conversation.findFirst({
      where: { customerId: customer.id, businessId: customer.businessId, status: "open" },
      select: { id: true },
    })

    if (!conversation) return

    await prisma.message.create({
      data: {
        conversationId: conversation.id,
        content,
        direction: "OUTBOUND",
        status: "sent",
        waMsgId,
        fromNumber: parsePhoneDigits(fromNumber),
        toNumber: parsePhoneDigits(toNumber),
      },
    })

    await prisma.conversation.update({
      where: { id: conversation.id },
      data: { lastMessageAt: new Date() },
    })
  } catch (err) {
    console.error("[WhatsApp] Failed to log outbound message:", err)
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
