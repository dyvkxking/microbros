import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import Credentials from "next-auth/providers/credentials"
import { PrismaClient } from "@prisma/client"
import bcrypt from "bcryptjs"

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

const prisma = globalForPrisma.prisma || new PrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null
        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string }
        })
        if (!user) return null
        const valid = await bcrypt.compare(credentials.password as string, user.password)
        if (!valid) return null

        // If MFA is enabled, return special signal for MFA flow
        // The frontend checks for needsMfa in the response to redirect to MFA screen
        if (user.mfaEnabled) {
          // Return user with mfaRequired flag — session callback will include it in token
          return { id: user.id, email: user.email, name: user.name, needsMfa: true }
        }

        return { id: user.id, email: user.email, name: user.name }
      }
    })
  ],
  callbacks: {
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id
        // Pass needsMfa flag through JWT so frontend can detect MFA requirement
        token.needsMfa = (user as { needsMfa?: boolean }).needsMfa ?? false
      }
      // Clear needsMfa after it has been handled by frontend
      // Only clear if we're in an MFA verification context — handled by mfa/verify route
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        // Expose needsMfa to frontend so it knows to redirect to MFA screen
        session.user.needsMfa = token.needsMfa as boolean
      }
      return session
    }
  },
  pages: {
    signIn: "/auth/signin",
  },
})