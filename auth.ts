import { createNeonAuth } from "@neondatabase/auth/next/server"

// Neon Auth — handles auth sessions (sign-up, sign-in, sign-out via HTTP API)
// Neon's user store is separate from your app's Prisma tables.
const neonAuth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL ?? "https://auth.neon.tech",
  cookies: {
    secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET!,
    sessionDataTtl: 30 * 24 * 60 * 60,
  },
})

export const auth = neonAuth
export const handler = neonAuth.handler

// Neon Auth session — used by all API routes
export { auth as getSession }