// In-memory rate limiter for API protection
const rateLimitMap = new Map<string, { count: number; reset: number }>()

export function rateLimit(
  key: string,
  limit: number = 100,
  windowMs: number = 60000
): { success: boolean; remaining: number; reset: number } {
  const now = Date.now()
  const record = rateLimitMap.get(key) || { count: 0, reset: now + windowMs }

  if (now > record.reset) {
    record.count = 0
    record.reset = now + windowMs
  }

  record.count++
  rateLimitMap.set(key, record)

  const remaining = Math.max(0, limit - record.count)
  return { success: record.count <= limit, remaining, reset: record.reset }
}

export function getRateLimitKey(request: Request, fallbackKey: string): string {
  // Try to get user ID from session or use IP-based key
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    || request.headers.get("x-real-ip")
    || fallbackKey
  return ip
}