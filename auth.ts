import { createNeonAuth } from "@neondatabase/auth/next/server"
import { getSessionFromCookie, type SessionPayload } from "./lib/session"

// Neon Auth — used for API route handler (OAuth, password reset, etc.)
const neonAuth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL ?? "https://auth.neon.tech",
  cookies: {
    secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET!,
    sessionDataTtl: 30 * 24 * 60 * 60,
  },
})

export const auth = neonAuth
export const handler = neonAuth.handler

// Simple JWT session — used for login session management
export async function getSession(): Promise<SessionPayload | null> {
  return getSessionFromCookie()
}
