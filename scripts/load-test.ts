import { performance } from "perf_hooks"

const BASE_URL = process.env.LOAD_TEST_URL || "http://localhost:3000"
const CONCURRENT_USERS = parseInt(process.env.LOAD_TEST_CONCURRENT || "10")
const DURATION_MS = parseInt(process.env.LOAD_TEST_DURATION || "30000")

interface LoadTestResult {
  totalRequests: number
  successfulRequests: number
  failedRequests: number
  avgLatencyMs: number
  p95LatencyMs: number
  p99LatencyMs: number
  errors: string[]
}

async function makeRequest(
  endpoint: string,
  options?: { method?: string; body?: unknown }
): Promise<{ latency: number; success: boolean; error?: string }> {
  const start = performance.now()
  try {
    const res = await fetch(`${BASE_URL}${endpoint}`)
    const latency = performance.now() - start
    return { latency, success: res.ok, error: res.ok ? undefined : `HTTP ${res.status}` }
  } catch (e: unknown) {
    const latency = performance.now() - start
    return { latency, success: false, error: e instanceof Error ? e.message : String(e) }
  }
}

async function runLoadTest(): Promise<LoadTestResult> {
  console.log(`Starting load test: ${CONCURRENT_USERS} concurrent users for ${DURATION_MS}ms`)
  const latencies: number[] = []
  let totalRequests = 0
  let successfulRequests = 0
  let failedRequests = 0
  const errors: string[] = []

  const endTime = Date.now() + DURATION_MS
  const promises: Promise<void>[] = []

  for (let i = 0; i < CONCURRENT_USERS; i++) {
    promises.push(
      (async () => {
        while (Date.now() < endTime) {
          const result = await makeRequest("/api/health")
          latencies.push(result.latency)
          totalRequests++
          if (result.success) {
            successfulRequests++
          } else {
            failedRequests++
            if (result.error && errors.length < 20) errors.push(result.error)
          }
          await new Promise((r) => setTimeout(r, 100))
        }
      })()
    )
  }

  await Promise.all(promises)

  latencies.sort((a, b) => a - b)
  const p95 = latencies[Math.floor(latencies.length * 0.95)] || 0
  const p99 = latencies[Math.floor(latencies.length * 0.99)] || 0
  const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length || 0

  return {
    totalRequests,
    successfulRequests,
    failedRequests,
    avgLatencyMs: Math.round(avg),
    p95LatencyMs: Math.round(p95),
    p99LatencyMs: Math.round(p99),
    errors,
  }
}

runLoadTest()
  .then((result) => {
    console.log("\n=== Load Test Results ===")
    console.log(
      `Total: ${result.totalRequests}, Success: ${result.successfulRequests}, Failed: ${result.failedRequests}`
    )
    console.log(`Avg latency: ${result.avgLatencyMs}ms`)
    console.log(`P95: ${result.p95LatencyMs}ms, P99: ${result.p99LatencyMs}ms`)
    if (result.errors.length)
      console.log(`Errors: ${[...new Set(result.errors)].join(", ")}`)
  })
  .catch(console.error)