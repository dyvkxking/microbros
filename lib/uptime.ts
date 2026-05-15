import { logger } from "./logger"

export interface HealthStatus {
  status: "healthy" | "degraded" | "down"
  uptimePercent: number
  lastDown: string | null
  consecutiveFailures: number
}

interface UptimeState {
  totalRequests: number
  successfulRequests: number
  consecutiveFailures: number
  lastFailureAt: string | null
  startTime: number
}

const state: UptimeState = {
  totalRequests: 0,
  successfulRequests: 0,
  consecutiveFailures: 0,
  lastFailureAt: null,
  startTime: Date.now(),
}

export function recordRequest(success: boolean): void {
  state.totalRequests++
  if (success) {
    state.successfulRequests++
    state.consecutiveFailures = 0
  } else {
    state.consecutiveFailures++
    state.lastFailureAt = new Date().toISOString()
    if (state.consecutiveFailures === 1) {
      logger.warn("First consecutive request failure", { consecutiveFailures: 1 })
    }
  }
}

export function getHealthStatus(): HealthStatus {
  const uptimePercent =
    state.totalRequests > 0
      ? (state.successfulRequests / state.totalRequests) * 100
      : 100

  let status: "healthy" | "degraded" | "down" = "healthy"
  if (state.consecutiveFailures >= 5) status = "down"
  else if (state.consecutiveFailures >= 2) status = "degraded"

  return {
    status,
    uptimePercent: Math.round(uptimePercent * 100) / 100,
    lastDown: state.lastFailureAt,
    consecutiveFailures: state.consecutiveFailures,
  }
}

export function getUptimeSeconds(): number {
  return Math.floor((Date.now() - state.startTime) / 1000)
}