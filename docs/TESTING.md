# Testing Guide - Balas.ai

## Overview

Balas.ai uses Vitest for unit and integration testing. The test suite covers core business logic, API security, and webhook validation.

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
  helpers/
    db.ts                   # Test database setup helpers
  integration/              # (Future) Integration tests
```

## Test Categories

### Unit Tests

- **API tests** (`tests/unit/api/`): Business logic validation, auth checks
- **Lib tests** (`tests/unit/lib/`): Utility functions, rate limiting, logging

### Integration Tests (Planned)

- Database operations with test containers
- API endpoint-to-endpoint workflows

## Writing Tests

### Guidelines

1. **Mock external dependencies** - Prisma, WhatsApp API, Gemini should be mocked
2. **Test our integration logic** - Don't test third-party libraries
3. **Aim for 70%+ coverage** on business logic
4. **Use descriptive test names** - "should reject requests without auth" not "test1"

### Example: Testing Business ID Enforcement

```typescript
it('should filter conversations by businessId', () => {
  // The API extracts businessId from session
  const businessId = session.user.businessId
  // And uses it in where clause
  const conversations = await prisma.conversation.findMany({
    where: { businessId }
  })
  // This prevents Tenant A from accessing Tenant B's data
})
```

### Example: HMAC Validation

```typescript
it('should reject invalid signature', () => {
  const signature = req.headers.get('X-Hub-Signature-256')
  const expected = createHmac('sha256', secret).update(body).digest('hex')
  // Signature must match exactly
  expect(signature).toBe(`sha256=${expected}`)
})
```

## Security Tests

- **Cross-tenant isolation**: Verify businessId filtering on all queries
- **Webhook authentication**: HMAC-SHA256 signature validation
- **Session validation**: Unauthorized requests return 401

## Coverage

Run `npm run test:coverage` to generate coverage reports in `coverage/` directory.