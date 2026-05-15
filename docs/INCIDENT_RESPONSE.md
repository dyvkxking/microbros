# Incident Response Plan — Balas.ai

## Severity Levels
| Level | Description | Response Time |
|-------|-------------|---------------|
| P1 | Complete outage, data breach | 15 minutes |
| P2 | Major feature broken, security issue | 1 hour |
| P3 | Minor feature broken, degraded performance | 4 hours |
| P4 | Minor issue, cosmetic | Next business day |

## Incident Response Steps

### 1. Detect & Triage
- Monitor: /api/health, /api/metrics
- Alerts: Check Vercel error monitoring
- Severity: Assign based on table above

### 2. Contain
```bash
# If deployment caused it — rollback immediately
vercel rollback <deployment-url>

# If database issue — check Neon status
# If WA API issue — check Meta status page
```

### 3. Investigate
- Check logs: `vercel logs microbros --since=1h`
- Check metrics: `curl api.balas.ai/api/metrics`
- Identify root cause

### 4. Resolve
- Deploy fix or rollback
- Test recovery

### 5. Post-Incident
- Document in incident report
- Schedule post-mortem within 48h
- Implement fix to prevent recurrence

## Escalation Contacts
- Primary: Owner (via WA)
- Secondary: Development team

## Communication Template
```
Subject: [P1/P2/P3/P4] Balas.ai - <Brief Description>

Status: Investigating / Identified / Resolving / Resolved

Impact: <What is affected>

Current Actions: <What we are doing>

Next Update: <Time>
```