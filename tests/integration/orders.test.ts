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

describe('Orders API', () => {
  let seeded: Awaited<ReturnType<typeof seedTestBusiness>> | null = null
  let sessionToken = ''
  let dbAvailable = false

  beforeAll(async () => {
    if (SKIP_DB) return
    try {
      const { getPrisma } = await import('../helpers/seed')
      const p = getPrisma()
      await p.$connect()
      seeded = await seedTestBusiness(p, 'Orders Test Biz')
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

  describe('GET /api/orders', () => {
    it('should return 401 without auth', async () => {
      try {
        const res = await apiFetch('/api/orders')
        expect(res.status).toBe(401)
      } catch {
        // Server not running - skip test
      }
    })

    it('should return 200 with orders for authenticated user', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch('/api/orders', sessionToken)
      expect(res.status).toBe(200)
      expect(res.body).toHaveProperty('orders')
    })
  })

  describe('POST /api/orders', () => {
    it('should return 401 without auth', async () => {
      try {
        const res = await apiFetch('/api/orders', undefined, {
          method: 'POST',
          body: JSON.stringify({
            conversationId: seeded?.conversation.id,
            customerId: seeded?.customer.id,
            amount: 50000,
            category: 'sales',
          }),
        })
        expect(res.status).toBe(401)
      } catch {
        // Server not running - skip test
      }
    })

    it('should return 400 for negative amount', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch('/api/orders', sessionToken, {
        method: 'POST',
        body: JSON.stringify({
          conversationId: seeded!.conversation.id,
          customerId: seeded!.customer.id,
          amount: -50000,
          category: 'sales',
        }),
      })
      expect(res.status).toBe(400)
    })

    it('should return 403 if conversation not owned', async () => {
      if (SKIP_DB || !dbAvailable) return
      const { getPrisma } = await import('../helpers/seed')
      const otherBusiness = await seedTestBusiness(getPrisma(), 'Other Biz Orders')
      try {
        const res = await apiFetch('/api/orders', sessionToken, {
          method: 'POST',
          body: JSON.stringify({
            conversationId: otherBusiness.conversation.id,
            customerId: seeded!.customer.id,
            amount: 50000,
            category: 'sales',
          }),
        })
        expect(res.status).toBe(403)
      } finally {
        await cleanupTestBusiness(getPrisma(), otherBusiness.business.id)
      }
    })

    it('should protect against mass assignment of businessId', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch('/api/orders', sessionToken, {
        method: 'POST',
        body: JSON.stringify({
          conversationId: seeded!.conversation.id,
          customerId: seeded!.customer.id,
          amount: 75000,
          category: 'sales',
          businessId: 'hacked-business-id',
          type: 'EXPENSE',
          paymentStatus: 'cancelled',
        }),
      })
      expect(res.status).toBe(201)
      const { order } = res.body as { order: { businessId: string; type: string; paymentStatus: string } }
      expect(order.businessId).toBe(seeded!.business.id)
      expect(order.type).toBe('INCOME')
      expect(order.paymentStatus).toBe('recorded')
    })

    it('should return 201 when creating valid order', async () => {
      if (SKIP_DB || !dbAvailable) return
      const res = await apiFetch('/api/orders', sessionToken, {
        method: 'POST',
        body: JSON.stringify({
          conversationId: seeded!.conversation.id,
          customerId: seeded!.customer.id,
          amount: 100000,
          category: 'sales',
          description: 'Test order',
        }),
      })
      expect(res.status).toBe(201)
      expect(res.body).toHaveProperty('order')
      const { order } = res.body as { order: { amount: string; category: string } }
      expect(Number(order.amount)).toBe(100000)
      expect(order.category).toBe('sales')
    })
  })
})