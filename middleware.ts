import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from './auth'

export async function middleware(request: NextRequest) {
  const session = await auth()

  // Security headers on all responses
  const headers = {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  }

  // Protect all /api routes except /api/auth, /api/webhook, and /api/cron (those have their own auth)
  const pathname = request.nextUrl.pathname
  const isProtectedApi =
    pathname.startsWith('/api/') &&
    !pathname.startsWith('/api/auth') &&
    !pathname.startsWith('/api/webhook') &&
    !pathname.startsWith('/api/cron') &&
    !pathname.startsWith('/api/owner')

  if (isProtectedApi && !session) {
    const response = NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v))
    return response
  }

  const response = NextResponse.next()
  Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v))
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}