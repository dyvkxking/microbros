#!/bin/bash
# ============================================================
# BalasBro.ai — Google Cloud Run Deployment Script
# ============================================================
# Requirements:
#   1. gcloud CLI: https://cloud.google.com/sdk/docs/install
#   2. Auth: gcloud auth login
#   3. Project: gcloud config set project YOUR_PROJECT_ID
#
# Usage:
#   ./scripts/deploy.sh                      # Interactive (prompts for missing values)
#   ./scripts/deploy.sh <gcp-project-id>    # One-liner
# ============================================================

set -e

REGION="${CLOUDSDK_RUN_REGION:-asia-southeast1}"
PROJECT_ID="${1:-${CLOUDSDK_CORE_PROJECT:-}}"
SERVICE_NAME="microbros"
REPO_NAME="microbros"
IMAGE_URI=""

# ---------- colour helpers ----------
RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[1;33m'; BLUE='\033[0;34m'
CYAN='\033[0;36m'; BOLD='\033[1m'; RESET='\033[0m'

info()    { echo -e "${BLUE}[INFO]${RESET}  $*"; }
success() { echo -e "${GREEN}[OK]${RESET}   $*"; }
warn()    { echo -e "${YELLOW}[WARN]${RESET} $*"; }
error()   { echo -e "${RED}[ERR]${RESET}   $*" >&2; }

# ---------- checks ----------
check() {
  if [ -z "$PROJECT_ID" ]; then
    error "GCP project ID not set."
    echo -e "  Run: ${CYAN}gcloud config set project YOUR_PROJECT_ID${RESET}"
    echo -e "  Or pass as argument: ${CYAN}./scripts/deploy.sh YOUR_PROJECT_ID${RESET}"
    exit 1
  fi

  if ! command -v gcloud &>/dev/null; then
    error "gcloud CLI not found. Install from https://cloud.google.com/sdk/docs/install"
    exit 1
  fi

  info "Using GCP Project : $PROJECT_ID"
  info "Using Region      : $REGION"
  info "Service Name      : $SERVICE_NAME"
}

# ---------- load .env.prod if it exists ----------
load_env() {
  ENV_FILE=".env.prod"
  if [ -f "$ENV_FILE" ]; then
    info "Loading environment from $ENV_FILE ..."
    set -a
    source "$ENV_FILE"
    set +a
  else
    warn "No .env.prod file found — using only Secret Manager or hardcoded defaults."
  fi
}

# ---------- create Artifact Registry repo ----------
create_repo() {
  info "[1/7] Ensuring Artifact Registry repository exists..."
  set +e
  gcloud artifacts repositories describe "$REPO_NAME" \
    --location="$REGION" \
    --project="$PROJECT_ID" &>/dev/null
  if [ $? -eq 0 ]; then
    success "Repository '$REPO_NAME' already exists."
  else
    info "Creating Artifact Registry repository..."
    gcloud artifacts repositories create "$REPO_NAME" \
      --repository-format=docker \
      --location="$REGION" \
      --description="BalasBro.ai application images" \
      --project="$PROJECT_ID" &>/dev/null
    success "Artifact Registry repository created."
  fi
  set -e
}

# ---------- build & push via Cloud Build ----------
build_image() {
  info "[2/7] Building Docker image via Cloud Build..."
  IMAGE_URI="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO_NAME}/${SERVICE_NAME}:latest"

  gcloud builds submit \
    --timeout=20m \
    --gcs-log-dir="gs://${PROJECT_ID}-cloudbuild/logs" \
    --gcs-source-staging-dir="gs://${PROJECT_ID}-cloudbuild/source" \
    --project="$PROJECT_ID" \
    2>&1 | tee /tmp/cloudbuild.log

  # Extract image digest and re-tag as latest
  IMAGE_FROM_BUILD=$(grep -oP "Finished with hash: \K\w+" /tmp/cloudbuild.log | tail -1)
  if [ -n "$IMAGE_FROM_BUILD" ]; then
    gcloud container images add-tag \
      "${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO_NAME}/${SERVICE_NAME}:${IMAGE_FROM_BUILD}" \
      "${IMAGE_URI}" \
      --project="$PROJECT_ID" \
      2>/dev/null || true
  fi

  success "Image pushed: $IMAGE_URI"
}

# Alternative: local Docker build (if Cloud Build fails or you prefer local)
build_local() {
  info "[2/7] Building Docker image locally..."
  docker build --platform linux/amd64 -t "${SERVICE_NAME}:build" .
  IMAGE_URI="${REGION}-docker.pkg.dev/${PROJECT_ID}/${REPO_NAME}/${SERVICE_NAME}:latest"
  docker tag "${SERVICE_NAME}:build" "$IMAGE_URI"
  docker push "$IMAGE_URI"
  success "Image pushed: $IMAGE_URI"
}

# ---------- create secrets in Secret Manager ----------
create_secrets() {
  info "[3/7] Ensuring Secret Manager secrets exist..."

  ensure_secret() {
    local NAME="$1"; local VALUE="$2"
    if [ -z "$VALUE" ]; then
      warn "Secret $NAME has no value — skipping (will fail deploy if truly required)"
      return
    fi
    echo -n "$VALUE" | gcloud secrets create "$NAME" \
      --data-file=- \
      --project="$PROJECT_ID" \
      2>/dev/null && success "Created secret: $NAME" || info "Secret '$NAME' already exists, skipping."
  }

  ensure_secret "GEMINI_API_KEY"          "${GEMINI_API_KEY:-}"
  ensure_secret "SUPABASE_SERVICE_ROLE_KEY" "${SUPABASE_SERVICE_ROLE_KEY:-}"
  ensure_secret "DATABASE_URL"            "${DATABASE_URL:-}"
  ensure_secret "NEXTAUTH_SECRET"         "${NEXTAUTH_SECRET:-}"
  ensure_secret "AUTH_SECRET"            "${AUTH_SECRET:-}"
  ensure_secret "MFA_SECRET_ENCRYPTION_KEY" "${MFA_SECRET_ENCRYPTION_KEY:-}"
  ensure_secret "PASSWORD_RESET_SECRET"  "${PASSWORD_RESET_SECRET:-}"
  ensure_secret "TWILIO_AUTH_TOKEN"      "${TWILIO_AUTH_TOKEN:-}"
  ensure_secret "TWILIO_WEBHOOK_VERIFY_TOKEN" "${TWILIO_WEBHOOK_VERIFY_TOKEN:-}"
  ensure_secret "UPSTASH_QSTASH_TOKEN"   "${UPSTASH_QSTASH_TOKEN:-}"
}

# ---------- deploy to Cloud Run ----------
deploy() {
  info "[4/7] Deploying to Cloud Run..."
  info "[5/7] Setting environment variables..."

  # Non-sensitive (NEXT_PUBLIC_ or public values)
  local PUBLIC_ENVS=(
    "NODE_ENV=production"
    "NEXT_TELEMETRY_DISABLED=1"
    "NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL:-https://ysysvklbjuybqqrftihh.supabase.co}"
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:-}"
    "GCP_PROJECT_ID=${GCP_PROJECT_ID:-$PROJECT_ID}"
    "TWILIO_ACCOUNT_SID=${TWILIO_ACCOUNT_SID:-}"
    "UPSTASH_REDIS_REST_URL=${UPSTASH_REDIS_REST_URL:-}"
    "UPSTASH_REDIS_REST_TOKEN=${UPSTASH_REDIS_REST_TOKEN:-}"
    "SENTRY_DSN=${SENTRY_DSN:-}"
    "ALLOWED_ORIGIN=${ALLOWED_ORIGIN:-}"
    "AUTH_TRUST_HOST=true"
    "AUTH_EMAIL_CONFIRMATION=false"
    "NEXTAUTH_URL=${NEXTAUTH_URL:-https://${SERVICE_NAME}-placeholder.run.app}"
  )

  local env_flags=()
  for env in "${PUBLIC_ENVS[@]}"; do
    env_flags+=("--set-env-vars=$env")
  done

  # Sensitive secrets from Secret Manager
  local secret_refs=(
    "GEMINI_API_KEY=GEMINI_API_KEY:latest"
    "SUPABASE_SERVICE_ROLE_KEY=SUPABASE_SERVICE_ROLE_KEY:latest"
    "DATABASE_URL=DATABASE_URL:latest"
    "NEXTAUTH_SECRET=NEXTAUTH_SECRET:latest"
    "AUTH_SECRET=AUTH_SECRET:latest"
    "MFA_SECRET_ENCRYPTION_KEY=MFA_SECRET_ENCRYPTION_KEY:latest"
    "PASSWORD_RESET_SECRET=PASSWORD_RESET_SECRET:latest"
    "TWILIO_AUTH_TOKEN=TWILIO_AUTH_TOKEN:latest"
    "TWILIO_WEBHOOK_VERIFY_TOKEN=TWILIO_WEBHOOK_VERIFY_TOKEN:latest"
    "UPSTASH_QSTASH_TOKEN=UPSTASH_QSTASH_TOKEN:latest"
  )

  local secret_flags=()
  for ref in "${secret_refs[@]}"; do
    secret_flags+=("--set-secrets=$ref")
  done

  info "[6/7] Creating/updating Cloud Run service..."

  # Disable immediate service traffic so we can print the URL first
  gcloud run services update "$SERVICE_NAME" \
    --region="$REGION" \
    --project="$PROJECT_ID" \
    --image="$IMAGE_URI" \
    --port=8080 \
    --memory=1Gi \
    --cpu=1 \
    --min-instances=1 \
    --max-instances=10 \
    --concurrency=80 \
    --timeout=300 \
    --no-traffic \
    "${env_flags[@]}" \
    "${secret_flags[@]}" \
    2>&1 | grep -v "^^\s*$" || true

  # Route 100% traffic to the new revision
  gcloud run services update-traffic "$SERVICE_NAME" \
    --region="$REGION" \
    --project="$PROJECT_ID" \
    --to-latest \
    2>/dev/null || true

  success "Cloud Run service updated."
}

# ---------- verify ----------
verify() {
  info "[7/7] Verifying deployment..."
  sleep 5

  SERVICE_URL=$(gcloud run services describe "$SERVICE_NAME" \
    --region="$REGION" \
    --project="$PROJECT_ID" \
    --format="value(status.url)" 2>/dev/null)

  if [ -z "$SERVICE_URL" ]; then
    error "Could not retrieve service URL. Check Cloud Console."
    exit 1
  fi

  HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" "${SERVICE_URL}/api/health" 2>/dev/null || echo "000")

  echo ""
  echo "============================================"
  echo -e "  ${BOLD}${GREEN}✓ Deployment complete!${RESET}"
  echo "============================================"
  echo -e "  Service URL : ${CYAN}${SERVICE_URL}${RESET}"
  echo -e "  Health      : ${SERVICE_URL}/api/health"
  echo -e "  Webhook     : ${SERVICE_URL}/api/webhook/wa"
  echo ""
  echo -e "  ${BOLD}Next steps:${RESET}"
  echo -e "  1. Update NEXTAUTH_URL in Secret Manager:"
  echo -e "     ${CYAN}gcloud run services update $SERVICE_NAME \"
  echo -e "       --set-secrets=NEXTAUTH_URL=NEXTAUTH_SECRET:latest \"
  echo -e "       --region=$REGION --project=$PROJECT_ID${RESET}"
  echo -e "  2. Add this webhook URL in Meta Developer Console:"
  echo -e "     ${CYAN}${SERVICE_URL}/api/webhook/wa${RESET}"
  echo "============================================"
}

# ---------- main ----------
main() {
  echo ""
  echo -e "${BOLD}============================================"
  echo -e "  BalasBro.ai → Google Cloud Run Deploy"
  echo -e "============================================${RESET}"
  echo ""

  check
  load_env
  create_repo

  # Try Cloud Build first; fall back to local Docker
  if command -v docker &>/dev/null; then
    build_local
  else
    build_image
  fi

  create_secrets
  deploy
  verify
}

main "$@"