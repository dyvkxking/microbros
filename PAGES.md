# Microbros Application Structure

## Pages Overview

This document lists **all pages** in the Microbros application — both existing and planned.

---

## Public Facing Pages (`app/(public)/`)

Marketing/landing pages for visitors (not logged in).

| Route | File | Status |
|-------|------|--------|
| `/` | [app/(public)/page.tsx](app/(public)/page.tsx) | ✅ Existing (moved from root) |
| `/use-cases` | [app/(public)/use-cases/page.tsx](app/(public)/use-cases/page.tsx) | ✅ Existing |
| `/solutions` | [app/(public)/solutions/page.tsx](app/(public)/solutions/page.tsx) | ✅ Existing |
| `/product` | [app/(public)/product/page.tsx](app/(public)/product/page.tsx) | ✅ Existing |
| `/pricing` | [app/(public)/pricing/page.tsx](app/(public)/pricing/page.tsx) | ✅ Existing |
| `/about` | [app/(public)/about/page.tsx](app/(public)/about/page.tsx) | ✅ Existing |
| `/contact` | [app/(public)/contact/page.tsx](app/(public)/contact/page.tsx) | ✅ Existing |

### Public Pages Detail

**Landing Page (`/`)**
- Hero section with product showcase
- Social proof / logo strip
- Key features overview
- How it works (3 steps)
- Testimonials
- CTA section
- Footer

**Use Cases (`/use-cases`)** ← Currently linked from landing page
- Use cases by industry (retail, jasa, dll)
- Problem-solution cards
- Case studies

**Solutions (`/solutions`)**
- Use cases by industry (retail, jasa, dll)
- Problem-solution cards
- Case studies

**Product (`/product`)**
- Feature deep-dive
- Demo video/screenshot gallery
- Integrations
- Security & compliance

**Pricing (`/pricing`)**
- Pricing tables (Free, Pro, Enterprise)
- Feature comparison
- FAQ

**About (`/about`)**
- Company story
- Team
- Mission & values

**Contact (`/contact`)**
- Contact form
- Support channels
- Sales inquiry

---

## Auth Routes (`app/(auth)/`)

| Route | File | Status |
|-------|------|--------|
| `/login` | [app/(auth)/login/page.tsx](app/(auth)/login/page.tsx) | ✅ Existing |
| `/register` | [app/(auth)/register/page.tsx](app/(auth)/register/page.tsx) | ✅ Existing |
| `/forgot-password` | [app/(auth)/forgot-password/page.tsx](app/(auth)/forgot-password/page.tsx) | ⚠️ To build |

---

## App Shell Routes (`app/(app)/`)

Main application for logged-in users.

Layout: [app/(app)/layout.tsx](app/(app)/layout.tsx)

### Dashboard
| Route | File | Status |
|-------|------|--------|
| `/dashboard` | [app/(app)/dashboard/page.tsx](app/(app)/dashboard/page.tsx) | ✅ Existing |

### Conversations
| Route | File | Status |
|-------|------|--------|
| `/conversations` | [app/(app)/conversations/page.tsx](app/(app)/conversations/page.tsx) | ✅ Existing |
| `/conversations/[id]` | [app/(app)/conversations/[id]/page.tsx](app/(app)/conversations/[id]/page.tsx) | ✅ Existing |

### Orders
| Route | File | Status |
|-------|------|--------|
| `/orders` | [app/(app)/orders/page.tsx](app/(app)/orders/page.tsx) | ✅ Existing |
| `/orders/[id]` | [app/(app)/orders/[id]/page.tsx](app/(app)/orders/[id]/page.tsx) | ✅ Existing |

### Customers
| Route | File | Status |
|-------|------|--------|
| `/customers` | [app/(app)/customers/page.tsx](app/(app)/customers/page.tsx) | ✅ Existing |
| `/customers/[id]` | [app/(app)/customers/[id]/page.tsx](app/(app)/customers/[id]/page.tsx) | ✅ Existing |

### Settings
Layout: [app/(app)/settings/layout.tsx](app/(app)/settings/layout.tsx)

