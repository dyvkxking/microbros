import { describe, it, expect, beforeEach } from 'vitest'

// Token bucket rate limiter implementation for testing
interface RateLimitResult {
  success: boolean
  remaining: number
  resetAt: number
}

class RateLimiter {
  private buckets = new Map<string, { tokens: number; lastRefill: number }>()

  constructor(
    private maxTokens: number,
    private windowMs: number
  ) {}

  check(key: string): RateLimitResult {
    const now = Date.now()
    let bucket = this.buckets.get(key)

    if (!bucket) {
      bucket = { tokens: this.maxTokens, lastRefill: now }
      this.buckets.set(key, bucket)
    }

    // Refill tokens based on time elapsed
    const elapsed = now - bucket.lastRefill
    if (elapsed >= this.windowMs) {
      bucket.tokens = this.maxTokens
      bucket.lastRefill = now
    }

    if (bucket.tokens > 0) {
      bucket.tokens--
      return { success: true, remaining: bucket.tokens, resetAt: bucket.lastRefill + this.windowMs }
    }

    return { success: false, remaining: 0, resetAt: bucket.lastRefill + this.windowMs }
  }

  // For testing: reset state
  reset(key?: string) {
    if (key) {
      this.buckets.delete(key)
    } else {
      this.buckets.clear()
    }
  }
}

describe('Rate Limiter', () => {
  let rateLimiter: RateLimiter

  beforeEach(() => {
    // Create fresh rate limiter for each test
    rateLimiter = new RateLimiter(5, 60000) // 5 requests per minute
  })

  it('should allow requests within limit', () => {
    const result = rateLimiter.check('test-key')
    expect(result.success).toBe(true)
    expect(result.remaining).toBe(4)
  })

  it('should block requests over limit', () => {
    // Fill up the bucket
    for (let i = 0; i < 5; i++) {
      const result = rateLimiter.check('test-key-2')
      expect(result.success).toBe(true)
    }

    // This should be blocked
    const result = rateLimiter.check('test-key-2')
    expect(result.success).toBe(false)
    expect(result.remaining).toBe(0)
  })

  it('should track different keys independently', () => {
    // Use distinct keys - key-a used twice, key-b used once
    rateLimiter.check('key-a')
    rateLimiter.check('key-a')

    // key-b has its own fresh bucket since it's a different key
    const result = rateLimiter.check('key-b')
    expect(result.success).toBe(true)
    expect(result.remaining).toBe(4) // Full bucket for fresh key
  })

  it('should report remaining tokens', () => {
    rateLimiter.check('test-key')
    rateLimiter.check('test-key')

    const result = rateLimiter.check('test-key')
    expect(result.remaining).toBe(2)
  })
})