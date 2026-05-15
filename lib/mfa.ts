import * as OTPAuth from "otpauth"
import crypto from "crypto"

const ALGORITHM = "aes-256-gcm"

function getEncryptionKey(): Buffer {
  const key = process.env.MFA_SECRET_ENCRYPTION_KEY
  if (!key) throw new Error("MFA_SECRET_ENCRYPTION_KEY is not set")
  // Pad or truncate to 32 bytes for AES-256
  return Buffer.from(key.slice(0, 32).padEnd(32, "\0"))
}

export function encryptMFASecret(secret: string): string {
  const key = getEncryptionKey()
  const iv = crypto.randomBytes(16)
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv)
  const encrypted = Buffer.concat([cipher.update(secret, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`
}

export function decryptMFASecret(encrypted: string): string {
  const key = getEncryptionKey()
  const [ivHex, tagHex, dataHex] = encrypted.split(":")
  if (!ivHex || !tagHex || !dataHex) throw new Error("Invalid encrypted secret format")
  const iv = Buffer.from(ivHex, "hex")
  const tag = Buffer.from(tagHex, "hex")
  const data = Buffer.from(dataHex, "hex")
  const decipher = crypto.createDecipheriv(ALGORITHM, key, iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8")
}

export function generateTOTPSecret(): string {
  const secret = new OTPAuth.Secret()
  const totp = new OTPAuth.TOTP({
    issuer: "Balas.ai",
    label: "Balas.ai Account",
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret,
  })
  return totp.secret.toString()
}

export function verifyTOTP(secret: string, token: string): boolean {
  const totp = new OTPAuth.TOTP({
    issuer: "Balas.ai",
    label: "Balas.ai Account",
    algorithm: "SHA1",
    digits: 6,
    period: 30,
    secret: OTPAuth.Secret.fromBase32(secret),
  })
  const delta = totp.validate({ token, window: 1 })
  return delta !== null
}

export function generateRecoveryCodes(count = 8): string[] {
  const codes: string[] = []
  for (let i = 0; i < count; i++) {
    codes.push(crypto.randomBytes(4).toString("hex").toUpperCase())
  }
  return codes
}

export function hashRecoveryCode(code: string): string {
  return crypto.createHash("sha256").update(code).digest("hex")
}