| Route | File | Status |
|-------|------|--------|
| `/settings` | [app/(app)/settings/page.tsx](app/(app)/settings/page.tsx) | ✅ Existing |
| `/settings/profile` | (uses `/settings`) | ✅ Existing |
| `/settings/security` | [app/(app)/settings/security/page.tsx](app/(app)/settings/security/page.tsx) | ✅ Existing |
| `/settings/channels` | [app/(app)/settings/channels/page.tsx](app/(app)/settings/channels/page.tsx) | ✅ Existing |
| `/settings/ai` | [app/(app)/settings/ai/page.tsx](app/(app)/settings/ai/page.tsx) | ✅ Existing |
| `/settings/escalation` | [app/(app)/settings/escalation/page.tsx](app/(app)/settings/escalation/page.tsx) | ✅ Existing |
| `/settings/reports` | [app/(app)/settings/reports/page.tsx](app/(app)/settings/reports/page.tsx) | ✅ Existing |
| `/settings/team` | [app/(app)/settings/team/page.tsx](app/(app)/settings/team/page.tsx) | ✅ Existing |
| `/settings/billing` | [app/(app)/settings/billing/page.tsx](app/(app)/settings/billing/page.tsx) | ✅ Existing |

---

## API Routes (`app/api/`)

### Health & Ready
| Route | File |
|-------|------|
| `/api/health` | [app/api/health/route.ts](app/api/health/route.ts) |
| `/api/ready` | [app/api/ready/route.ts](app/api/ready/route.ts) |
| `/api/v1/health` | [app/api/v1/health/route.ts](app/api/v1/health/route.ts) |

### Authentication
| Route | File |
|-------|------|
| `/api/auth/[...nextauth]` | [app/api/auth/[...nextauth]/route.ts](app/api/auth/[...nextauth]/route.ts) |
| `/api/auth/signup` | [app/api/auth/signup/route.ts](app/api/auth/signup/route.ts) |
| `/api/auth/mfa/setup` | [app/api/auth/mfa/setup/route.ts](app/api/auth/mfa/setup/route.ts) |
| `/api/auth/mfa/verify` | [app/api/auth/mfa/verify/route.ts](app/api/auth/mfa/verify/route.ts) |
| `/api/auth/mfa/disable` | [app/api/auth/mfa/disable/route.ts](app/api/auth/mfa/disable/route.ts) |

### AI
| Route | File |
|-------|------|
| `/api/ai/classify` | [app/api/ai/classify/route.ts](app/api/ai/classify/route.ts) |
| `/api/ai/reply` | [app/api/ai/reply/route.ts](app/api/ai/reply/route.ts) |
| `/api/ai/escalate` | [app/api/ai/escalate/route.ts](app/api/ai/escalate/route.ts) |
| `/api/ai/extract-order` | [app/api/ai/extract-order/route.ts](app/api/ai/extract-order/route.ts) |

### Conversations
| Route | File |
|-------|------|
| `/api/conversations` | [app/api/conversations/route.ts](app/api/conversations/route.ts) |
| `/api/conversations/[id]` | [app/api/conversations/[id]/route.ts](app/api/conversations/[id]/route.ts) |
| `/api/conversations/[id]/messages` | [app/api/conversations/[id]/messages/route.ts](app/api/conversations/[id]/messages/route.ts) |
| `/api/conversations/[id]/escalate` | [app/api/conversations/[id]/escalate/route.ts](app/api/conversations/[id]/escalate/route.ts) |

### Messages
| Route | File |
|-------|------|
| `/api/messages` | [app/api/messages/route.ts](app/api/messages/route.ts) |

### Orders
| Route | File |
|-------|------|
| `/api/orders` | [app/api/orders/route.ts](app/api/orders/route.ts) |
| `/api/orders/[id]` | [app/api/orders/[id]/route.ts](app/api/orders/[id]/route.ts) |
| `/api/orders/export` | [app/api/orders/export/route.ts](app/api/orders/export/route.ts) |

