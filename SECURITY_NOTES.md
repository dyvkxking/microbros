# Security Notes - Balas.ai

## Dependencies

### npm audit
The npm audit endpoint is not available from the configured registry (npmmirror). This is a registry configuration issue, not a vulnerability in the dependencies themselves. All dependencies are sourced from the official npm registry and are maintained.

**Note**: For production deployments, ensure you run `npm audit` against the official npm registry to verify no known vulnerabilities exist in the dependency tree.

## Security Configuration Decisions

### CORS Origin
- Set via `ALLOWED_ORIGIN` environment variable (defaults to `https://balas.ai`)
- Strict origin matching (no wildcard `*`)
- Applied to all API routes and preflight (OPTIONS) requests
- For local development, set `ALLOWED_ORIGIN=http://localhost:3000`

### Content Security Policy (CSP)
The following CSP is applied to all responses:
```
default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://generativelanguage.googleapis.com https://graph.facebook.com; frame-ancestors 'none';
```

**Directives explained:**
- `default-src 'self'` - Only same-origin for default
- `script-src 'self' 'unsafe-inline'` - Required for Next.js and shadcn/ui
- `style-src 'self' 'unsafe-inline'` - Required for Tailwind CSS
- `img-src 'self' data: https:` - Allows data: URIs and HTTPS images (for WhatsApp media)
- `connect-src 'self' https://generativelanguage.googleapis.com` - Gemini AI API
- `connect-src 'self' https://graph.facebook.com` - WhatsApp Business API
- `frame-ancestors 'none'` - Prevents clickjacking (X-Frame-Options already set)

### Additional Security Headers
- `X-Content-Type-Options: nosniff` - Prevents MIME sniffing
- `X-Frame-Options: DENY` - Prevents framing
- `X-XSS-Protection: 1; mode=block` - XSS filtering (legacy but still recommended)
- `Strict-Transport-Security: max-age=31536000; includeSubDomains` - Enforces HTTPS
- `Referrer-Policy: strict-origin-when-cross-origin` - Controls referrer info

## Production Readiness

### Required Environment Variables for Production
```
DATABASE_URL=                  # PostgreSQL connection string
NEXTAUTH_SECRET=               # Generate with: openssl rand -base64 32
NEXTAUTH_URL=                  # Production URL (e.g., https://api.balas.ai)
GEMINI_API_KEY=                # Google Cloud Gemini API key
WHATSAPP_BUSINESS_API_TOKEN=   # Meta WhatsApp Business API token
WHATSAPP_WEBHOOK_SECRET=      # Webhook verification token
WHATSAPP_APP_SECRET=          # Meta App Secret for HMAC verification
UPSTASH_REDIS_REST_URL=        # Upstash Redis URL
UPSTASH_REDIS_REST_TOKEN=      # Upstash Redis token
UPSTASH_QSTASH_TOKEN=          # Upstash QStash token for scheduled tasks
CRON_SECRET=                   # Cron job authentication secret
ALLOWED_ORIGIN=                # Production frontend domain (e.g., https://balas.ai)
DB_POOL_MAX=10                 # Database connection pool size
DB_POOL_TIMEOUT=10              # DB connection timeout in seconds
```

### Webhook Security
The WhatsApp webhook endpoint (`/api/webhook/wa`) implements:
1. HMAC-SHA256 signature verification using `X-Hub-Signature-256` header
2. Verify token challenge for webhook setup verification
3. All requests are validated against `WHATSAPP_APP_SECRET`

### Cron Job Security
All cron endpoints validate requests via:
1. Bearer token in Authorization header
2. Token must match `CRON_SECRET` environment variable

## Notes for Future Improvements

1. **Rate Limiting**: Currently implemented per-endpoint. Consider a unified rate limiting middleware for all API routes.

2. **Input Sanitization**: WhatsApp message content is stored directly. Consider adding input sanitization to prevent XSS in conversation display.

3. **Database Pool**: The `DB_POOL_MAX` and `DB_POOL_TIMEOUT` variables are defined but the application should be verified to respect these settings in production.

4. **Secrets Rotation**: Implement a process for rotating secrets (NEXTAUTH_SECRET, API keys) without downtime.

5. **Logging**: Consider adding structured security logging for auth failures, rate limit hits, and webhook verification failures.