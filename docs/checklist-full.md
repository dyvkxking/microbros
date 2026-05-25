# BalasBro.ai — Full MVP Implementation Checklist

> Complete checklist for the BalasBro.ai MVP. Frontend dev and backend dev should each own their sections.
> Check off `[x]` as you go. Every item must pass before merge to production.

---

## TABLE OF CONTENTS

1. [Project Setup & Tooling](#1-project-setup--tooling)
2. [Authentication & Authorization](#2-authentication--authorization)
3. [Database & Prisma Schema](#3-database--prisma-schema)
4. [Frontend — Pages & Routing](#4-frontend--pages--routing)
5. [Frontend — Components](#5-frontend--components)
6. [Frontend — Design System & UX](#6-frontend--design-system--ux)
7. [Frontend — State & Data Fetching](#7-frontend--state--data-fetching)
8. [Frontend — Forms & Validation](#8-frontend--forms--validation)
9. [Frontend — Integration Points](#9-frontend--integration-points)
10. [Backend — Core API Routes](#10-backend--core-api-routes)
11. [Backend — WhatsApp Integration](#11-backend--whatsapp-integration)
12. [Backend — AI Pipeline](#12-backend--ai-pipeline)
13. [Backend — Team & Tenant Management](#13-backend--team--tenant-management)
14. [Rate Limiting & Error Handling](#14-rate-limiting--error-handling)
15. [Security](#15-security)
16. [Performance](#16-performance)
17. [Testing](#17-testing)
18. [Documentation](#18-documentation)
19. [Deploy Checklist](#19-deploy-checklist)
20. [Pre-Launch QA](#20-pre-launch-qa)

---

## 1. PROJECT SETUP & TOOLING

### Repository & Version Control
- [ ] Git repo initialized with `main` and `feature/ui` branches
- [ ] `.gitignore` ignores `.env`, `.next/`, `node_modules/`, `*.log`
- [ ] Commit history is clean (no secrets committed)
- [ ] `.env.example` exists with all required env var names (no values)
- [ ] `CLAUDE.md` exists at project root with architecture overview
- [ ] `AGENTS.md` exists noting Next.js 16 breaking changes
- [ ] Branch protection on `main` (require PR, require review)

### Dependencies — Root
- [ ] `package.json` has all required dependencies with correct versions
- [ ] `next` ^16.x with React 19
- [ ] `typescript` ^5.x
- [ ] `tailwindcss` ^4.x
- [ ] `prisma` with `@prisma/client`
- [ ] `next-auth` v5 beta (`@auth/prisma-adapter`)
- [ ] `swr` for data fetching
- [ ] `zod` for schema validation
- [ ] `lucide-react` for icons
- [ ] `@google-cloud/vertexai` for Gemini
- [ ] `bcryptjs` for password hashing
- [ ] `@upstash/ratelimit` + `@upstash/redis` for rate limiting

### Dependencies — Frontend
- [ ] `shadcn/ui` (Base UI) installed with `npx shadcn@latest init`
- [ ] Required shadcn components added: `button`, `input`, `badge`, `avatar`, `skeleton`, `switch`, `dialog`, `select`, `label`, `tabs`, `dropdown-menu`, `separator`
- [ ] `next/font` configured for Instrument Serif + Inter
- [ ] `clsx` and `tailwind-merge` installed for class merging

### Dev Environment
- [ ] `.env.local` created with all required env vars for local dev
- [ ] `npm run dev` starts without errors
- [ ] `npm run build` completes successfully (no TypeScript errors)
- [ ] `npx tsc --noEmit` passes with no errors
- [ ] Database migrations run: `npx prisma migrate dev`
- [ ] Prisma client generated: `npx prisma generate`
- [ ] WhatsApp dev webhook pointing to local (ngrok or similar)

### IDE & Editor Setup
- [ ] VS Code workspace settings configured (format on save, path mapping)
- [ ] ESLint config with TypeScript rules enabled
- [ ] Prettier config with consistent formatting (single quotes, trailing commas)
- [ ] Git hooks configured (pre-commit lint check, pre-push type check)

---

## 2. AUTHENTICATION & AUTHORIZATION

### NextAuth v5 Setup
- [ ] `auth.ts` configured at project root with Prisma adapter
- [ ] Providers: Credentials (email + password)
- [ ] Session strategy: JWT with custom payload including `businessId` and `role`
- [ ] `NEXTAUTH_SECRET` set in environment (min 32 chars)
- [ ] `NEXTAUTH_URL` set correctly (including protocol and port)
- [ ] Session available via `getServerSession` on server components
- [ ] Session available via `useSession` on client components
- [ ] `getSession()` helper usable in API routes

### Login Flow
- [ ] `/login` page renders login form (email + password)
- [ ] Form submits to NextAuth's `/api/auth/signin/credentials`
- [ ] Invalid credentials return clear error message (no "invalid" detail)
- [ ] Successful login redirects to `/dashboard`
- [ ] Unauthenticated users redirected to `/login`
- [ ] "Remember me" checkbox functions (session duration)
- [ ] Login rate limited (prevent brute force)

### Registration Flow
- [ ] `/register` page renders registration form (name, email, password, business name)
- [ ] Validation: email format, password min 8 chars, business name required
- [ ] Creates `Business` record first
- [ ] Creates `User` record with `role: "owner"` linked to business
- [ ] Hashes password with bcrypt before storing
- [ ] Auto-logs in after registration
- [ ] Redirects to `/dashboard` after successful registration

### Multi-Tenancy
- [ ] Every session has `user.businessId` populated
- [ ] Every API route extracts `businessId` from session
- [ ] All Prisma queries scoped to `businessId`
- [ ] User cannot access data from other businesses
- [ ] Business ID exposed in session but not forgeable (server-side only)

### Role-Based Access
- [ ] Roles: `owner`, `admin`, `member`
- [ ] Owner can: manage team, manage billing, all CRUD on business data
- [ ] Admin can: manage customers, orders, conversations, view team
- [ ] Member can: view conversations, reply to messages, view orders
- [ ] UI hides/disables features user doesn't have access to
- [ ] API returns 403 if user tries to access beyond their role

### MFA (Multi-Factor Authentication)
- [ ] `GET /api/auth/mfa/setup` generates TOTP secret, returns QR code URL
- [ ] QR code scannable by Google Authenticator / Authy
- [ ] `POST /api/auth/mfa/verify` validates TOTP code (6-digit)
- [ ] MFA secret stored encrypted in DB
- [ ] `POST /api/auth/mfa/disable` requires valid TOTP to disable
- [ ] After MFA enabled, login requires TOTP code
- [ ] MFA settings page shows enabled/disabled status
- [ ] Recovery codes generated and displayed on MFA setup (downloadable)
- [ ] Recovery codes hashed before storage

### Password Security
- [ ] Passwords hashed with bcrypt (cost factor >= 12)
- [ ] Passwords never logged or returned in API responses
- [ ] "Change password" flow with current password verification
- [ ] "Forgot password" flow sends reset email (token-based, expiring)
- [ ] Password reset token single-use and expires after 1 hour

### Session Management
- [ ] Sessions expire after 30 days of inactivity
- [ ] "Log out all devices" option in security settings
- [ ] Active session list shown in security settings
- [ ] Sessions invalidated on password change
- [ ] `CSRF` token generated for all state-changing forms

---

## 3. DATABASE & PRISMA SCHEMA

### Prisma Client Setup
- [ ] `lib/prisma.ts` exports singleton Prisma client
- [ ] Prisma client uses connection pool (Neon PostgreSQL)
- [ ] `prisma generate` runs without errors after schema changes
- [ ] All Prisma queries use proper typing (no `any` casts)

### Schema: Business
```prisma
model Business {
  id        String   @id @default(cuid())
  name      String
  plan      String   @default("free")
  logo      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  users     User[]
  customers Customer[]
  conversations Conversation[]
  orders    Order[]
  products  Product[]
  aiConfig  AIAutoReplyConfig?
  escalationRules EscalationRule[]
  dailySummaries DailySummary[]
}
```
- [ ] Business model exists with all fields
- [ ] Index on `businessId` for all related models

### Schema: User
```prisma
model User {
  id           String    @id @default(cuid())
  email        String    @unique
  password     String    // hashed
  name         String?
  role         String    @default("member") // owner, admin, member
  businessId   String
  business     Business  @relation(fields: [businessId], references: [id])
  mfaSecret    String?
  mfaEnabled   Boolean   @default(false)
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}
```
- [ ] User model exists with all fields
- [ ] Index on `email` (unique)
- [ ] Index on `businessId`
- [ ] Password field stores bcrypt hash, never plaintext

### Schema: WhatsAppAccount
```prisma
model WhatsAppAccount {
  id             String   @id @default(cuid())
  businessId     String
  business       Business @relation(fields: [businessId], references: [id])
  name           String
  phoneNumberId  String   // WhatsApp Phone Number ID
  waBusinessAcct String   // WhatsApp Business Account ID
  accessToken    String   // Meta access token
  webhookSecret  String?
  createdAt      DateTime @default(now())
  updatedAt      DateTime @updatedAt
  conversations  Conversation[]
}
```
- [ ] WhatsAppAccount model exists with all fields
- [ ] Index on `businessId`
- [ ] Access token encrypted at rest

### Schema: Customer
```prisma
model Customer {
  id           String   @id @default(cuid())
  businessId   String
  business     Business @relation(fields: [businessId], references: [id])
  name         String?
  phone        String
  waId         String?  // WhatsApp WA ID
  lastMessageAt DateTime?
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt
  conversations Conversation[]
  orders       Order[]
}
```
- [ ] Customer model exists
- [ ] Index on `businessId`
- [ ] Index on `phone` (for webhook lookup)
- [ ] Compound unique on `(businessId, phone)`

### Schema: Conversation
```prisma
model Conversation {
  id            String    @id @default(cuid())
  businessId    String
  business      Business  @relation(fields: [businessId], references: [id])
  customerId    String
  customer      Customer  @relation(fields: [customerId], references: [id])
  waAccountId   String
  waAccount     WhatsAppAccount @relation(fields: [waAccountId], references: [id])
  status        String    @default("open") // open, closed, escalated
  lastMessageAt DateTime?
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  messages      Message[]
  order         Order?
}
```
- [ ] Conversation model exists
- [ ] Index on `businessId`
- [ ] Index on `customerId`
- [ ] Index on `status` (for filtering open/escalated)
- [ ] Index on `lastMessageAt` (for sorting)

### Schema: Message
```prisma
model Message {
  id            String   @id @default(cuid())
  conversationId String
  conversation  Conversation @relation(fields: [conversationId], references: [id])
  direction     String   // INBOUND, OUTBOUND
  content       String
  intent        String?  // ORDER, PRODUCT_INQUIRY, COMPLAINT, FOLLOW_UP, GENERAL
  aiReplyUsed   Boolean @default(false)
  repliedBy     String?  // userId if human replied
  status        String  @default("sent") // sent, delivered, read, failed, pending
  waMsgId       String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```
- [ ] Message model exists
- [ ] Index on `conversationId`
- [ ] Index on `intent` (for batch processing)
- [ ] Index on `aiReplyUsed` (for finding unreplied messages)
- [ ] Index on `createdAt` (for timeline queries)

### Schema: Order
```prisma
model Order {
  id            String   @id @default(cuid())
  conversationId String  @unique
  conversation  Conversation @relation(fields: [conversationId], references: [id])
  customerId    String
  customer      Customer @relation(fields: [customerId], references: [id])
  businessId    String
  business      Business @relation(fields: [businessId], references: [id])
  type          String   // INCOME, EXPENSE
  amount        Decimal  @db.Decimal(12, 2)
  category      String?
  paymentStatus String   @default("pending") // pending, recorded, confirmed, cancelled
  items         Json?    // [{ name, qty, price }]
  notes         Json?    // [string]
  description   String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```
- [ ] Order model exists with all fields
- [ ] Index on `businessId`
- [ ] Index on `customerId`
- [ ] Index on `paymentStatus`
- [ ] Index on `createdAt` (for date range queries)
- [ ] Unique on `conversationId` (one order per conversation)

### Schema: Product
```prisma
model Product {
  id        String   @id @default(cuid())
  businessId String
  business  Business @relation(fields: [businessId], references: [id])
  name      String
  price     Decimal  @db.Decimal(12, 2)
  qty       Int      @default(0)
  category  String?
  image     String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```
- [ ] Product model exists
- [ ] Index on `businessId`

### Schema: AIAutoReplyConfig
```prisma
model AIAutoReplyConfig {
  id              String  @id @default(cuid())
  businessId      String  @unique
  business        Business @relation(fields: [businessId], references: [id])
  isEnabled       Boolean @default(true)
  tone            String  @default("friendly") // friendly, formal, casual
  sopContext      String?
  fallbackReply   String?
  workingHours    Json?   // { start: "09:00", end: "21:00", timezone: "Asia/Jakarta" }
  dailyRecapEnabled Boolean @default(true)
  dailyRecapTime    String  @default("20:00")
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```
- [ ] AIAutoReplyConfig model exists
- [ ] Unique on `businessId`

### Schema: EscalationRule
```prisma
model EscalationRule {
  id            String   @id @default(cuid())
  businessId    String
  business      Business @relation(fields: [businessId], references: [id])
  name          String
  type          String   // COMPLAINT, HIGH_VALUE_ORDER, SPECIFIC_KEYWORD, NO_REPLY_24H
  keywords      Json?    // [string]
  minOrderValue Decimal? @db.Decimal(12, 2)
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```
- [ ] EscalationRule model exists
- [ ] Index on `businessId`
- [ ] Index on `isActive` (for filtering active rules)

### Schema: DailySummary
```prisma
model DailySummary {
  id          String   @id @default(cuid())
  businessId  String
  business    Business @relation(fields: [businessId], references: [id])
  date        DateTime @db.Date
  orders      Int      @default(0)
  revenue     Decimal  @db.Decimal(12, 2) @default(0)
  expenses    Decimal  @db.Decimal(12, 2) @default(0)
  messages    Int      @default(0)
  newCustomers Int     @default(0)
  openConversations Int @default(0)
  aiInsight   String?
  createdAt   DateTime @default(now())
  @@unique([businessId, date])
}
```
- [ ] DailySummary model exists
- [ ] Compound unique on `(businessId, date)`

### Migrations
- [ ] `npx prisma migrate dev --name init` runs successfully
- [ ] Migration creates all tables with correct indexes
- [ ] Foreign keys properly cascade (or restrict) on delete
- [ ] Soft delete pattern used where appropriate (`deletedAt` nullable datetime)
- [ ] Seed script exists for development data (`prisma/seed.ts`)

---

## 4. FRONTEND — PAGES & ROUTING

### Route: `/` (Landing)
- [ ] Landing page renders with app branding
- [ ] If authenticated, redirects to `/dashboard`
- [ ] If not authenticated, shows login/register CTA
- [ ] Meta tags set for SEO
- [ ] OG image configured

### Route: `/login`
- [ ] Login form with email and password fields
- [ ] "Forgot password?" link
- [ ] "Don't have an account? Register" link
- [ ] Error message shown on invalid credentials
- [ ] Loading state on submit button during auth request
- [ ] Redirect to `/dashboard` on success

### Route: `/register`
- [ ] Registration form: name, email, password, business name
- [ ] "Already have an account? Login" link
- [ ] Validation errors shown inline
- [ ] Loading state on submit
- [ ] Auto-login after registration and redirect to `/dashboard`

### Route: `/dashboard`
- [x] Page requires authentication (redirect to `/login` if not)
- [x] KPI card: Total Orders with trend (↑ baru / ↑ X% dari kemarin / ↓ X%)
- [x] KPI card: Total Revenue with trend (formatted as Rp with thousand separators)
- [x] KPI card: Open Conversations with trend
- [x] KPI card: AI Deflection Rate (percentage) with trend
- [x] KPI card: Waiting Count (messages >5min without reply)
- [x] Quick actions section with buttons: "Kirim Pesan Massal", "Lihat Laporan AI"
- [x] Bulk message modal opens on button click
- [x] "Lihat Laporan AI" navigates to `/settings/reports`
- [x] AI insight box with tip text
- [x] All data loads from `GET /api/metrics` via SWR
- [x] Loading skeletons while data fetches
- [x] Refreshes automatically via SWR polling

### Route: `/conversations`
- [x] Page requires authentication
- [x] Left panel: conversation list with search/filter
- [x] Filter tabs: Semua, Aktif (open), Selesai (closed/escalated)
- [x] Conversation list items show: avatar, customer name/phone, last message preview, timestamp, status badge
- [x] Clicking conversation opens chat in right panel (or navigates to `/conversations/[id]`)
- [x] Active conversation highlighted
- [x] Real-time update when new message arrives (SWR refresh)
- [x] Empty state when no conversations match filter

### Route: `/conversations/[id]`
- [x] Page requires authentication
- [x] Loads conversation via `GET /api/conversations/[id]/messages`
- [x] Chat panel with message bubbles (INBOUND left, OUTBOUND right)
- [x] Intent badge on each message (ORDER=green, COMPLAINT=red, etc.)
- [x] Message status icons (delivered=check, pending=clock, failed=warning)
- [x] Reply box at bottom with send button
- [x] Sending a message calls `POST /api/messages` then refreshes
- [x] Auto-scroll to latest message
- [x] 5-second polling for new messages (SWR `refreshInterval: 5000`)
- [x] AI reply panel on right side with generate/send flow

### Route: `/customers`
- [x] Page requires authentication
- [x] Split panel: list (left 320px) + detail (right)
- [x] Left: search input, customer list
- [x] Customer list items: avatar initials, name or phone, conversation/order counts, last message date
- [x] Clicking customer selects them and shows detail
- [x] Right: `CustomerDetailPanel` with tabs (Percakapan / Pesanan)
- [x] Percakapan tab: list of conversations, click navigates to `/conversations/[id]`
- [x] Pesanan tab: list of orders, click navigates to `/orders/[id]`
- [x] Search filters by name or phone number
- [x] Empty state when no customers
- [x] Loading skeletons during fetch

### Route: `/customers/[id]`
- [x] Page requires authentication
- [x] Full-page customer detail (no split panel)
- [x] Breadcrumb: Pelanggan > Detail Pelanggan
- [x] Header: avatar, name, phone, WA ID badge, member since date
- [x] Tabs: Percakapan / Pesanan
- [x] Same behavior as detail panel on `/customers` page

### Route: `/orders`
- [ ] Page requires authentication
- [ ] Stats row: Delivered (recorded), Pending, Cancelled counts
- [ ] Filter bar: status filter, payment filter, date range filter
- [ ] Table with columns: Customer, Amount, Type, Payment Status, Items, Date
- [ ] Order row click opens preview panel (slide in from right)
- [ ] Preview panel shows full order detail
- [ ] "Add Order" button opens `AddOrderModal`
- [ ] Pagination or infinite scroll for large lists

### Route: `/orders/[id]`
- [x] Page requires authentication
- [x] Loads order via `GET /api/orders/[id]`
- [x] Full order detail: customer info, amount, type, category, payment status, items list, notes
- [x] Payment status buttons: Lunas (recorded), Dikonfirmasi (confirmed), Menunggu (pending), Dibatalkan (cancelled)
- [x] Clicking payment status button calls `PATCH /api/orders/[id]`
- [x] Notes section shows existing notes, input to add new note
- [x] "Add Note" calls `PATCH /api/orders/[id]` with updated notes array
- [x] AI insights section shown
- [x] Timeline section with order creation event

### Route: `/settings`
- [ ] Page requires authentication
- [ ] Sidebar sub-nav: Profil, Keamanan, Saluran, AI Reply, Eskalasi, Laporan, Tim, Tagihan
- [ ] Profil tab: business name, logo upload, owner name, email
- [ ] Save button calls `PATCH /api/tenant`

### Route: `/settings/security`
- [ ] MFA setup card with enable/disable toggle
- [ ] When enabling: show QR code, verify input, save
- [ ] When disabling: require TOTP code first
- [ ] Active sessions list with "Log out all" option
- [ ] Change password form

### Route: `/settings/channels`
- [ ] WhatsApp connection status card
- [ ] If not connected: "Connect WhatsApp" button
- [ ] Connect modal: phoneNumberId, waBusinessAcct, accessToken fields
- [ ] If connected: show phone number, account name, connection status (connected/disconnected)
- [ ] "Disconnect" button with confirmation
- [ ] Webhook URL displayed (for Meta Developer Console registration)

### Route: `/settings/ai`
- [x] AI Auto-Reply toggle (enables/disables AI responses)
- [x] Tone selector: Ramah (friendly), Formal (formal), Casual (casual)
- [x] Working hours: start time + end time inputs
- [x] SOP Context textarea (multiline, placeholder with example)
- [x] Fallback Reply textarea
- [x] Save button calls `PATCH /api/ai/config`
- [x] Success toast on save
- [x] All fields populate from `GET /api/ai/config`

### Route: `/settings/escalation`
- [x] Rules list with empty state when none exist
- [x] Each rule shows: name, type badge, keywords chips, min order value, toggle switch
- [x] "Tambah Aturan" button opens modal
- [x] Add/Edit modal: name, type select, conditional fields
  - COMPLAINT: no extra fields
  - HIGH_VALUE_ORDER: min order value input
  - SPECIFIC_KEYWORD: keywords textarea (comma-separated)
  - NO_REPLY_24H: no extra fields
- [x] Edit button per rule opens modal pre-filled
- [x] Delete button per rule with confirmation
- [x] Toggle switch calls `PATCH /api/escalation-rules/[id]`
- [x] Delete calls `DELETE /api/escalation-rules/[id]`
- [x] Create calls `POST /api/escalation-rules`

### Route: `/settings/reports`
- [x] Daily Recap toggle (enable/disable automatic daily summary)
- [x] Time picker for when to send recap
- [x] Preview box showing sample recap message (formatted with emojis and today's date)
- [x] Save button calls `PATCH /api/ai/config`
- [x] Success feedback on save

### Route: `/settings/team`
- [ ] Team member list: name, email, role badge, join date
- [ ] "Undang Anggota" button opens modal
- [ ] Invite modal: name, email, role select (admin/member)
- [ ] Invite calls `POST /api/tenant/team`
- [ ] Remove button per member with confirmation
- [ ] Remove calls `DELETE /api/tenant/team/[userId]`
- [ ] Role badge color-coded (owner=gold, admin=green, member=gray)

### Route: `/settings/billing`
- [ ] Current plan card (Free / Starter / Pro) — can be static stub
- [ ] Usage stats: conversations used / limit, messages used / limit
- [ ] Payment history table (static stub ok for MVP)
- [ ] "Upgrade Plan" button (link to payment flow, can be stub)

---

## 5. FRONTEND — COMPONENTS

### Layout Components

#### `AppShell`
- [x] Wraps all `(app)` routes
- [x] Renders Sidebar (desktop) + BottomTabBar (mobile) + TopBar
- [x] Main content area respects sidebar width on desktop
- [x] Main content area has bottom padding on mobile for tab bar

#### `Sidebar`
- [x] Brand logo + "BalasBro.ai" text at top
- [x] Nav items: Kotak Masuk (conversations icon), Pesanan (orders icon), Pelanggan (people icon), Pengaturan (settings icon)
- [x] Active route highlighted with background + left border
- [x] Bottom section: Pusat Bantuan (help icon), Keluar (logout icon)
- [x] Collapses to icons only on medium screens
- [x] Hidden on mobile (replaced by bottom tab bar)

#### `BottomTabBar`
- [x] Shows on mobile only (CSS breakpoint at 768px)
- [x] 5 tabs: Home (dashboard), Inbox (conversations), Orders, Customers, Settings
- [x] Active tab highlighted with color
- [x] Safe area padding at bottom for notched phones

#### `TopBar`
- [x] Business name on left
- [x] User avatar + name dropdown on right
- [x] Dropdown: Settings link, Logout button
- [x] Notification bell with unread count badge (stub ok for MVP)

### Conversation Components

#### `ChatPanel`
- [x] Props: `conversationId: string`
- [x] Fetches messages via `GET /api/conversations/[id]/messages` with SWR
- [x] `refreshInterval: 5000` for real-time polling
- [x] Renders message bubbles:
  - INBOUND: left-aligned, white/light gray background
  - OUTBOUND: right-aligned, dark green background
- [x] Intent badge above each message showing type (ORDER, COMPLAINT, etc.)
- [x] Badge colors match intent (green=order, red=complaint, yellow=follow-up, blue=inquiry, gray=general)
- [x] Timestamp below each message (HH:MM format)
- [x] Status icon on outbound messages (CheckCircle2=delivered, Clock=pending, AlertTriangle=failed)
- [x] Reply box: input + send button
- [x] Submit calls `POST /api/messages`, adds response to list
- [x] Scrolls to bottom on new message
- [x] Empty state when no messages
- [x] Loading state during initial fetch

#### `AIReplyPanel`
- [x] Shows AI reply suggestion for current conversation
- [x] "Generate Reply" button calls `POST /api/ai/reply`
- [x] Shows generated reply in preview
- [x] "Kirim" button sends reply via WhatsApp
- [x] Shows status: generating, ready, sending, sent
- [x] "lewati" button dismisses without sending

#### `ConversationListItem`
- [x] Props: `conversation`, `isActive`, `onClick`
- [x] Avatar with customer initials
- [x] Customer name (or phone if no name)
- [x] Last message preview (truncated, 1 line)
- [x] Timestamp (relative or time format)
- [x] Status badge: open=green, escalated=red, closed=gray
- [x] Unread indicator dot if has unread messages
- [x] Hover state with background color
- [x] Click triggers `onClick`

### Order Components

#### `OrderListItem`
- [x] Props: `order`, `isActive`, `onClick`
- [x] Customer name + avatar initials
- [x] Order amount formatted as Rp (thousand separators)
- [x] Payment status badge color-coded:
  - recorded/confirmed = green
  - pending = yellow
  - cancelled = red
- [x] Item count in parentheses
- [x] Created date
- [x] Hover and active states

#### `OrderDetailPanel`
- [x] Props: `order`, `onUpdateStatus`, `onAddNote`
- [x] Customer section: name, phone, click to navigate
- [x] Order info section: ID, type badge (INCOME=green, EXPENSE=red), category, amount, description
- [x] Payment status section: 4 buttons (Lunas/Dikonfirmasi/Menunggu/Dibatalkan), active state highlighted
- [x] Items section: list of items with name, qty, price
- [x] Notes section: existing notes listed, input + add button
- [x] AI insights section: suggestion text
- [x] Timeline section: order created event
- [x] `onUpdateStatus` calls `PATCH /api/orders/[id]` with `{ paymentStatus: status }`
- [x] `onAddNote` calls `PATCH /api/orders/[id]` with updated notes array

#### `AddOrderModal`
- [ ] Triggered by "Add Order" button on orders page
- [ ] Customer selector (searchable dropdown of customers)
- [ ] Order type toggle: INCOME / EXPENSE
- [ ] Amount input (number, formatted as currency)
- [ ] Category input (text)
- [ ] Items input (JSON array or simplified add-item UI)
- [ ] Description textarea
- [ ] Payment status select: pending / recorded / confirmed / cancelled
- [ ] Cancel + Submit buttons
- [ ] Submit calls `POST /api/orders`
- [ ] Success: modal closes, order list refreshes

### Customer Components

#### `CustomerListItem`
- [x] Props: `customer`, `isActive`, `onClick`
- [x] Avatar with initials from name or phone
- [x] Name (or phone if no name)
- [x] "X percakapan · Y pesanan" subtitle
- [x] Last message date (right-aligned)
- [x] Active state: dark background, white text
- [x] Hover state

#### `CustomerDetailPanel`
- [x] Props: `customer: CustomerDetail | null`
- [x] Empty state when no customer selected
- [x] Header: avatar, name, phone, WA ID badge, member since
- [x] Tabs: Percakapan / Pesanan
- [x] Percakapan tab: list of conversations with status badges, click navigates
- [x] Pesanan tab: list of orders with amounts and status, click navigates
- [x] Empty states for both tabs

### Dashboard Components

#### `KPICard`
- [x] Props: `title`, `value`, `trend`, `icon`, `color`
- [x] Card with title, large value, trend text
- [x] Trend text format: "↑ baru", "↑ X% dari kemarin", "↓ X% dari kemarin"
- [x] Icon in top-right or left of card
- [x] Color accent matches the card theme

#### `BulkMessageModal`
- [x] Props: `open`, `onClose`
- [x] Triggered by "Kirim Pesan Massal" button on dashboard
- [x] Header: "Kirim Pesan Massal" + close button
- [x] Message type tabs: Promosi / Info / Pengingat
- [x] Customer selector: checkbox list with "Pilih Semua"
- [x] Message textarea (max 1000 chars, char counter)
- [x] Preview panel showing styled message
- [x] Progress indicator during sending (X/Y terkirim)
- [x] Success screen with checkmark when done
- [x] Batch sending: 5 messages at a time with delay
- [x] Cancel and Send buttons
- [x] Send calls `POST /api/messages` for each recipient

#### `DashboardQuickActions`
- [x] "Kirim Pesan Massal" → opens `BulkMessageModal`
- [x] "Lihat Laporan AI" → navigates to `/settings/reports`

#### `ActivityFeed`
- [x] Shows recent events (new customer, new order, etc.)
- [x] Each item: icon + text description + timestamp
- [x] Realistic sample data shown when empty

### Settings Components

#### `AIConfigCard`
- [x] Fetches config from `GET /api/ai/config`
- [x] Toggle: Auto-Reply AI enabled/disabled
- [x] Tone: 3 segmented buttons (Ramah / Formal / Casual)
- [x] Working hours: start time + end time inputs
- [x] SOP Context: textarea with placeholder
- [x] Fallback Reply: textarea
- [x] Save calls `PATCH /api/ai/config`
- [x] Loading skeleton while fetching
- [x] Success message after save
- [x] Error message on failure

#### `EscalationRulesList`
- [x] Fetches rules from `GET /api/escalation-rules`
- [x] Each rule card: icon, name, type badge, keywords chips, min order value, toggle, edit, delete
- [x] Type badges color-coded: COMPLAINT=red, HIGH_VALUE_ORDER=yellow, SPECIFIC_KEYWORD=blue, NO_REPLY_24H=gray
- [x] Toggle calls `PATCH /api/escalation-rules/[id]`
- [x] Edit opens modal with pre-filled fields
- [x] Delete shows confirmation then calls `DELETE /api/escalation-rules/[id]`
- [x] "Tambah Aturan" button opens empty modal
- [x] Modal fields: name (text), type (select), conditional fields based on type
- [x] Create calls `POST /api/escalation-rules`
- [x] Update calls `PATCH /api/escalation-rules/[id]`
- [x] Empty state when no rules
- [x] Loading skeleton during fetch
- [ ] Each rule card: icon, name, type badge, keywords chips, min order value, toggle, edit, delete
- [ ] Type badges color-coded: COMPLAINT=red, HIGH_VALUE_ORDER=yellow, SPECIFIC_KEYWORD=blue, NO_REPLY_24H=gray
- [ ] Toggle calls `PATCH /api/escalation-rules/[id]`
- [ ] Edit opens modal with pre-filled fields
- [ ] Delete shows confirmation then calls `DELETE /api/escalation-rules/[id]`
- [ ] "Tambah Aturan" button opens empty modal
- [ ] Modal fields: name (text), type (select), conditional fields based on type
- [ ] Create calls `POST /api/escalation-rules`
- [ ] Update calls `PATCH /api/escalation-rules/[id]`
- [ ] Empty state when no rules
- [ ] Loading skeleton during fetch

#### `MFASetupCard`
- [ ] Shows current MFA status (enabled/disabled)
- [ ] If disabled: "Aktifkan MFA" button
- [ ] If enabling: shows QR code from setup endpoint, verification input, verify button
- [ ] If enabled: "Nonaktifkan MFA" button (requires TOTP code)
- [ ] After setup: shows recovery codes for download

#### `WhatsAppStatus`
- [ ] Shows connection status (connected/disconnected)
- [ ] If connected: phone number, account name
- [ ] If disconnected: "Hubungkan" button
- [ ] Connect modal: phoneNumberId, waBusinessAcctId, accessToken fields
- [ ] Save calls backend to store WhatsApp credentials
- [ ] Disconnect calls delete endpoint

#### `TeamMemberRow`
- [ ] Avatar with initials
- [ ] Name + email
- [ ] Role badge (owner=gold, admin=green, member=gray)
- [ ] Join date
- [ ] Remove button (except for self, and not for owner)

### Shared / UI Components

#### All shadcn/ui components
- [ ] `Button` — used everywhere with consistent styling (bg-[#111] hover:bg-[#333])
- [ ] `Input` — styled with border-[#e0ddd8] bg-[#f7f5f2]
- [ ] `Badge` — status badges with appropriate colors
- [ ] `Avatar` — customer/user avatars with fallback initials
- [ ] `Skeleton` — loading states for all async content
- [ ] `Switch` — toggle components
- [ ] `Dialog` / Modal — confirmation dialogs, add/edit modals
- [ ] `Select` — dropdowns
- [ ] `Label` — form labels
- [ ] `Tabs` — customer detail, settings sub-nav
- [ ] `Separator` — section dividers
- [ ] `DropdownMenu` — user dropdown, action menus

#### Loading States
- [ ] Every async component has loading skeleton
- [ ] Skeletons match the shape of loaded content (not generic spinners)
- [ ] Tables show skeleton rows during load
- [ ] Forms disable during submission

#### Error States
- [ ] Every API error shows user-friendly message (not raw error)
- [ ] Network error shows "Koneksi gagal. Periksa internet Anda."
- [ ] 401 shows redirect to login
- [ ] 403 shows "Anda tidak memiliki akses ke halaman ini."
- [ ] 404 shows "Halaman tidak ditemukan."
- [ ] 500 shows "Terjadi kesalahan. Coba lagi nanti."

#### Empty States
- [ ] Each list has empty state with icon and helpful message
- [ ] Conversations empty: "Belum ada percakapan. Hubungkan saluran WhatsApp Anda."
- [ ] Customers empty: "Belum ada pelanggan."
- [ ] Orders empty: "Belum ada pesanan."
- [ ] Search empty: "Tidak ada hasil untuk '[query]'."

---

## 6. FRONTEND — DESIGN SYSTEM & UX

### Color Palette
- [x] Background: `#fafaf8` (warm off-white)
- [x] Surface (cards): `#ffffff`
- [x] Border: `#f0ede8` (warm gray)
- [x] Primary text: `#111111`
- [x] Secondary text: `#888888`
- [x] Primary brand: `#3a7a55` (forest green)
- [x] Brand dark: `#004526` (deep forest)
- [x] Gold accent: `#795900` (for badges/highlights)
- [x] Status green: `#1a7a42` (success/received)
- [x] Status yellow: `#9a6800` (pending/warning)
- [x] Status red: `#ba1a1a` (error/complaint/cancelled)

### Typography
- [x] Headings use `Instrument Serif` (Google Font), italic variant for emphasis
- [x] Body text uses `Inter` (Google Font)
- [x] Font sizes: 11px (labels), 13px (small), 14px (body), 16px (subtitle), 20-26px (headings)
- [x] Line height: 1.5 for body, 1.2 for headings
- [x] Letter spacing: 0.15em for uppercase labels, -0.02em for headings

### Spacing
- [x] 4px base unit system
- [x] Card padding: 20px (p-5) or 24px (p-6)
- [x] Section gaps: 16px (gap-4) or 20px (gap-5)
- [x] List item padding: 12px vertical, 16px horizontal

### Components Styling
- [x] Cards: `bg-white rounded-xl border border-[#f0ede8]`
- [x] Buttons: primary=`bg-[#111] hover:bg-[#333] text-white`, secondary=`border border-[#e0ddd8]`
- [x] Inputs: `border border-[#e0ddd8] bg-[#f7f5f2] rounded-lg`
- [x] Badges: `px-2 py-0.5 rounded-full text-[11px] font-bold`
- [x] Active nav item: `bg-[#111] text-white rounded-l-xl`

### Animations & Transitions
- [x] Page transitions: fade (150ms)
- [x] Modal: fade in (200ms)
- [x] Hover: 150ms ease transitions on all interactive elements
- [x] Skeleton pulse animation for loading states
- [x] Smooth scroll behavior

### Mobile Responsiveness
- [x] Sidebar hidden below 1024px (replaced by bottom tab bar)
- [x] Bottom tab bar visible below 768px
- [x] Split-panel pages (conversations, customers) stack vertically on mobile
- [x] Dashboard KPI cards: 2 columns on tablet, 1 column on mobile
- [x] Modals: full-screen on mobile (max-w-none, mx-0, rounded-none)
- [x] Touch targets: minimum 44px height for buttons on mobile

---

## 7. FRONTEND — STATE & DATA FETCHING

### SWR Configuration
- [x] Global SWR config with `fallbackData` for initial states
- [x] `refreshInterval` set per-route appropriately:
  - Conversation messages: `5000` (5 seconds)
  - Dashboard metrics: `30000` (30 seconds) or manual refresh
  - Static data (settings, team): no auto-refresh
- [x] `revalidateOnFocus: true` for all data
- [x] `revalidateOnReconnect: true` for all data
- [x] Error retry: 3 attempts with exponential backoff

### Data Freshness
- [x] Messages: revalidate on send (mutate after POST)
- [x] Orders: revalidate on create/update (mutate after POST/PATCH)
- [x] Customer list: revalidate on changes
- [x] Settings pages: revalidate on save (mutate after PATCH)
- [x] Dashboard: manual refresh button or pull-to-refresh

### Loading States
- [x] Initial load shows skeleton (not spinner)
- [x] Subsequent polling doesn't show skeleton
- [x] Optimistic updates where appropriate (e.g., message sending)
- [x] Stale data shown while revalidating (no blank flash)

### Error Handling
- [x] Network error shows toast/banner with retry option
- [x] 401 redirects to login
- [x] 403 shows permission denied message
- [x] 404 shows not found message
- [x] Rate limited shows "Terlalu banyak permintaan. Coba lagi nanti."
- [x] All errors logged to console in development

---

## 8. FRONTEND — FORMS & VALIDATION

### Login Form
- [ ] Email: required, valid email format
- [ ] Password: required, min 8 chars
- [ ] Submit disabled when invalid
- [ ] Error message on failed login
- [ ] Loading state on button during auth

### Registration Form
- [ ] Name: required
- [ ] Email: required, valid email format, unique check
- [ ] Password: required, min 8 chars, confirmation match
- [ ] Business Name: required
- [ ] All fields validated on blur and on submit

### Add Order Modal
- [ ] Customer: required (select from list)
- [ ] Amount: required, positive number
- [ ] Type: required (INCOME or EXPENSE)
- [ ] Payment Status: required
- [ ] Items: valid JSON if provided
- [ ] Description: optional

### AI Config Form
- [ ] Tone: required (one of friendly/formal/casual)
- [ ] Working Hours: start < end
- [ ] SOP Context: max 5000 chars
- [ ] Fallback Reply: max 1000 chars

### Escalation Rule Form
- [ ] Name: required, max 100 chars
- [ ] Type: required
- [ ] Keywords: valid when type is SPECIFIC_KEYWORD (comma-separated)
- [ ] Min Order Value: positive number when type is HIGH_VALUE_ORDER

### Team Invite Form
- [ ] Name: required
- [ ] Email: required, valid email format
- [ ] Role: required (admin or member)

### Bulk Message Form
- [ ] Recipients: at least 1 customer selected
- [ ] Message: required, max 1000 chars
- [ ] Warning at 900+ chars

---

## 9. FRONTEND — INTEGRATION POINTS

### API Response Shapes (Frontend expects these exact shapes)

#### `GET /api/customers`
```json
{
  "customers": [
    {
      "id": "cuid",
      "name": "Budi Santoso",
      "phone": "6281234567890",
      "waId": "6281234567890",
      "lastMessageAt": "2026-05-25T10:30:00Z",
      "_count": { "conversations": 5, "orders": 2 },
      "createdAt": "2026-05-01T00:00:00Z"
    }
  ]
}
```

#### `GET /api/customers/[id]`
```json
{
  "customer": {
    "id": "cuid",
    "name": "Budi Santoso",
    "phone": "6281234567890",
    "waId": "6281234567890",
    "createdAt": "2026-05-01T00:00:00Z",
    "conversations": [
      {
        "id": "cuid",
        "status": "open",
        "lastMessageAt": "2026-05-25T10:30:00Z",
        "_count": { "messages": 18 }
      }
    ],
    "orders": [
      {
        "id": "cuid",
        "amount": "150000",
        "paymentStatus": "recorded",
        "createdAt": "2026-05-20T00:00:00Z"
      }
    ]
  }
}
```

#### `GET /api/metrics`
```json
{
  "totalOrders": 47,
  "totalOrdersTrend": "↑ 12% dari kemarin",
  "totalRevenue": 1850000,
  "revenueTrend": "↑ 8% dari kemarin",
  "openConversations": 4,
  "conversationsTrend": "↓ 2 dari kemarin",
  "aiDeflectionRate": "71",
  "deflectionTrend": "↑ 5% dari kemarin",
  "waitingCount": 2,
  "aiInsight": "Otomatisasi penjawab pesan meningkatkan respons rate hingga 91%."
}
```

#### `GET /api/conversations/[id]/messages`
```json
{
  "messages": [
    {
      "id": "cuid",
      "direction": "INBOUND",
      "content": "Halo, saya mau order 2 lusin mug",
      "intent": "ORDER",
      "aiReplyUsed": true,
      "repliedBy": null,
      "status": "delivered",
      "waMsgId": "wamid.xxx",
      "createdAt": "2026-05-25T10:30:00Z"
    }
  ]
}
```

#### `POST /api/messages` (request)
```json
{
  "conversationId": "cuid",
  "content": "Terima kasih, order sudah kami catat!",
  "direction": "OUTBOUND"
}
```
Or for bulk/outbound:
```json
{
  "phoneNumber": "6281234567890",
  "content": "Halo, ada promo baru!",
  "direction": "OUTBOUND",
  "bulk": true
}
```

#### `GET /api/orders`
```json
{
  "orders": [
    {
      "id": "cuid",
      "type": "INCOME",
      "amount": "150000",
      "paymentStatus": "recorded",
      "category": "sales",
      "description": "2 lusin mug",
      "createdAt": "2026-05-20T00:00:00Z",
      "customer": { "id": "cuid", "name": "Budi Santoso", "phone": "6281234567890" },
      "_count": { "items": 1 }
    }
  ]
}
```

#### `GET /api/orders/[id]`
```json
{
  "order": {
    "id": "cuid",
    "conversationId": "cuid",
    "customerId": "cuid",
    "businessId": "cuid",
    "type": "INCOME",
    "amount": "150000",
    "category": "sales",
    "paymentStatus": "recorded",
    "items": [{ "name": "Mug Keramik", "qty": 24, "price": 6250 }],
    "notes": ["Dikirim via JNE"],
    "description": "2 lusin mug",
    "createdAt": "2026-05-20T00:00:00Z",
    "updatedAt": "2026-05-20T00:00:00Z",
    "customer": { "id": "cuid", "name": "Budi Santoso", "phone": "6281234567890" }
  }
}
```

#### `PATCH /api/orders/[id]` (request)
```json
{
  "paymentStatus": "confirmed"
}
```
or for notes:
```json
{
  "notes": ["Dikirim via JNE", "Customer request packing"]
}
```

#### `GET /api/ai/config`
```json
{
  "config": {
    "isEnabled": true,
    "tone": "friendly",
    "sopContext": "Kami toko配件 motor di Surabaya. Pengiriman via JNE, J&T, SiCepat.",
    "fallbackReply": "Terima kasih! Kami akan segera merespons.",
    "workingHours": { "start": "09:00", "end": "21:00", "timezone": "Asia/Jakarta" },
    "dailyRecapEnabled": true,
    "dailyRecapTime": "20:00"
  }
}
```

#### `PATCH /api/ai/config` (request — partial update ok)
```json
{
  "isEnabled": true,
  "tone": "formal",
  "dailyRecapTime": "19:00"
}
```

#### `GET /api/escalation-rules`
```json
{
  "rules": [
    {
      "id": "cuid",
      "name": "Komplain Produk",
      "type": "COMPLAINT",
      "keywords": null,
      "minOrderValue": null,
      "isActive": true
    }
  ]
}
```

#### `POST /api/escalation-rules` (request)
```json
{
  "name": "Order Nilai Tinggi",
  "type": "HIGH_VALUE_ORDER",
  "keywords": [],
  "minOrderValue": 500000,
  "isActive": true
}
```

#### `GET /api/tenant/team`
```json
{
  "users": [
    {
      "id": "cuid",
      "name": "Admin Toko",
      "email": "admin@toko.com",
      "role": "owner",
      "createdAt": "2026-05-01T00:00:00Z"
    }
  ]
}
```

### Webhook Endpoints (Frontend doesn't call these, but must work)

#### `GET /api/webhook/wa/connect`
- [ ] Returns `hub.challenge` when `hub.verify_token` matches
- [ ] Returns 403 when token doesn't match

#### `POST /api/webhook/wa` (WhatsApp inbound webhook)
- [ ] Verifies HMAC signature
- [ ] Creates/updates customer from inbound message
- [ ] Creates conversation if new
- [ ] Creates message with INBOUND direction
- [ ] Triggers AI classification pipeline

#### `POST /api/webhook/wa/status` (WhatsApp status webhook)
- [ ] Updates message status based on delivery receipts
- [ ] Handles: sent, delivered, read, failed

---

## 10. BACKEND — CORE API ROUTES

### Auth Routes
- [ ] `GET/POST /api/auth/[...nextauth]` — NextAuth handler
- [ ] `POST /api/auth/register` — Create Business + User
- [ ] `POST /api/auth/mfa/setup` — Generate TOTP secret + QR
- [ ] `POST /api/auth/mfa/verify` — Verify TOTP code
- [ ] `POST /api/auth/mfa/disable` — Disable MFA with valid TOTP

### Conversations Routes
- [ ] `GET /api/conversations` — List with filtering (status query param)
- [ ] `GET /api/conversations/[id]` — Single conversation
- [ ] `GET /api/conversations/[id]/messages` — Messages sorted by createdAt asc

### Messages Routes
- [ ] `POST /api/messages` — Creates OUTBOUND message + sends via WhatsApp API

### Customers Routes
- [ ] `GET /api/customers` — List with `_count` of conversations and orders
- [ ] `GET /api/customers/[id]` — Detail with arrays of conversations and orders

### Orders Routes
- [ ] `GET /api/orders` — List with filtering (status, date range, search)
- [ ] `POST /api/orders` — Create with items JSON
- [ ] `GET /api/orders/[id]` — Single order with items and customer
- [ ] `PATCH /api/orders/[id]` — Update paymentStatus and/or notes

### Metrics Route
- [ ] `GET /api/metrics` — All KPIs with trend calculations vs yesterday

---

## 11. BACKEND — WHATSAPP INTEGRATION

### Webhook Security
- [ ] HMAC-SHA256 verification on all incoming webhooks
- [ ] `X-Hub-Signature-256` header checked
- [ ] Invalid signatures return 403
- [ ] Webhook secret configurable per WhatsApp account

### Inbound Message Handling
- [ ] Parse message from WhatsApp webhook payload
- [ ] Extract: phone, waId, message content, timestamp
- [ ] Find or create customer by phone number
- [ ] Find or create conversation (customer + business + waAccount)
- [ ] Create message record with direction=INBOUND
- [ ] Call AI classification pipeline asynchronously
- [ ] Respond to WhatsApp API with 200 within 20 seconds

### Status/Delivery Receipts
- [ ] Handle status updates: sent, delivered, read, failed, bounced
- [ ] Map WhatsApp status to internal status
- [ ] Update message `status` field in database
- [ ] Acknowledge quickly (don't process heavy logic in webhook handler)

### Outbound Messages
- [ ] `sendWhatsAppMessage(phone, content, accessToken)` function
- [ ] WhatsApp API v18.0 endpoint
- [ ] Retry logic: 3 attempts with exponential backoff
- [ ] Handle rate limits (429) with retry-after
- [ ] Return waMsgId from WhatsApp API response
- [ ] Log all outbound message attempts

### WhatsApp API Credentials
- [ ] Phone Number ID, Business Account ID, Access Token stored in DB
- [ ] Access token refreshed automatically (Meta handles this via long-lived tokens)
- [ ] Token stored encrypted in database

---

## 12. BACKEND — AI PIPELINE

### Classification (`POST /api/ai/classify`)
- [ ] Accepts `{ messageId }`
- [ ] Gets message content + conversation context
- [ ] Calls Gemini with classification prompt
- [ ] Returns intent: ORDER, PRODUCT_INQUIRY, COMPLAINT, FOLLOW_UP, GENERAL
- [ ] Updates message `intent` field in DB
- [ ] Routes based on intent:
  - ORDER → trigger order extraction
  - COMPLAINT → trigger escalation + reply apology
  - PRODUCT_INQUIRY → trigger auto-reply
  - FOLLOW_UP → trigger auto-reply
  - GENERAL → trigger auto-reply
- [ ] Handles Gemini errors gracefully

### Auto-Reply (`POST /api/ai/reply`)
- [ ] Accepts `{ messageId }`
- [ ] Reads AI config from DB (tone, sopContext, workingHours)
- [ ] Checks working hours (returns `{ outsideWorkingHours: true }` if outside)
- [ ] Builds prompt with business name, tone, SOP, conversation history, message
- [ ] Calls Gemini to generate reply
- [ ] Sends via WhatsApp API
- [ ] Creates OUTBOUND message record
- [ ] Marks original message `aiReplyUsed: true`
- [ ] GET endpoint batch-processes pending messages

### Order Extraction (`POST /api/ai/extract-order`)
- [ ] Accepts `{ messageId }`
- [ ] Gets message content + product list from DB
- [ ] Calls Gemini to extract `{ items, total, notes, confidence }`
- [ ] If confidence > 0.5 and items exist: creates Order record
- [ ] Prevents duplicate orders (check conversationId)
- [ ] Returns `{ success, orderId, items, total, confidence }`
- [ ] GET endpoint batch-processes ORDER-classified messages

### Escalation (`POST /api/ai/escalate`)
- [ ] Accepts `{ conversationId, messageId?, reason? }`
- [ ] Reads escalation rules from DB
- [ ] Builds escalation message (customer info, message preview, timestamp, link)
- [ ] Sends to owner via WhatsApp (or other configured channel)
- [ ] Updates conversation status to "escalated"
- [ ] Creates escalation log entry
- [ ] Returns `{ success, escalationId }`

### Daily Recap Generation
- [ ] Triggered by cron job or manual call
- [ ] Queries today's data: orders, revenue, expenses, messages, new customers
- [ ] Generates formatted recap message with emojis
- [ ] Sends to owner via WhatsApp
- [ ] Stores recap in DailySummary table

### AI Config Management
- [ ] `GET /api/ai/config` — Returns config for current business
- [ ] `PATCH /api/ai/config` — Partial update, validates input
- [ ] Config stored in AIAutoReplyConfig table

---

## 13. BACKEND — TEAM & TENANT MANAGEMENT

### Tenant Routes
- [ ] `GET /api/tenant` — Returns current business info
- [ ] `PATCH /api/tenant` — Updates business name/logo

### Team Routes
- [ ] `GET /api/tenant/team` — List all users in business with roles
- [ ] `POST /api/tenant/team` — Invite new member (create User + send invite email)
- [ ] `DELETE /api/tenant/team/[userId]` — Remove member (only owner can remove)
- [ ] Cannot remove self if last owner
- [ ] Cannot remove owner role from self

### Owner Commands
- [ ] `POST /api/owner/command` — Execute text commands from WhatsApp
- [ ] `rekap` — Daily summary (orders, revenue, expenses, messages)
- [ ] `status` — Bot status (online, AI enabled, open conversations)
- [ ] `help` — List available commands

---

## 14. RATE LIMITING & ERROR HANDLING

### Rate Limiting (Upstash Redis)
- [ ] Every API route has rate limit applied
- [ ] Rate limit headers returned: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`
- [ ] 429 response when exceeded with `{ error: "Rate limit exceeded", code: "RATE_LIMIT_EXCEEDED" }`

Rate limits per route:
| Route | Limit | Window |
|-------|-------|--------|
| `GET /api/metrics` | 60 | 1 min |
| `GET /api/conversations` | 60 | 1 min |
| `GET /api/conversations/[id]/messages` | 120 | 1 min |
| `POST /api/messages` | 30 | 1 min |
| `GET /api/customers` | 60 | 1 min |
| `GET /api/orders` | 60 | 1 min |
| `POST /api/ai/reply` | 50 | 1 min |
| `POST /api/ai/classify` | 50 | 1 min |
| `POST /api/ai/extract-order` | 30 | 1 min |
| `POST /api/ai/escalate` | 30 | 1 min |

### Error Response Format
All errors follow this format:
```json
{
  "error": "Human-readable error message",
  "code": "ERROR_CODE"
}
```

Error codes:
- `UNAUTHORIZED` — Not authenticated (401)
- `FORBIDDEN` — Not authorized for this resource (403)
- `NOT_FOUND` — Resource not found (404)
- `VALIDATION_ERROR` — Zod validation failed (400)
- `RATE_LIMIT_EXCEEDED` — Too many requests (429)
- `AI_ERROR` — AI generation failed (500)
- `AI_PARSE_ERROR` — AI response parsing failed (500)
- `INTERNAL_ERROR` — Unexpected server error (500)

### Logging
- [ ] All errors logged with `logger.error` or `console.error`
- [ ] Logs include: error message, timestamp, request path, userId (if authenticated)
- [ ] Sensitive data (tokens, passwords) not logged
- [ ] API version logged in headers

---

## 15. SECURITY

### Authentication
- [ ] All API routes require valid session
- [ ] Session validated server-side (never trust client)
- [ ] JWT secret minimum 32 characters
- [ ] Passwords hashed with bcrypt (cost factor 12+)
- [ ] TOTP secrets stored encrypted

### Authorization
- [ ] Every route checks `businessId` scope
- [ ] Users can only access their own business data
- [ ] Role checks on sensitive operations (billing, team management)
- [ ] `CSRF` protection on all state-changing endpoints

### WhatsApp Security
- [ ] HMAC-SHA256 verification on all webhook payloads
- [ ] Webhook URL is secret (not guessable)
- [ ] Access tokens stored encrypted at rest

### API Security
- [ ] CORS restricted to known frontend origin
- [ ] No sensitive data in error messages
- [ ] API_VERSION header on all responses
- [ ] Request ID traced through all logs
- [ ] No hardcoded secrets (all in env vars)

### Environment Variables (Required)
```
DATABASE_URL=postgresql://...
NEXTAUTH_SECRET=<min 32 chars>
NEXTAUTH_URL=https://yourdomain.com
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GEMINI_API_KEY=  # or GCP_PROJECT_ID + service account
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
WHATSAPP_APP_ID=
WHATSAPP_APP_SECRET=
```

---

## 16. PERFORMANCE

### Database
- [ ] All Prisma queries use `select` to limit returned fields (no `SELECT *`)
- [ ] Compound indexes on `(businessId, createdAt)` for time-range queries
- [ ] Pagination on all list endpoints (cursor or offset, max 50 per page)
- [ ] No N+1 queries (use `include` with nested relations)
- [ ] Prisma connection pool: min 2, max 10

### Frontend
- [ ] `next/image` for all images (auto WebP, lazy load)
- [ ] Dynamic imports for heavy components (modals, rich editors)
- [ ] Route-based code splitting (automatic with Next.js)
- [ ] SWR deduplication (same key = same request)
- [ ] Debounced search inputs (300ms)

### API
- [ ] Response caching headers where appropriate
- [ ] No blocking operations in request handlers
- [ ] Async processing for non-critical operations (webhook handlers queue work)

---

## 17. TESTING

### Frontend Tests (Minimum)
- [ ] Component renders without crashing
- [ ] Form validation shows errors
- [ ] Button click triggers state change
- [ ] Loading state shows during fetch
- [ ] Error state shows on API failure
- [ ] Empty state shows when list is empty

### Backend Tests (Minimum)
- [ ] Auth: login with valid credentials → 200 + session
- [ ] Auth: login with invalid credentials → 401
- [ ] Auth: register with valid data → 201 + user created
- [ ] Auth: register with duplicate email → 400
- [ ] Auth: access protected route without session → 401
- [ ] Conversations: list scoped to businessId
- [ ] Conversations: cannot access other business's conversations → 403
- [ ] Messages: create message returns message object
- [ ] Orders: create with valid data → 201
- [ ] Orders: update paymentStatus → 200 with updated order
- [ ] Webhook: invalid HMAC → 403
- [ ] Webhook: valid inbound message → 200 + customer/conversation/message created
- [ ] AI: classify message → 200 + intent set
- [ ] Rate limit: exceeding limit → 429
- [ ] Zod validation: invalid body → 400 with error details

### E2E Tests (Playwright)
- [ ] Login flow: form → dashboard
- [ ] Send message: conversations → reply → message appears
- [ ] Create order: orders → add modal → order in list
- [ ] Settings save: AI config → change tone → save → reload → value persists

---

## 18. DOCUMENTATION

### Code Documentation
- [ ] No `// TODO` comments left in code
- [ ] Complex logic has inline comments explaining WHY
- [ ] API routes have JSDoc comments with request/response shapes
- [ ] Type definitions for all Prisma models used in API layer

### Architecture Documentation
- [ ] `CLAUDE.md` updated with current architecture overview
- [ ] `AGENTS.md` notes Next.js 16 breaking changes
- [ ] `docs/` folder exists with architecture diagrams (if applicable)
- [ ] API endpoint list in `docs/` or `swagger.yaml`

### README.md
- [ ] Project description
- [ ] Tech stack list
- [ ] Local setup instructions
- [ ] Environment variables list
- [ ] Available scripts (`npm run dev`, `npm run build`, etc.)
- [ ] Deployment instructions
- [ ] License (MIT)

---

## 19. DEPLOY CHECKLIST

### Pre-Deploy
- [ ] `npm run build` succeeds with no errors
- [ ] `npx tsc --noEmit` passes with no errors
- [ ] All environment variables set in Vercel project
- [ ] Database migrations run on production
- [ ] `prisma generate` run for production build
- [ ] WhatsApp webhook URL updated to production domain
- [ ] WhatsApp app status: "In Review" → approved for production

### Vercel Configuration
- [ ] `vercel.json` or `vercel.ts` configured
- [ ] Build command: `npm run build`
- [ ] Output directory: `.next`
- [ ] Install command: `npm install`
- [ ] Environment variables set in Vercel dashboard
- [ ] `FRAMEWORK_V8` preset for Next.js 16

### Environment Variables (Production)
- [ ] `DATABASE_URL` — Neon PostgreSQL connection string
- [ ] `NEXTAUTH_SECRET` — New random secret (min 32 chars)
- [ ] `NEXTAUTH_URL` — Production URL (https://yourdomain.com)
- [ ] `GEMINI_API_KEY` — Google AI API key (or GCP credentials)
- [ ] `UPSTASH_REDIS_REST_URL` — Upstash Redis URL
- [ ] `UPSTASH_REDIS_REST_TOKEN` — Upstash Redis token
- [ ] `WHATSAPP_APP_ID` — Meta App ID
- [ ] `WHATSAPP_APP_SECRET` — Meta App Secret
- [ ] `WHATSAPP_PHONE_NUMBER_ID` — WhatsApp Phone Number ID
- [ ] `WHATSAPP_BUSINESS_ACCOUNT_ID` — WhatsApp Business Account ID

### Post-Deploy
- [ ] Production URL opens correctly
- [ ] Login works on production
- [ ] WhatsApp webhook receives events
- [ ] AI classification works end-to-end
- [ ] Dashboard metrics load
- [ ] No console errors in production
- [ ] Lighthouse score: Performance > 80

---

## 20. PRE-LAUNCH QA

### Functional Testing
- [ ] Login and registration work on first try
- [ ] Can send and receive WhatsApp messages (receive → webhook → DB → UI)
- [ ] AI auto-reply sends when enabled and within working hours
- [ ] AI auto-reply does NOT send when disabled or outside working hours
- [ ] AI classification correctly identifies ORDER, COMPLAINT, etc.
- [ ] Order extraction creates order from ORDER-classified message
- [ ] Escalation sends message to owner for COMPLAINT
- [ ] Bulk message sends to multiple recipients
- [ ] Payment status updates reflect immediately in UI
- [ ] Notes add and display correctly on orders
- [ ] Customer list shows correct conversation/order counts
- [ ] MFA enable/disable cycle works
- [ ] Team invite email sends (if email configured)

### Edge Cases
- [ ] Handle WhatsApp webhook retry (same message ID sent twice)
- [ ] Handle AI returning empty response (fallback reply)
- [ ] Handle WhatsApp API rate limits
- [ ] Handle Gemini API errors gracefully
- [ ] Handle customer with no name (display phone instead)
- [ ] Handle message with no content
- [ ] Handle order for non-existent customer
- [ ] Handle concurrent updates to same order

### Security Testing
- [ ] Cannot access other business's data via ID manipulation
- [ ] Cannot call APIs without authentication
- [ ] Cannot call APIs for other business (even with valid auth)
- [ ] HMAC verification rejects forged webhook payloads
- [ ] Password not visible in any API response
- [ ] No secrets in frontend JavaScript bundle

### Performance Testing
- [ ] Dashboard loads in < 2s on 3G
- [ ] Conversation opens in < 1s
- [ ] Message sends and appears in < 3s
- [ ] AI reply generates in < 10s (timeout at 15s)
- [ ] No memory leaks after 1 hour of active use

### Monitoring & Observability
- [ ] Error tracking (Sentry or similar) configured
- [ ] Uptime monitoring on production URL
- [ ] Database query monitoring (Neon dashboard)
- [ ] WhatsApp API usage tracked (Meta dashboard)
- [ ] Gemini API usage tracked (Google Cloud)
- [ ] Log aggregation configured for production

### Final Sign-Off
- [ ] All checklist items marked `[x]`
- [ ] No known critical bugs
- [ ] Stakeholder has reviewed and approved
- [ ] Rollback plan documented (how to revert to previous version)
- [ ] On-call runbook ready (who to contact, how to debug)