### Customers
| Route | File |
|-------|------|
| `/api/customers` | [app/api/customers/route.ts](app/api/customers/route.ts) |
| `/api/customers/[id]` | [app/api/customers/[id]/route.ts](app/api/customers/[id]/route.ts) |

### Tenant
| Route | File |
|-------|------|
| `/api/tenant` | [app/api/tenant/route.ts](app/api/tenant/route.ts) |
| `/api/tenant/team` | [app/api/tenant/team/route.ts](app/api/tenant/team/route.ts) |
| `/api/tenant/team/[userId]` | [app/api/tenant/team/[userId]/route.ts](app/api/tenant/team/[userId]/route.ts) |

### Webhooks
| Route | File |
|-------|------|
| `/api/webhook/wa` | [app/api/webhook/wa/route.ts](app/api/webhook/wa/route.ts) |
| `/api/webhook/wa/connect` | [app/api/webhook/wa/connect/route.ts](app/api/webhook/wa/connect/route.ts) |
| `/api/webhook/wa/status` | [app/api/webhook/wa/status/route.ts](app/api/webhook/wa/status/route.ts) |

### Cron Jobs
| Route | File |
|-------|------|
| `/api/cron/ai-insight` | [app/api/cron/ai-insight/route.ts](app/api/cron/ai-insight/route.ts) |
| `/api/cron/daily-recap` | [app/api/cron/daily-recap/route.ts](app/api/cron/daily-recap/route.ts) |
| `/api/cron/follow-up` | [app/api/cron/follow-up/route.ts](app/api/cron/follow-up/route.ts) |

### Metrics
| Route | File |
|-------|------|
| `/api/metrics` | [app/api/metrics/route.ts](app/api/metrics/route.ts) |

### Owner Command
| Route | File |
|-------|------|
| `/api/owner/command` | [app/api/owner/command/route.ts](app/api/owner/command/route.ts) |

---

## Components (`components/`)

### Layout Components
| Component | File |
|-----------|------|
| App Shell | [components/layout/app-shell.tsx](components/layout/app-shell.tsx) |
| Sidebar | [components/layout/sidebar.tsx](components/layout/sidebar.tsx) |
| Top Bar | [components/layout/top-bar.tsx](components/layout/top-bar.tsx) |
| Bottom Tab Bar | [components/layout/bottom-tab-bar.tsx](components/layout/bottom-tab-bar.tsx) |

### UI Components
| Component | File |
|-----------|------|
| Alert | [components/ui/alert.tsx](components/ui/alert.tsx) |
| Avatar | [components/ui/avatar.tsx](components/ui/avatar.tsx) |
| Badge | [components/ui/badge.tsx](components/ui/badge.tsx) |
| Button | [components/ui/button.tsx](components/ui/button.tsx) |
| Card | [components/ui/card.tsx](components/ui/card.tsx) |
| Dialog | [components/ui/dialog.tsx](components/ui/dialog.tsx) |
| Dropdown Menu | [components/ui/dropdown-menu.tsx](components/ui/dropdown-menu.tsx) |
| Input | [components/ui/input.tsx](components/ui/input.tsx) |
| Label | [components/ui/label.tsx](components/ui/label.tsx) |
| Popover | [components/ui/popover.tsx](components/ui/popover.tsx) |
| Separator | [components/ui/separator.tsx](components/ui/separator.tsx) |
| Skeleton | [components/ui/skeleton.tsx](components/ui/skeleton.tsx) |
| Sonner (toast) | [components/ui/sonner.tsx](components/ui/sonner.tsx) |
| Table | [components/ui/table.tsx](components/ui/table.tsx) |

### Conversation Components
| Component | File |
|-----------|------|
| AI Reply Panel | [components/conversation/ai-reply-panel.tsx](components/conversation/ai-reply-panel.tsx) |
| Chat Panel | [components/conversation/chat-panel.tsx](components/conversation/chat-panel.tsx) |
| List Item | [components/conversation/list-item.tsx](components/conversation/list-item.tsx) |

