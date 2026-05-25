import { createNeonAuth } from "@neondatabase/auth/next/server"

const neonAuth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: {
    secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET!,
    sessionDataTtl: 30 * 24 * 60 * 60, // 30 days
  },
})

export const auth = neonAuth
export const { handler, signIn, signOut, getSession } = neonAuth