// Server-only session utilities - import only in Server Components
import { createServerClient } from "@supabase/ssr"
import type { CookieOptions } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function createSupabaseServerClient() {
  const cookieStore = await cookies()
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        } catch {
          // Ignore errors in server components
        }
      },
    },
  })
}

// ===== SESSION =====

export async function getSession() {
  const cookieStore = await cookies()
  const allCookies = cookieStore.getAll()

  // Find Supabase auth token cookie - format: sb-{project-ref}-auth-token
  let accessToken: string | null = null
  for (const cookie of allCookies) {
    if (cookie.name.includes("auth-token") && !cookie.name.includes("refresh")) {
      accessToken = cookie.value
      break
    }
  }

  // Decode JWT payload (base64url, not base64)
  let userId: string | null = null
  let userEmail: string | null = null

  if (accessToken) {
    try {
      // Strip "base64-" or "blob:" prefix
      let cleanToken = accessToken
      if (cleanToken.includes(",")) {
        cleanToken = cleanToken.split(",")[1] || cleanToken
      }
      cleanToken = cleanToken.replace(/^base64-/, "").replace(/^blob:/, "")

      // Decode base64url -> base64 -> JSON
      const base64 = cleanToken.replace(/-/g, "+").replace(/_/g, "/")
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=")
      const decoded = JSON.parse(atob(padded))

      // Get access_token (the JWT)
      const rawToken = decoded.access_token
      if (!rawToken) {
        // No access_token in wrapper — try reading user from decoded wrapper directly
        const user = decoded.user
        if (user && typeof user === "object") {
          userId = user.id || user.sub || null
          userEmail = user.email || null
        }
      } else if (typeof rawToken === "string") {
        // Decode JWT payload (second part)
        const parts = rawToken.split(".")
        if (parts.length >= 2) {
          const payloadB64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
          const payloadPadded = payloadB64.padEnd(payloadB64.length + ((4 - (payloadB64.length % 4)) % 4), "=")
          const payload = JSON.parse(atob(payloadPadded))
          userId = payload.sub || payload.user?.id || null
          userEmail = payload.email || payload.user?.email || null
        }
      }
    } catch (e) {
      // Token decode failed - no session
    }
  }

  if (!userId && !userEmail) {
    return null
  }

  const { prisma } = await import("@/lib/prisma")
  const dbUser = await prisma.user.findUnique({
    where: userEmail ? { email: userEmail } : { id: userId! },
    select: { id: true, email: true, name: true, role: true, businessId: true }
  })

  if (!dbUser) return null

  return {
    id: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role,
    businessId: dbUser.businessId,
    user: dbUser,
  } as any
}

// ===== SIGN OUT =====

export async function signOut() {
  const cookieStore = await cookies()
  const allCookies = cookieStore.getAll()

  // Clear all Supabase auth cookies
  for (const cookie of allCookies) {
    if (cookie.name.includes("auth-token") || cookie.name.includes("sb-")) {
      cookieStore.delete(cookie.name)
    }
  }
}

// ===== SIGN IN =====

export async function signIn(
  email: string,
  password: string
): Promise<{ data: any; error: { message: string } | null }> {
  const supabase = await createSupabaseServerClient()

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    return { data: null, error: { message: error.message } }
  }

  return { data, error: null }
}

// ===== SIGN UP =====

export async function signUp(
  email: string,
  password: string,
  options?: { name?: string; businessId?: string }
): Promise<{ data: any; error: { message: string } | null }> {
  const supabase = await createSupabaseServerClient()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name: options?.name ?? null,
        businessId: options?.businessId ?? null,
      },
    },
  })

  if (error) {
    return { data: null, error: { message: error.message } }
  }

  return { data, error: null }
}