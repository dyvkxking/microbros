# Disaster Recovery Plan — Balas.ai

## Recovery Objectives
| Objective | Target |
|-----------|--------|
| Recovery Time Objective (RTO) | 4 hours |
| Recovery Point Objective (RPO) | 1 hour |
| Backup Retention | 7 days |

## Backup Strategy
- Automated daily backup at 03:00 WIB
- Retention: 7 daily backups
- Storage: Local + optional cloud storage

## Recovery Procedures

### Complete Loss of Database
1. Provision new Neon database
2. Restore from latest backup: `./scripts/restore-db.sh <latest-backup>`
3. Update DATABASE_URL in Vercel environment
4. Verify with `/api/health`

### Loss of Application (Vercel)
1. Vercel auto-deploys from main branch
2. If needed: `vercel deploy --prod`
3. Verify all routes respond

### Data Corruption
1. Identify affected records
2. Restore specific records from backup if possible
3. Otherwise, correct manually

## Failover Considerations
- Database: Neon has built-in HA — no manual action needed
- Application: Vercel Edge handles failover automatically
- WhatsApp: Meta handles routing — monitor via Meta dashboard

## Testing
Test backup restore quarterly:
```bash
./scripts/restore-db.sh backups/balas_ai_latest.sql.gz
# Verify data integrity
```