# Monitoring Setup

Balas.ai uses Vercel's built-in observability with external log drains for Datadog/Grafana Loki, and external uptime monitoring for production alerting.

## Log Drains

Vercel log drains forward all runtime logs (function logs, edge logs, events) to an HTTP endpoint you control, in JSON format.

### Datadog

1. In Datadog, go to **Logs > Pipelines > Add Pipeline**.
2. Create an HTTP intake pipeline and copy the **Intake endpoint URL** (e.g. `https://http-intake.logs.datadoghq.com/v1/input/<API_KEY>`).
3. In Vercel, go to **Project Settings > Log Drains**.
4. Click **Add Log Drain**:
   - **Domain**: `http-intake.logs.datadoghq.com`
   - **Path**: `/v1/input/<API_KEY>`
   - **Port**: `443`
   - **Token**: leave empty (key is in path)
   - **Services**: select all (`api`, `frontend`, `edge`)
5. Save. Logs will appear in Datadog under the source `vercel`.

### Grafana Loki

1. In Grafana Cloud, go to **Logs > Loki > Configuration > Agents**.
2. Add a new client pointing to your Loki endpoint + basic auth credentials.
3. In Vercel, add a log drain pointing to your Loki ingest URL:
   - **Domain**: your Loki hostname (e.g. `logs-prod-us-east-1.grafana.net`)
   - **Path**: `/loki/api/v1/push`
   - **Port**: `443`
   - **Header**: `Authorization: Basic <base64Credentials>`
4. Use label matching in Loki to filter by `service=balas-ai`.

## Uptime Monitoring

Use an external pinger to monitor the `/api/health` endpoint. Vercel's built-in monitoring only covers Vercel infrastructure; an external monitor catches application-level issues (AI API failures, DB connection pool exhaustion).

### UptimeRobot

1. Sign up at [uptimerobot.com](https://uptimerobot.com).
2. Add a monitor:
   - **Monitor Type**: `HTTP(s)`
   - **Friendly Name**: `Balas.ai API`
   - **URL**: `https://api.balas.ai/api/health`
   - **Monitoring Interval**: 1 minute
3. Create a second monitor for the readiness endpoint:
   - **URL**: `https://api.balas.ai/api/ready`
4. Set up alerting channels (email, Slack, PagerDuty) in the **Alert Contacts** section.

### Checkly

[Checkly](https://www.checkly.dev) offers browser checks and API checks with Grafana/PagerDuty integration.

```
# Checkly API check config (checklyhq.com/docs/api-checks/)
POST /api/health
Authorization: Bearer <none — public endpoint>
Status expected: 200
```

## Alerting

### PagerDuty

1. In PagerDuty, go to **Services > Add Service**.
2. Name it `Balas.ai API` and assign an escalation policy.
3. In UptimeRobot or Checkly, add a **Webhook** alert:
   - URL: `https://events.pagerduty.com/v2/enqueue`
   - Payload (UptimeRobot format):
     ```json
     {
       "routing_key": "<YOUR_PAGERDUTY_INTEGRATION_KEY>",
       "event_action": "trigger",
       "payload": {
         "summary": "Balas.ai API is down",
         "source": "uptimerobot",
         "severity": "critical"
       }
     }
     ```

### OpsGenie

In OpsGenie, create an **API Integration** and use the webhook URL in UptimeRobot/Checkly similar to PagerDuty above.

## Vercel Analytics

Vercel Analytics (built-in) tracks Core Web Vitals, visitor counts, and performance distribution. Enable it in **Project Settings > Analytics**. Data appears in the Vercel dashboard under the **Analytics** tab.

## Metrics Endpoint

`GET /api/metrics` exposes application-level metrics in Prometheus-compatible format:

```json
{
  "metrics": {
    "http_requests_total": { "value": "1", "labels": { "status": "healthy" } },
    "process_uptime_seconds": { "value": "86400" },
    "uptime_percent": { "value": "99.95" },
    "consecutive_failures": { "value": "0" },
    "database_connected": { "value": "1" },
    "database_pool_status": { "value": "ok" }
  },
  "summary": { ... },
  "timestamp": "2026-05-15T00:00:00.000Z"
}
```

Scrape this endpoint with a Prometheus server (via Datadog or Grafana Agent) to build dashboards and alerts on:
- `uptime_percent < 99` triggers warning
- `consecutive_failures >= 5` triggers PagerDuty incident
- `database_connected == 0` triggers immediate alert