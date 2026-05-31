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

// ===== SESSION CACHE =====
// Simple in-process cache to avoid per-request Supabase + Prisma calls.
// TTL: 30 seconds. Cleared on sign-out.
interface CachedSession {
  id: string
  email: string
  name: string
  role: string
  businessId: string
  user: { id: string; email: string; name: string; role: string; businessId: string }
  expiresAt: number // Unix ms
}

const _sessionCache = new Map<string, CachedSession>()
let _cachePruneTimer: ReturnType<typeof setTimeout> | null = null

function _pruneCache() {
  const now = Date.now()
  for (const [key, val] of _sessionCache) {
    if (val.expiresAt < now) _sessionCache.delete(key)
  }
  _cachePruneTimer = setTimeout(_pruneCache, 30_000)
}

function _getCache(key: string): CachedSession | null {
  const entry = _sessionCache.get(key)
  if (!entry) return null
  if (entry.expiresAt < Date.now()) {
    _sessionCache.delete(key)
    return null
  }
  return entry
}

function _setCache(key: string, val: CachedSession) {
  _sessionCache.set(key, val)
  if (!_cachePruneTimer) _cachePruneTimer = setTimeout(_pruneCache, 30_000)
}

function _invalidateCache(key: string) {
  _sessionCache.delete(key)
}

// ===== SESSION =====

/**
 * Get the current session using Supabase's verified getUser() call.
 * Results are cached for 30 seconds to avoid per-request Supabase JWKS + Prisma calls.
 */
export async function getSession(): Promise<{
  id: string
  email: string
  name: string
  role: string
  businessId: string
  user: {
    id: string
    email: string
    name: string
    role: string
    businessId: string
  }
} | null> {
  const supabase = await createSupabaseServerClient()

  // getUser() verifies the JWT with Supabase's JWKS endpoint
  const { data: { user: supabaseUser }, error } = await supabase.auth.getUser()

  if (error || !supabaseUser) {
    return null
  }

  const email = supabaseUser.email!
  const userId = supabaseUser.id

  // Check cache using the Supabase user ID as key
  const cacheKey = `supabase:${userId}`
  const cached = _getCache(cacheKey)
  if (cached) return cached

  // Look up the user in our database to get businessId and role
  const { prisma } = await import("@/lib/prisma")
  const dbUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, name: true, role: true, businessId: true },
  })

  if (!dbUser) return null

  const session: CachedSession = {
    id: dbUser.id,
    email: dbUser.email,
    name: dbUser.name,
    role: dbUser.role,
    businessId: dbUser.businessId,
    user: dbUser,
    expiresAt: Date.now() + 30_000, // 30-second TTL
  }

  _setCache(cacheKey, session)
  return session
}

/**
 * Invalidate session cache on sign-out.
 */
export async function invalidateSession(userId: string): Promise<void> {
  _invalidateCache(`supabase:${userId}`)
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