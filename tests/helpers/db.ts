import { PrismaClient } from '@prisma/client'

export interface TestBusiness {
  id: string
  name: string
}

export interface TestCustomer {
  id: string
  phone: string
  businessId: string
}

export async function setupTestDb() {
  const prisma = new PrismaClient({
    datasources: { db: { url: process.env.TEST_DATABASE_URL! } },
  })

  return prisma
}

export async function cleanupTestData(prisma: PrismaClient, businessId: string) {
  // Clean up test data in correct order (respecting foreign keys)
  await prisma.message.deleteMany({
    where: { conversation: { businessId } },
  })
  await prisma.conversation.deleteMany({
    where: { businessId },
  })
  await prisma.customer.deleteMany({
    where: { businessId },
  })
  await prisma.order.deleteMany({
    where: { businessId },
  })
}

export async function seedTestData(prisma: PrismaClient) {
  const business = await prisma.business.create({
    data: {
      name: 'Test Business',
    },
  })

  const customer = await prisma.customer.create({
    data: {
      name: 'Test Customer',
      phone: '+6281234567890',
      waId: '6281234567890',
      businessId: business.id,
    },
  })

  return { business, customer }
}

export async function teardownTestDb(prisma: PrismaClient) {
  await prisma.$disconnect()
}