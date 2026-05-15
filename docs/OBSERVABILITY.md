# Observability & Monitoring

Balas.ai uses structured JSON logging, health/metrics endpoints, and Sentry for error tracking.

## Logging

All logs are output as structured JSON to stdout/stderr. Log entries include:

- `timestamp` — ISO 8601 format
- `level` — one of: `debug`, `info`, `warn`, `error`
- `message` — human-readable description
- `service` — always `balas-ai`
- `traceId` — unique ID for correlating a single request across services
- `[key: string]` — additional metadata (error messages, IDs, timing, etc.)

### Example Log Entry

```json
{
  "timestamp": "2026-05-15T10:30:00.000Z",
  "level": "error",
  "message": "Webhook error",
  "service": "balas-ai",
  "traceId": "lxyz123-abcd456",
  "error": "Invalid signature"
}
```

### PII Policy

Do NOT log PII in structured logs. The following are forbidden:
- Phone numbers (customer or owner)
- Names
- Message content
- Chat history
- Any data that could identify a customer

Only log: IDs, timestamps, error codes, business IDs, trace IDs.

## Health & Metrics Endpoints

### GET /api/health

Basic liveness check. Returns `200 OK` with `{ "status": "ok" }` when the server is running.

### GET /api/ready

Readiness check. Returns `200 OK` when all critical dependencies (database, Redis) are connected. Returns `{ "status": "ready", "database": "connected" }` or `503` if not ready.

### GET /api/metrics (future)

Prometheus-compatible metrics endpoint. Exposes:
- `http_requests_total` — counter by method, path, status
- `http_request_duration_seconds` — histogram by method, path
- `ai_classification_total` — counter by intent
- `order_extraction_total` — counter by result (success/no_order)

## Error Tracking

### Sentry Integration

Set `SENTRY_DSN` in environment variables to enable Sentry error reporting. Without it, errors are logged to stdout via the structured logger.

```bash
# .env
SENTRY_DSN="https://<key>@sentry.io/<project>"
```

The `lib/sentry.ts` module provides:
- `captureError(error, context)` — reports an error to Sentry if DSN is set, otherwise logs via `logger.error`
- `initSentry()` — initializes Sentry client (call once at app startup)

### Error Context

When capturing errors, include non-PII context only:
- Business ID, conversation ID, message ID
- Feature name / route path
- Error codes (not error messages that may contain customer data)
- Timing information

## Log Levels

| Level | Use |
|-------|-----|
| `debug` | Detailed debugging info (request/response payloads, feature flags) |
| `info` | Normal operation events (cron triggered, message classified) |
| `warn` | Recoverable issues (rate limit hit, outside working hours) |
| `error` | Failures requiring attention (webhook verification failed, AI API error) |