interface CircuitBreakerOptions {
  failureThreshold?: number
  resetTimeoutMs?: number
  monitorWindowMs?: number
}

export function createCircuitBreaker(name: string, options: CircuitBreakerOptions = {}) {
  const { failureThreshold = 5, resetTimeoutMs = 30000, monitorWindowMs = 60000 } = options

  let failures = 0
  let lastFailureTime = 0
  let state: "closed" | "open" | "half-open" = "closed"
  let resetTimer: ReturnType<typeof setTimeout> | null = null

  void monitorWindowMs

  function recordFailure() {
    failures++
    lastFailureTime = Date.now()
    if (failures >= failureThreshold && state === "closed") {
      state = "open"
      console.log(`Circuit breaker [${name}] OPENED after ${failures} failures`)
    }
  }

  function recordSuccess() {
    failures = 0
    if (state === "half-open") {
      state = "closed"
      console.log(`Circuit breaker [${name}] CLOSED`)
    }
  }

  async function execute<T>(fn: () => Promise<T>): Promise<T> {
    if (state === "open") {
      if (Date.now() - lastFailureTime > resetTimeoutMs) {
        state = "half-open"
        console.log(`Circuit breaker [${name}] HALF-OPEN`)
      } else {
        throw new Error(`Circuit breaker [${name}] is OPEN`)
      }
    }

    try {
      const result = await fn()
      recordSuccess()
      return result
    } catch (e: unknown) {
      recordFailure()
      throw e
    }
  }

  return { execute, getState: () => state }
}