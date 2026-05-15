# Performance Targets

## Response Time Targets (p95)

| Endpoint | Target | Notes |
|----------|--------|-------|
| `GET /api/health` | < 100ms | Lightweight health check |
| `GET /api/conversations` | < 300ms | List conversations with pagination |
| `GET /api/messages` | < 300ms | List messages with pagination |
| `POST /api/ai/classify` | < 5000ms | Gemini classification (external AI) |
| `POST /api/ai/reply` | < 5000ms | Gemini reply + WhatsApp send (external AI + API) |
| `POST /api/webhook/wa` | < 200ms | WhatsApp webhook ingestion |

## Uptime SLA

**Target: 99.9%** (8.7 hours downtime/year maximum)

This translates to:
- ~43 minutes downtime per month
- ~8.7 hours downtime per year

## Load Testing

Run the load test script to validate performance characteristics:

```bash
./scripts/run-load-test.sh
```

Or with custom parameters:

```bash
LOAD_TEST_URL=https://your-app.vercel.app \
LOAD_TEST_CONCURRENT=20 \
LOAD_TEST_DURATION=60000 \
npx ts-node scripts/load-test.ts
```

## Circuit Breakers

Circuit breakers protect external API calls from cascading failures:

- **WhatsApp API**: Opens after 5 consecutive failures, resets after 30s
- **Gemini AI**: Opens after 5 consecutive failures, resets after 30s

When a circuit is open, calls fail fast with a meaningful error rather than hanging.

## Graceful Shutdown

The application handles `SIGTERM` and `SIGINT` signals gracefully in production, allowing in-flight requests to complete before shutdown.