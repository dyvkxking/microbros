type LogLevel = "debug" | "info" | "warn" | "error"

interface LogEntry {
  timestamp: string
  level: LogLevel
  message: string
  service: string
  traceId?: string
  [key: string]: unknown
}

function createLogger(service: string) {
  const log = (level: LogLevel, message: string, meta: Record<string, unknown> = {}) => {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      service,
      traceId: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
      ...meta,
    }
    if (level === "error") {
      console.error(JSON.stringify(entry))
    } else {
      console.log(JSON.stringify(entry))
    }
  }
  return {
    debug: (msg: string, meta?: Record<string, unknown>) => log("debug", msg, meta),
    info: (msg: string, meta?: Record<string, unknown>) => log("info", msg, meta),
    warn: (msg: string, meta?: Record<string, unknown>) => log("warn", msg, meta),
    error: (msg: string, meta?: Record<string, unknown>) => log("error", msg, meta),
  }
}

export const logger = createLogger("balas-ai")