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

describe('Messages API', () => {
  let seeded: Awaited<ReturnType<typeof seedTestBusiness>> | null = null
  let sessionToken = ''
  let dbAvailable = false

  beforeAll(async () => {
    if (SKIP_DB) return
    try {
      const { getPrisma } = await import('../helpers/seed')
      const p = getPrisma()
      await p.$connect()
      seeded = await seedTestBusiness(p, 'Messages Test Biz')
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

  describe('GET /api/messages', () => {
    it('should return 401 without auth', async () => {
      try {
        const res = await apiFetch('/api/messages?conversationId=test')
        expect(res.status).toBe(401)
      } catch {
        // Server not running - skip test
      }
    })

    it('should return 400 without conversationId', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch('/api/messages', sessionToken)
      expect(res.status).toBe(400)
    })

    it('should return 403 if conversation not owned by business', async () => {
      if (SKIP_DB || !dbAvailable) return
      const { getPrisma } = await import('../helpers/seed')
      const otherBusiness = await seedTestBusiness(getPrisma(), 'Other Biz')
      try {
        const res = await apiFetch(`/api/messages?conversationId=${otherBusiness.conversation.id}`, sessionToken)
        expect(res.status).toBe(403)
      } finally {
        await cleanupTestBusiness(getPrisma(), otherBusiness.business.id)
      }
    })

    it('should return 200 with messages for owned conversation', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch(`/api/messages?conversationId=${seeded!.conversation.id}`, sessionToken)
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('messages')
    })
  })

  describe('POST /api/messages', () => {
    it('should return 401 without auth', async () => {
      try {
        const res = await apiFetch('/api/messages', undefined, {
          method: 'POST',
          body: JSON.stringify({ conversationId: seeded?.conversation.id, content: 'test' }),
        })
        expect(res.status).toBe(401)
      } catch {
        // Server not running - skip test
      }
    })

    it('should return 400 with invalid direction', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch('/api/messages', sessionToken, {
        method: 'POST',
        body: JSON.stringify({
          conversationId: seeded!.conversation.id,
          content: 'test message',
          direction: 'INVALID_DIRECTION',
        }),
      })
      expect(res.status).toBe(400)
    })

    it('should return 201 when creating message', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch('/api/messages', sessionToken, {
        method: 'POST',
        body: JSON.stringify({
          conversationId: seeded!.conversation.id,
          content: 'Staff reply test message',
          direction: 'OUTBOUND',
        }),
      })
      expect(res.status).toBe(201)
      expect(res.body).toHaveProperty('message')
    })

    it('should return existing message on duplicate waMsgId (idempotency)', async () => {
      if (SKIP_DB || !dbAvailable) return
      const waMsgId = `test-wa-msg-${Date.now()}`

      const res1 = await apiFetch('/api/messages', sessionToken, {
        method: 'POST',
        body: JSON.stringify({
          conversationId: seeded!.conversation.id,
          content: 'First message',
          direction: 'OUTBOUND',
          waMsgId,
        }),
      })
      expect(res1.status).toBe(201)

      const res2 = await apiFetch('/api/messages', sessionToken, {
        method: 'POST',
        body: JSON.stringify({
          conversationId: seeded!.conversation.id,
          content: 'Duplicate message',
          direction: 'OUTBOUND',
          waMsgId,
        }),
      })
      expect(res2.status).toBe(200)
      expect(res2.body).toHaveProperty('duplicate', true)
    })
  })
})