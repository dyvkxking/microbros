# Testing Guide - Balas.ai

## Overview

Balas.ai uses Vitest for unit and integration testing. The test suite covers core business logic, API security, webhook validation, and critical end-to-end paths.

## Running Tests

```bash
# Watch mode (runs on file changes)
npm test

# Single run
npm run test:run

# With coverage report
npm run test:coverage

# CI mode (JSON reporter)
npm run test:ci
```

## Test Structure

```
tests/
  unit/
    api/
      conversations.test.ts   # API route businessId enforcement
      webhook.test.ts        # HMAC signature validation tests
    lib/
      logger.test.ts         # Structured JSON logging
      rate-limit.test.ts     # Token bucket rate limiter
  integration/
    conversations.test.ts    # GET /api/conversations auth & pagination
    messages.test.ts         # GET/POST /api/messages auth & idempotency
    orders.test.ts           # GET/POST /api/orders auth & mass assignment
    ai-classify.test.ts      # POST/GET /api/ai/classify auth & ownership
    ai-reply.test.ts         # POST/GET /api/ai/reply auth checks
    migrations.test.ts       # Prisma migrate deploy/rollback
  e2e/
    chat-flow.test.ts       # WhatsApp → AI reply → escalation flow
  helpers/
    db.ts                   # Test database setup helpers
    seed.ts                 # Test business seeder functions
```

## Test Categories

### Unit Tests

- **API tests** (`tests/unit/api/`): Business logic validation, auth checks
- **Lib tests** (`tests/unit/lib/`): Utility functions, rate limiting, logging

### Integration Tests

- Database operations with test containers
- API endpoint-to-endpoint workflows
- Auth enforcement (401 without session, 403 cross-tenant)
- Idempotency (duplicate waMsgId returns existing)
- Mass assignment protection (businessId/type/paymentStatus ignored from body)

### E2E Tests

- **Chat Flow** (`tests/e2e/chat-flow.test.ts`): Complete WhatsApp → AI reply → escalation
  1. Simulate inbound WA message to webhook
  2. Verify message saved in DB
  3. Verify intent classified (ORDER/COMPLAINT/etc)
  4. Verify AI reply triggered
  5. Verify escalation triggered (for COMPLAINT)

## Writing Tests

### Guidelines

1. **Mock external dependencies** - Prisma, WhatsApp API, Gemini should be mocked
2. **Test our integration logic** - Don't test third-party libraries
3. **Aim for 70%+ coverage** on business logic
4. **Use descriptive test names** - "should reject requests without auth" not "test1"
5. **Clean up after tests** - Delete test data in `afterAll` or `afterEach`
6. **No PII in test data** - Use `test.com` emails, phone numbers starting with "9"

### Example: Testing Business ID Enforcement

```typescript
it('should return 403 if conversation not owned by business', async () => {
  const otherBusiness = await seedTestBusiness(prisma, 'Other Biz')
  const res = await apiFetch(`/api/messages?conversationId=${otherBusiness.conversation.id}`, sessionToken)
  expect(res.status).toBe(403)
})
```

### Example: Mass Assignment Protection

```typescript
it('should protect against mass assignment of businessId', async () => {
  const res = await apiFetch('/api/orders', sessionToken, {
    method: 'POST',
    body: JSON.stringify({
      conversationId: seeded.conversation.id,
      customerId: seeded.customer.id,
      amount: 75000,
      category: 'sales',
      businessId: 'hacked-business-id',  // Should be ignored
      type: 'EXPENSE',                    // Should be ignored
      paymentStatus: 'cancelled',         // Should be ignored
    }),
  })
  expect(res.status).toBe(201)
  const { order } = res.body as { order: { businessId: string; type: string; paymentStatus: string } }
  expect(order.businessId).toBe(seeded.business.id)
  expect(order.type).toBe('INCOME')           // Server-set, not body
  expect(order.paymentStatus).toBe('recorded') // Server-set, not body
})
```

### Example: Idempotency

```typescript
it('should return existing message on duplicate waMsgId (idempotency)', async () => {
  const waMsgId = `test-wa-msg-${Date.now()}`
  const res1 = await apiFetch('/api/messages', sessionToken, {
    method: 'POST',
    body: JSON.stringify({ conversationId, content: 'First', waMsgId }),
  })
  expect(res1.status).toBe(201)

  const res2 = await apiFetch('/api/messages', sessionToken, {
    method: 'POST',
    body: JSON.stringify({ conversationId, content: 'Duplicate', waMsgId }),
  })
  expect(res2.status).toBe(200)
  expect(res2.body).toHaveProperty('duplicate', true)
})
```

## Security Tests

- **Cross-tenant isolation**: Verify businessId filtering on all queries
- **Webhook authentication**: HMAC-SHA256 signature validation
- **Session validation**: Unauthorized requests return 401
- **Mass assignment protection**: Server-set fields ignored from request body

## Coverage

Run `npm run test:coverage` to generate coverage reports in `coverage/` directory.

### Current Coverage (Unit Tests Only)

| Area              | Status    |
|-------------------|-----------|
| app/api/**        | Partial   |
| lib/**           | Minimal   |
| Overall           | ~15-20%   |

### Coverage Targets

| Category       | Target   |
|----------------|----------|
| API routes     | 80%+     |
| Business logic | 70%+     |
| Security paths | 100%     |

### Improving Coverage

To improve coverage:
1. Run `npm run test:coverage` and review `coverage/lcov-report/index.html`
2. Focus on uncovered lines in API routes
3. Add edge case tests for validation errors, empty states
4. Add negative tests (401, 403, 404 cases)

## CI Integration

### GitHub Actions Example

```yaml
name: Test
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run test:ci
        env:
          DATABASE_URL: ${{ secrets.TEST_DATABASE_URL }}
          NEXTAUTH_SECRET: test-secret
          WHATSAPP_APP_SECRET: test-secret
```

### Required Environment Variables for CI

| Variable              | Description                    |
|-----------------------|--------------------------------|
| DATABASE_URL          | PostgreSQL test database URL   |
| NEXTAUTH_SECRET       | NextAuth session secret        |
| WHATSAPP_APP_SECRET   | WhatsApp webhook HMAC secret   |
| WHATSAPP_PHONE_ID     | WhatsApp phone ID              |
| WHATSAPP_WEBHOOK_SECRET | WhatsApp webhook verify token |
| GCP_PROJECT_ID        | Google Cloud project for Vertex AI |

## Database Migration Testing

### Limitations

**Prisma Migrate does NOT support rollback in production mode.**

From the Prisma documentation:
- `prisma migrate deploy` applies pending migrations but does not support undo
- `prisma migrate reset` drops the database and recreates it (dev only)
- To revert a migration in production, you must create a new弥补性 migration

### Workarounds for Production

1. **弥补性 migrations**: Create a new migration that undoes the change
2. **Database backups**: Restore from backup before the migration
3. **Transactions with savepoints**: Use DB transactions for atomic multi-step changes

### Testing Migrations

```bash
# Apply pending migrations
npx prisma migrate deploy

# Check migration status
npx prisma migrate status --skip-generate

# Reset (dev only - destroys data)
npx prisma migrate reset
```

## Test Helpers

### Seed Test Business

```typescript
import { seedTestBusiness, cleanupTestBusiness, createTestSessionForUser } from '../helpers/seed'

const seeded = await seedTestBusiness(prisma, 'My Test Biz')
const sessionToken = await createTestSessionForUser(prisma, seeded.owner)

// After test...
await cleanupTestBusiness(prisma, seeded.business.id)
```

Creates: Business, Owner User, WhatsAppAccount, Customer, Conversation