# Operations Runbook — Balas.ai

## Common Tasks

### Check System Health
```bash
curl https://api.balas.ai/api/health
curl https://api.balas.ai/api/ready
curl https://api.balas.ai/api/metrics
```

### View Recent Logs
```bash
# Check Vercel function logs
vercel logs microbros

# Check errors
vercel logs microbros --filter=error
```

### Restart Services
- Vercel: Auto-restarts on new deployment
- Database: Restart via Neon dashboard

### Scale Resources
- Vercel: Adjust plan in dashboard
- Database: Upgrade Neon tier

## Cron Jobs
| Job | Schedule | Endpoint |
|-----|----------|----------|
| Follow-up reminder | Hourly | POST /api/cron/follow-up?businessId=X |
| Daily recap | 20:00 Indonesia | POST /api/cron/daily-recap?businessId=X |
| AI Insight | 23:59 Indonesia | POST /api/cron/ai-insight?businessId=X |

## Environment Variables
| Variable | Purpose | Where to get |
|----------|---------|-------------|
| DATABASE_URL | PostgreSQL connection | Neon dashboard |
| NEXTAUTH_SECRET | JWT signing | Generate with `openssl rand -base64 32` |
| GEMINI_API_KEY | AI classification | Google Cloud Console |
| WHATSAPP_* | WA integration | Meta Business Console |

## Backup & Restore
```bash
# Backup
./scripts/backup-db.sh

# Restore
./scripts/restore-db.sh backups/balas_ai_YYYYMMDD_HHMMSS.sql.gz
```

## Dependency Updates
```bash
npm audit          # Check for vulnerabilities
npm update         # Update packages
npm run build      # Verify build still works
```