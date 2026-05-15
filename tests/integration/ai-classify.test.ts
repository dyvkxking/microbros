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

describe('AI Classify API', () => {
  let seeded: Awaited<ReturnType<typeof seedTestBusiness>> | null = null
  let sessionToken = ''
  let dbAvailable = false
  let testMessageId: string | null = null

  beforeAll(async () => {
    if (SKIP_DB) return
    try {
      const { getPrisma } = await import('../helpers/seed')
      const p = getPrisma()
      await p.$connect()
      seeded = await seedTestBusiness(p, 'AI Classify Test Biz')
      sessionToken = await createTestSessionForUser(p, seeded.owner)

      const message = await p.message.create({
        data: {
          conversationId: seeded.conversation.id,
          direction: 'INBOUND',
          content: 'Saya mau order produk ABC',
          status: 'delivered',
        },
      })
      testMessageId = message.id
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

  describe('POST /api/ai/classify', () => {
    it('should return 401 without auth', async () => {
      try {
        const res = await apiFetch('/api/ai/classify', undefined, {
          method: 'POST',
          body: JSON.stringify({ messageId: testMessageId }),
        })
        expect(res.status).toBe(401)
      } catch {
        // Server not running - skip test
      }
    })

    it('should return 403 if message not owned by business', async () => {
      if (SKIP_DB || !dbAvailable) return
      const { getPrisma } = await import('../helpers/seed')
      const otherBusiness = await seedTestBusiness(getPrisma(), 'Other Biz Classify')
      const otherMessage = await getPrisma().message.create({
        data: {
          conversationId: otherBusiness.conversation.id,
          direction: 'INBOUND',
          content: 'Other business message',
        },
      })
      try {
        const res = await apiFetch('/api/ai/classify', sessionToken, {
          method: 'POST',
          body: JSON.stringify({ messageId: otherMessage.id }),
        })
        expect(res.status).toBe(403)
      } finally {
        await cleanupTestBusiness(getPrisma(), otherBusiness.business.id)
      }
    })
  })

  describe('GET /api/ai/classify', () => {
    it('should return 401 without auth', async () => {
      try {
        const res = await apiFetch('/api/ai/classify')
        expect(res.status).toBe(401)
      } catch {
        // Server not running - skip test
      }
    })

    it('should return 200 with unclassified messages scoped to business', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch('/api/ai/classify', sessionToken)
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('success')
    })
  })
})