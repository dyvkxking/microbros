import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from './auth'
import { API_VERSION } from './lib/api-version'
import { recordRequest } from '@/lib/uptime'

export async function middleware(request: NextRequest) {
  const startTime = Date.now()

  const headers = {
    // CORS headers (restrictive, origin from env)
    'Access-Control-Allow-Origin': process.env.ALLOWED_ORIGIN || 'https://balas.ai',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    // Security headers
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://generativelanguage.googleapis.com https://graph.facebook.com; frame-ancestors 'none';",
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-API-Version': API_VERSION,
  }

  // Handle OPTIONS preflight before auth check
  if (request.method === 'OPTIONS') {
    const response = NextResponse.next()
    Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v))
    return response
  }

  const session = await auth()

  // Protect all /api routes except /api/auth, /api/webhook, /api/cron, /api/owner, and health endpoints
  const pathname = request.nextUrl.pathname
  const isProtectedApi =
    pathname.startsWith('/api/') &&
    !pathname.startsWith('/api/auth') &&
    !pathname.startsWith('/api/webhook') &&
    !pathname.startsWith('/api/cron') &&
    !pathname.startsWith('/api/owner') &&
    !pathname.startsWith('/api/health') &&
    !pathname.startsWith('/api/ready')

  if (isProtectedApi && !session) {
    const response = NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v))
    return response
  }

  const response = NextResponse.next()
  Object.entries(headers).forEach(([k, v]) => response.headers.set(k, v))

  // Tag request start time so route handlers can measure duration.
  // Uptime tracking is handled per-route in route handlers for accuracy.
  response.headers.set('x-request-start', startTime.toString())

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}