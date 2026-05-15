import { logger } from "./logger"

const handlers: (() => Promise<void> | void)[] = []

export function onShutdown(handler: () => Promise<void> | void) {
  handlers.push(handler)
}

export async function gracefulShutdown(signal: string) {
  logger.info(`Received ${signal}, starting graceful shutdown`, { signal })

  await Promise.allSettled(handlers.map((h) => Promise.resolve(h())))

  logger.info("Graceful shutdown complete")
  process.exit(0)
}

if (process.env.NODE_ENV === "production") {
  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"))
  process.on("SIGINT", () => gracefulShutdown("SIGINT"))
}