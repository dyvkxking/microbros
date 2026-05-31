# BalasBro AI Automation Platform

WhatsApp-first AI-powered customer service and order management platform for Indonesian MSMEs. Built with **Next.js 16**, **Supabase**, and **Google Vertex AI (Gemini)**.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · shadcn/ui |
| Database | Supabase PostgreSQL + Prisma ORM |
| Auth | Supabase Auth + @supabase/ssr |
| AI | Google Vertex AI (Gemini) |
| WhatsApp | Twilio WhatsApp Business API |
| Cache/Queue | Upstash Redis + QStash |
| Deploy | Google Cloud Run (Docker) |

## Quick Start

```bash
# 1. Clone & install
npm install

# 2. Configure environment
cp .env .env.local
# Edit .env.local with your API keys

# 3. Run locally
npm run dev
```

## Deployment to Google Cloud Run

### Prerequisites

1. **gcloud CLI** — [Install](https://cloud.google.com/sdk/docs/install) and authenticate:

   ```bash
   gcloud auth login
   gcloud config set project YOUR_GCP_PROJECT_ID
   ```

2. **Enable required APIs**:

   ```bash
   gcloud services enable cloudbuild.googleapis.com run.googleapis.com artifactregistry.googleapis.com
   ```

### Deploy

```bash
# Option A: Interactive (reads .env.prod for defaults)
./scripts/deploy.sh

# Option B: One-liner
./scripts/deploy.sh YOUR_GCP_PROJECT_ID
```

The script will:
- ✅ Build the Docker image via Cloud Build
- ✅ Push to Artifact Registry
- ✅ Create secrets in Secret Manager (if they don't exist)
- ✅ Deploy to Cloud Run in `asia-southeast1`
- ✅ Print the service URL + webhook endpoint

### Environment Variables

Copy `.env.prod.example` → `.env.prod` and fill in values:

```bash
cp .env.prod.example .env.prod
```

- **Public vars** (`.env.prod`): safe to put here, also set via `--set-env-vars`
- **Secrets** (Secret Manager): loaded automatically via `--set-secrets`

### Update NEXTAUTH_URL (after first deploy)

```bash
# Get the Cloud Run service URL
SERVICE_URL=$(gcloud run services describe microbros \
  --region=asia-southeast1 \
  --format="value(status.url)")

# Update NEXTAUTH_URL in Secret Manager
echo -n "https://$(echo $SERVICE_URL | sed 's|https://||')" | \
  gcloud secrets create NEXTAUTH_URL --data-file=- --project=YOUR_PROJECT_ID
```

### WhatsApp Webhook

After deployment, register this URL in **Meta Developer Console**:

```
https://YOUR-SERVICE-URL.run.app/api/webhook/wa
```

## Project Structure

```
app/
├── (app)/           # Authenticated routes (dashboard, conversations, orders, customers, settings)
├── (auth)/          # Public auth routes (login, register)
├── (public)/        # Public marketing pages
└── api/             # API routes (auth, AI, webhooks, metrics, etc.)

prisma/
└── schema.prisma    # Database models (Business, User, Customer, Conversation, etc.)

scripts/
└── deploy.sh        # Cloud Run deployment script
```

## Environment Variables Reference

| Variable | Description | Source |
|----------|-------------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Supabase Dashboard → Settings → API |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase anon key | Supabase Dashboard → Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key | Supabase Dashboard → Settings → API |
| `DATABASE_URL` | PostgreSQL connection string | Supabase Dashboard → Settings → Connection Pooler |
| `GEMINI_API_KEY` | Google Gemini API key | Google Cloud Console → APIs & Services → Credentials |
| `GCP_PROJECT_ID` | GCP project ID | Google Cloud Console |
| `TWILIO_ACCOUNT_SID` | Twilio Account SID | Twilio Console |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token | Twilio Console |
| `TWILIO_WEBHOOK_VERIFY_TOKEN` | Twilio webhook verification token | Generate with `openssl rand -hex 32` |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis URL | Upstash Console |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis token | Upstash Console |
| `UPSTASH_QSTASH_TOKEN` | Upstash QStash token | Upstash Console |
| `NEXTAUTH_SECRET` | NextAuth session secret | Generate with `openssl rand -base64 32` |
| `AUTH_SECRET` | Auth secret (same as NEXTAUTH_SECRET) | Same as above |
| `MFA_SECRET_ENCRYPTION_KEY` | MFA TOTP encryption key | Generate with `openssl rand -hex 32` |
| `PASSWORD_RESET_SECRET` | Password reset token secret | Generate with `openssl rand -hex 32` |
| `SENTRY_DSN` | Sentry error tracking DSN | Sentry Settings → Projects → Keys |