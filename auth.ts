import { createNeonAuth } from "@neondatabase/auth/next/server"

// Type assertion because the @neondatabase/auth types are incomplete
// The actual return has handler, middleware, getSession, signIn, signOut etc.
const neonAuth = createNeonAuth({
  baseUrl: process.env.NEON_AUTH_BASE_URL!,
  cookies: {
    secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET!,
    sessionDataTtl: 30 * 24 * 60 * 60,
  },
}) as ReturnType<typeof createNeonAuth> & {
  handler: () => { GET: Function; POST: Function; PUT: Function; DELETE: Function; PATCH: Function }
  middleware: Function
  getSession: () => Promise<unknown>
  signIn: { email: (credentials: { email: string; password: string }) => Promise<unknown> }
  signOut: () => Promise<unknown>
}

export const auth = neonAuth
export const handler = neonAuth.handler
export const getSession = neonAuth.getSession
export const signIn = neonAuth.signIn
export const signOut = neonAuth.signOut