### Order Components
| Component | File |
|-----------|------|
| Detail Panel | [components/order/detail-panel.tsx](components/order/detail-panel.tsx) |
| List Item | [components/order/list-item.tsx](components/order/list-item.tsx) |
| Preview Panel | [components/order/preview-panel.tsx](components/order/preview-panel.tsx) |

### Settings Components
| Component | File |
|-----------|------|
| MFA Setup Card | [components/settings/mfa-setup-card.tsx](components/settings/mfa-setup-card.tsx) |
| WhatsApp Status | [components/settings/whatsapp-status.tsx](components/settings/whatsapp-status.tsx) |

### Shared Components
| Component | File |
|-----------|------|
| Activity Feed | [components/shared/activity-feed.tsx](components/shared/activity-feed.tsx) |

### Public Page Components (to create)
| Component | File |
|-----------|------|
| Navbar | [components/public/navbar.tsx](components/public/navbar.tsx) |
| Footer | [components/public/footer.tsx](components/public/footer.tsx) |
| Hero | [components/public/hero.tsx](components/public/hero.tsx) |
| Feature Card | [components/public/feature-card.tsx](components/public/feature-card.tsx) |
| Testimonial Card | [components/public/testimonial-card.tsx](components/public/testimonial-card.tsx) |
| Pricing Table | [components/public/pricing-table.tsx](components/public/pricing-table.tsx) |
| FAQ Accordion | [components/public/faq-accordion.tsx](components/public/faq-accordion.tsx) |
| CTA Section | [components/public/cta-section.tsx](components/public/cta-section.tsx) |
| Logo Strip | [components/public/logo-strip.tsx](components/public/logo-strip.tsx) |

---

## Directory Structure

```
microbros/
├── app/
│   ├── (public)/                  ✅ All built
│   │   ├── about/page.tsx
│   │   ├── contact/page.tsx
│   │   ├── how-it-works/page.tsx
│   │   ├── page.tsx
│   │   ├── pricing/page.tsx
│   │   ├── product/page.tsx
│   │   ├── solutions/page.tsx
│   │   └── use-cases/page.tsx
│   ├── (app)/                    ✅ Existing
│   │   ├── conversations/
│   │   │   ├── [id]/page.tsx
│   │   │   └── page.tsx
│   │   ├── customers/
│   │   │   ├── [id]/page.tsx
│   │   │   └── page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── orders/
│   │   │   ├── [id]/page.tsx
│   │   │   └── page.tsx
│   │   └── settings/
│   │       ├── ai/page.tsx
│   │       ├── billing/page.tsx
│   │       ├── channels/page.tsx
│   │       ├── escalation/page.tsx
│   │       ├── layout.tsx
│   │       ├── page.tsx
│   │       ├── reports/page.tsx
│   │       ├── security/page.tsx
│   │       └── team/page.tsx
│   ├── (auth)/                   ✅ Existing
│   │   ├── forgot-password/page.tsx
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── api/                      ✅ Existing
│   │   └── ... (27 routes)
│   └── layout.tsx
├── components/
│   ├── public/                   ⚠️ To create (shared components)
│   │   ├── navbar.tsx
│   │   ├── footer.tsx
│   │   └── ...
│   ├── ui/                      ✅ Existing (14 components)
│   ├── layout/                   ✅ Existing (4 components)
│   ├── conversation/             ✅ Existing (3 components)
│   ├── order/                    ✅ Existing (3 components)
│   └── settings/                 ✅ Existing (2 components)
└── ...
```

---

### API Routes: 27 (all ✅ existing)

### Components

| Category | Count |
|----------|-------|
| UI Components | 14 |
| Layout Components | 4 |
| Feature Components | 9 |
| Public Components | 0 (not yet created — using inline styles) |
| **Total** | **27** |

---

## Priority Order for Building

All pages have been built! ✅

---

## Current Broken Links

| Link | Target | Status |
|------|--------|--------|
| Landing page | `/use-cases` | ✅ Now exists |
| Dashboard | `/settings/reports` | ✅ Exists |
| Settings nav | All 9 items | ✅ All exist |
| Login page | `/forgot-password` | ✅ Now exists |