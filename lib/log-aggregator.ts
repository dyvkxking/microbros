import { logger } from './logger'

export interface LogEntry {
  timestamp: string
  level: "debug" | "info" | "warn" | "error"
  message: string
  service: string
  traceId?: string
  [key: string]: unknown
}

export function createLogAggregator() {
  const BUFFER_SIZE = 100
  const buffer: LogEntry[] = []

  function flush() {
    // In Vercel: logs go to stdout via logger.ts — no external transport needed.
    // For Datadog/Loki: would POST to log ingestion API here.
    // Flush marker for external aggregators to detect batch boundaries.
    if (buffer.length > 0) {
      console.log(
        JSON.stringify({
          type: "log_flush",
          count: buffer.length,
          timestamp: new Date().toISOString(),
        })
      )
      buffer.length = 0
    }
  }

  // In production, flush every 30s so logs aren't orphaned on process restart.
  if (process.env.NODE_ENV === "production") {
    setInterval(flush, 30_000)
  }

  return {
    add(entry: LogEntry) {
      if (buffer.length < BUFFER_SIZE) {
        buffer.push(entry)
      } else {
        flush()
        buffer.push(entry)
      }
    },
    flush,
  }
}

export const logAggregator = createLogAggregator()
logAggregator.add({
  timestamp: new Date().toISOString(),
  level: "info",
  message: "Log aggregator initialized",
  service: "balas-ai",
})