# Deployment Guide — Balas.ai

## Prerequisites
- Node.js 20+
- PostgreSQL database (Neon recommended for v1)
- Vercel account

## Environment Variables
See .env.example for all required variables.

## Deploy to Vercel
```bash
npm install -g vercel
vercel
```

## Health Check
After deployment, verify:
- GET /api/health → 200
- GET /api/ready → 200