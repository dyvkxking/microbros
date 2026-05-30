import { createServerClient } from "@supabase/ssr"
import type { CookieOptions } from "@supabase/ssr"
import { cookies } from "next/headers"

// ===== SUPABASE CLIENT =====

export function createSupabaseBrowserClient() {
  const { createBrowserClient } = require("@supabase/ssr")
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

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
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { prisma } = await import("@/lib/prisma")
  const dbUser = await prisma.user.findUnique({
    where: { email: user.email! },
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

// For API routes that receive Request
export async function getSessionFromRequest(request: Request) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

  const cookieHeader = request.headers.get("cookie") || ""
  const cookieStore = parseCookies(cookieHeader)

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return Object.entries(cookieStore).map(([name, value]: [string, string]) => ({ name, value }))
      },
      setAll() {
        // API routes cannot set cookies via this method
      },
    },
  })

  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return null
  }

  const { prisma } = await import("@/lib/prisma")
  const dbUser = await prisma.user.findUnique({
    where: { email: user.email! },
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

// ===== AUTH OPERATIONS =====

export async function signIn(email: string, password: string) {
  const supabase = await createSupabaseServerClient()

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  return { data, error }
}

export async function signUp(email: string, password: string, metadata: { name: string; businessId?: string }) {
  const supabase = await createSupabaseServerClient()

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: metadata,
    },
  })

  return { data, error }
}

export async function signOut() {
  const supabase = await createSupabaseServerClient()
  const { error } = await supabase.auth.signOut()
  return { error }
}

// ===== COOKIE PARSING =====

function parseCookies(cookieHeader: string): Record<string, string> {
  if (!cookieHeader) return {}

  return cookieHeader.split(";").reduce((acc, cookie) => {
    const [name, ...rest] = cookie.trim().split("=")
    if (name) {
      acc[name.trim()] = rest.join("=").trim()
    }
    return acc
  }, {} as Record<string, string>)
}