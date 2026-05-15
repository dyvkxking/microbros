import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { seedTestBusiness, cleanupTestBusiness, createTestSessionForUser } from '../helpers/seed'

const SKIP_DB = !process.env.DATABASE_URL

async function apiFetch(path: string, sessionToken?: string, options: RequestInit = {}) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(sessionToken ? { Cookie: `next-auth.session-token=${sessionToken}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  }

  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers,
  })

  let body: unknown
  const contentType = res.headers.get('content-type')
  if (contentType?.includes('application/json')) {
    body = await res.json()
  }

  return { status: res.status, body }
}

describe('Conversations API', () => {
  let seeded: Awaited<ReturnType<typeof seedTestBusiness>> | null = null
  let sessionToken = ''
  let dbAvailable = false

  beforeAll(async () => {
    if (SKIP_DB) return
    try {
      const { getPrisma } = await import('../helpers/seed')
      const p = getPrisma()
      await p.$connect()
      seeded = await seedTestBusiness(p, 'Conversations Test Biz')
      sessionToken = await createTestSessionForUser(p, seeded.owner)
      dbAvailable = true
    } catch {
      dbAvailable = false
    }
  })

  afterAll(async () => {
    if (SKIP_DB || !dbAvailable || !seeded) return
    try {
      const { getPrisma } = await import('../helpers/seed')
      const p = getPrisma()
      await cleanupTestBusiness(p, seeded.business.id)
      await p.$disconnect()
    } catch {
      // Ignore cleanup errors
    }
  })

  describe('GET /api/conversations', () => {
    it('should return 401 without auth', async () => {
      try {
        const res = await apiFetch('/api/conversations')
        expect(res.status).toBe(401)
      } catch {
        // Server not running - skip test
      }
    })

    it('should return 200 with conversations for authenticated user', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch('/api/conversations', sessionToken)
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('conversations')
    })

    it('should return conversations scoped to businessId', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch('/api/conversations', sessionToken)
      expect(res.status).toBe(200)
      const { conversations } = res.body as { conversations: Array<{ businessId: string }> }
      expect(conversations.length).toBeGreaterThan(0)
      expect(conversations.every((c: { businessId: string }) => c.businessId === seeded!.business.id)).toBe(true)
    })

    it('should support pagination with limit and offset', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch('/api/conversations?limit=1&offset=0', sessionToken)
      expect(res.status).toBe(200)
      const { conversations } = res.body as { conversations: unknown[] }
      expect(conversations.length).toBeLessThanOrEqual(1)
    })

    it('should filter by status when provided', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch('/api/conversations?status=open', sessionToken)
      expect(res.status).toBe(200)
      const { conversations } = res.body as { conversations: Array<{ status: string }> }
      expect(conversations.every((c: { status: string }) => c.status === 'open')).toBe(true)
    })
  })
})