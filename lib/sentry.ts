import { logger } from './logger'

export function captureError(error: Error, context: Record<string, unknown> = {}) {
  if (!process.env.SENTRY_DSN) {
    logger.error("Unhandled error", { message: error.message, ...context })
    return
  }
  // Sentry.captureException(error, { extra: context })
}

export function initSentry() {
  if (!process.env.SENTRY_DSN) return
  // import * as Sentry from "@sentry/nextjs"
  // Sentry.init({ dsn: process.env.SENTRY_DSN })
}