#!/bin/bash
# setup-monitoring.sh
# Guide for setting up Balas.ai observability stack.

set -e

echo "=== Balas.ai Monitoring Setup ==="
echo ""

# ── Vercel Analytics ──────────────────────────────────────────
echo "1. Vercel Analytics"
echo "   Already integrated via @vercel/analytics package."
echo "   Enable in: Vercel Dashboard > Project > Analytics"
echo "   No extra install needed for Vercel-level metrics."
echo ""

# ── Sentry ────────────────────────────────────────────────────
echo "2. Sentry Error Tracking"
echo "   Set in .env:"
echo "   SENTRY_DSN=https://<key>@sentry.io/<project>"
echo ""
echo "   npm install @sentry/nextjs"
echo ""

# ── Datadog Log Drain ────────────────────────────────────────
echo "3. Datadog Log Drain (Vercel)"
echo "   Steps:"
echo "   a. Copy Datadog HTTP intake endpoint:"
echo "      https://http-intake.logs.datadoghq.com/v1/input/<API_KEY>"
echo "   b. Vercel > Project > Settings > Log Drains > Add"
echo "      Domain: http-intake.logs.datadoghq.com"
echo "      Path:   /v1/input/<API_KEY>"
echo "      Port:   443"
echo "      Services: api, frontend, edge"
echo ""

# ── Grafana Loki Log Drain ────────────────────────────────────
echo "4. Grafana Loki Log Drain (Vercel)"
echo "   Steps:"
echo "   a. Get Loki push URL from Grafana Cloud > Logs > Loki > Clients"
echo "      e.g. https://logs-prod-us-east-1.grafana.net/loki/api/v1/push"
echo "   b. Encode credentials: echo -n 'user:token' | base64"
echo "   c. Vercel > Project > Settings > Log Drains > Add"
echo "      Domain: logs-prod-us-east-1.grafana.net"
echo "      Path:   /loki/api/v1/push"
echo "      Port:   443"
echo "      Header: Authorization: Basic <base64>"
echo ""

# ── UptimeRobot ──────────────────────────────────────────────
echo "5. UptimeRobot External Monitoring"
echo "   a. Sign up at https://uptimerobot.com"
echo "   b. Add monitors:"
echo "      - HTTP(s) > https://api.balas.ai/api/health  (1 min interval)"
echo "      - HTTP(s) > https://api.balas.ai/api/ready   (1 min interval)"
echo "   c. Set alert contacts: email, Slack, or PagerDuty webhook"
echo ""

# ── PagerDuty Alerting ───────────────────────────────────────
echo "6. PagerDuty Alerting"
echo "   In UptimeRobot > Alert Contacts > Add Webhook:"
echo "   URL: https://events.pagerduty.com/v2/enqueue"
echo "   Payload:"
echo '   { "routing_key": "<INTEGRATION_KEY>", "event_action": "trigger",'
echo '     "payload": { "summary": "Balas.ai API is down", "source": "uptimerobot", "severity": "critical" } }'
echo ""

echo "=== Setup Complete ==="
echo "Docs: docs/MONITORING_SETUP.md"
echo "Metrics: GET /api/metrics"
echo "Health:  GET /api/health"