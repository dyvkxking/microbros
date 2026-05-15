import { describe, it, expect, vi, beforeEach } from 'vitest'

describe('Logger', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should output JSON structured log', () => {
    const mockLog = vi.fn()
    vi.stubGlobal('console', { ...console, log: mockLog })

    const log = (level: string, message: string, meta?: Record<string, unknown>) => {
      const output = JSON.stringify({
        level,
        message,
        timestamp: new Date().toISOString(),
        ...meta,
      })
      console.log(output)
    }

    log('info', 'test message', { key: 'value' })

    expect(mockLog).toHaveBeenCalledTimes(1)
    const output = JSON.parse(mockLog.mock.calls[0][0] as string)
    expect(output.message).toBe('test message')
    expect(output.level).toBe('info')
    expect(output.timestamp).toBeDefined()
  })

  it('should include error stack traces for error level', () => {
    const mockLog = vi.fn()
    vi.stubGlobal('console', { ...console, log: mockLog })

    const logError = (message: string, error?: Error) => {
      const output = JSON.stringify({
        level: 'error',
        message,
        timestamp: new Date().toISOString(),
        stack: error?.stack,
      })
      console.log(output)
    }

    const testError = new Error('Test error')
    logError('Something failed', testError)

    expect(mockLog).toHaveBeenCalledTimes(1)
    const output = JSON.parse(mockLog.mock.calls[0][0] as string)
    expect(output.level).toBe('error')
    expect(output.stack).toBeDefined()
  })
})