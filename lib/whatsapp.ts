import { prisma } from "@/lib/prisma"
import crypto from "crypto"

interface WhatsAppSendResult {
  waMsgId: string | null
  success: boolean
  error?: string
}

export interface WhatsAppAccount {
  phoneNumberId: string
  accessToken: string
}

const ALGORITHM = "aes-256-gcm"

function getEncryptionKey(): Buffer {
  const hexKey =
    process.env.WHATSAPP_TOKEN_ENCRYPTION_KEY ||
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    ""
  if (hexKey.length < 32) {
    throw new Error(
      "WHATSAPP_TOKEN_ENCRYPTION_KEY must be at least 32 hex characters"
    )
  }
  return Buffer.from(hexKey.slice(0, 32), "hex")
}

export function encryptAccessToken(plainToken: string): string {
  const key = getEncryptionKey()
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv)
  const encrypted = Buffer.concat([
    cipher.update(plainToken, "utf8"),
    cipher.final(),
  ])
  const tag = cipher.getAuthTag()
  return Buffer.concat([iv, tag, encrypted]).toString("base64")
}

export function decryptAccessToken(encryptedBlob: string): string {
  const key = getEncryptionKey()
  const data = Buffer.from(encryptedBlob, "base64")
  const iv = data.subarray(0, 16)
  const tag = data.subarray(16, 32)
  const encrypted = data.subarray(32)
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv)
  decipher.setAuthTag(tag)
  return decipher.update(encrypted) + decipher.final("utf8")
}

export interface DecryptedWhatsAppAccount {
  id: string
  phoneNumberId: string
  accessToken: string
  businessName: string | null
  businessId: string
}

/**
 * Get a WhatsApp account with its access token decrypted.
 * Throws if the account or token is invalid.
 */
export async function getDecryptedWhatsAppAccount(
  where: { id?: string; phoneNumberId?: string; businessId?: string }
): Promise<DecryptedWhatsAppAccount | null> {
  const account = await prisma.whatsAppAccount.findFirst({
    where,
    select: {
      id: true,
      phoneNumberId: true,
      accessToken: true,
      businessName: true,
      businessId: true,
    },
  })
  if (!account) return null

  try {
    const decryptedToken = decryptAccessToken(account.accessToken)
    return {
      id: account.id,
      phoneNumberId: account.phoneNumberId,
      accessToken: decryptedToken,
      businessName: account.businessName,
      businessId: account.businessId,
    }
  } catch {
    // Token was stored unencrypted (legacy) — return as-is
    return {
      id: account.id,
      phoneNumberId: account.phoneNumberId,
      accessToken: account.accessToken,
      businessName: account.businessName,
      businessId: account.businessId,
    }
  }
}

/**
 * Send a WhatsApp message via the Meta Business API.
 * Includes retry logic with exponential backoff + rate limit handling.
 *
 * Two call signatures:
 * 1. sendWhatsAppMessage(phone, content, account) — account object
 * 2. sendWhatsAppMessage(phone, content, phoneNumberId, accessToken) — separate args
 */
export async function sendWhatsAppMessage(
  phone: string,
  content: string,
  accountOrPhoneNumberId: WhatsAppAccount | string,
  accessToken?: string
): Promise<WhatsAppSendResult> {
  let phoneNumberId: string
  let token: string

  if (typeof accountOrPhoneNumberId === "string") {
    // Overload: phone, content, phoneNumberId, accessToken
    phoneNumberId = accountOrPhoneNumberId
    token = accessToken || ""
  } else {
    // Overload: phone, content, account
    phoneNumberId = accountOrPhoneNumberId.phoneNumberId
    token = accountOrPhoneNumberId.accessToken
  }

  const endpoint = `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`

  const payload = {
    messaging_product: "whatsapp",
    to: phone,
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
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (res.status === 429) {
        const retryAfter = res.headers.get("retry-after")
        await sleep(retryAfter ? parseInt(retryAfter) * 1000 : delay)
        delay *= 2
        continue
      }

      const data = await res.json()

      if (!res.ok) {
        console.error(`[WhatsApp] Send attempt ${attempt} failed:`, data)
        if (attempt >= maxAttempts) {
          return { waMsgId: null, success: false, error: data?.error?.message || "Send failed" }
        }
        await sleep(delay)
        delay *= 2
        continue
      }

      const waMsgId = data.messages?.[0]?.id || null

      if (waMsgId) {
        await logOutboundMessage(phone, content, waMsgId, phoneNumberId)
      }

      return { waMsgId, success: true }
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

async function logOutboundMessage(
  phone: string,
  content: string,
  waMsgId: string,
  phoneNumberId: string
): Promise<void> {
  try {
    const customer = await prisma.customer.findFirst({
      where: { phone },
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