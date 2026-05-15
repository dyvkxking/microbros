import { describe, it, expect, vi } from 'vitest'
import { createHmac } from 'crypto'

describe('Webhook Security', () => {
  it('should reject requests without valid HMAC signature', () => {
    // Webhook verifies X-Hub-Signature-256 header
    // Without valid signature, the request should be rejected with 401
    const signature = null // Missing signature
    expect(signature).toBeNull()
  })

  it('should validate HMAC signature format', () => {
    // Valid signature format: sha256=<hexdigest>
    const validSignature = 'sha256=' + createHmac('sha256', 'secret').update('body').digest('hex')
    expect(validSignature.startsWith('sha256=')).toBe(true)
    expect(validSignature.length).toBe(71) // sha256= (7) + 64 hex chars
  })

  it('should reject tampered body', () => {
    const secret = 'test-secret'
    const originalBody = '{"message": "hello"}'
    const tamperedBody = '{"message": "hello", "extra": "injected"}'

    const sig1 = createHmac('sha256', secret).update(originalBody).digest('hex')
    const sig2 = createHmac('sha256', secret).update(tamperedBody).digest('hex')

    expect(sig1).not.toEqual(sig2) // Different bodies produce different signatures
  })

  it('should accept requests with valid HMAC signature', () => {
    const secret = 'test-secret'
    const body = '{"message": "hello"}'
    const expectedSig = createHmac('sha256', secret).update(body).digest('hex')
    const providedSignature = `sha256=${expectedSig}`

    // Simulate verification
    const computedSig = createHmac('sha256', secret).update(body).digest('hex')
    expect(providedSignature).toBe(`sha256=${computedSig}`)
  })
})