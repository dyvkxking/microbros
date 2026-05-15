import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

export interface SeededBusiness {
  business: { id: string; name: string }
  owner: { id: string; email: string; name: string; businessId: string }
  waAccount: { id: string; phoneNumberId: string; businessId: string }
  customer: { id: string; phone: string; businessId: string }
  conversation: { id: string; businessId: string }
}

// Lazy Prisma factory to avoid connection at import time
let _prisma: PrismaClient | null = null
function getPrisma(): PrismaClient {
  if (!_prisma) {
    _prisma = new PrismaClient()
  }
  return _prisma
}

export async function seedTestBusiness(prisma: PrismaClient, name = 'Test Biz'): Promise<SeededBusiness> {
  const business = await prisma.business.create({
    data: { name },
  })

  const owner = await prisma.user.create({
    data: {
      email: `owner-${Date.now()}@test.com`,
      password: await bcrypt.hash('testpassword', 10),
      name: 'Owner',
      role: 'owner',
      businessId: business.id,
    },
  })

  const waAccount = await prisma.whatsAppAccount.create({
    data: {
      phoneNumberId: `test-phone-${Date.now()}`,
      waBusinessAcct: 'test',
      accessToken: 'test-access-token',
      businessName: name,
      businessId: business.id,
    },
  })

  const customer = await prisma.customer.create({
    data: {
      phone: '6281234567890',
      waId: '6281234567890',
      name: 'Test Customer',
      businessId: business.id,
    },
  })

  const conversation = await prisma.conversation.create({
    data: {
      waAccountId: waAccount.id,
      customerId: customer.id,
      businessId: business.id,
      status: 'open',
    },
  })

  return { business, owner, waAccount, customer, conversation }
}

export async function cleanupTestBusiness(prisma: PrismaClient, businessId: string) {
  await prisma.message.deleteMany({
    where: { conversation: { businessId } },
  })
  await prisma.order.deleteMany({
    where: { businessId },
  })
  await prisma.conversation.deleteMany({
    where: { businessId },
  })
  await prisma.customer.deleteMany({
    where: { businessId },
  })
  await prisma.whatsAppAccount.deleteMany({
    where: { businessId },
  })
  await prisma.user.deleteMany({
    where: { businessId },
  })
  await prisma.business.deleteMany({
    where: { id: businessId },
  })
}

export async function createTestSession(prisma: PrismaClient, userId: string, businessId: string) {
  const sessionToken = `test-session-${Date.now()}-${Math.random().toString(36).slice(2)}`
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000)

  await prisma.session.create({
    data: {
      sessionToken,
      userId,
      expires,
    },
  })

  return sessionToken
}

export async function createTestSessionForUser(prisma: PrismaClient, user: { id: string; businessId: string }) {
  return createTestSession(prisma, user.id, user.businessId)
}

export { getPrisma }