# Rollback Plan — Balas.ai

## When to Rollback
- Build fails in production
- Critical bug discovered in production
- Security vulnerability introduced

## How to Rollback (Vercel)
1. Go to Vercel Dashboard → microbros project
2. Go to Deployments → find last working deployment
3. Click "..." menu → "Promote to Production"
4. Alternatively: use `vercel --force` with previous deployment URL

## Database Rollback
```bash
# Restore from backup
./scripts/restore-db.sh backups/balas_ai_YYYYMMDD_HHMMSS.sql.gz
```

## Hotfix Process
1. Create branch `hotfix/<issue>`
2. Fix the issue
3. Test locally
4. Merge to main → auto-deploy
5. If critical, use Vercel rollback first