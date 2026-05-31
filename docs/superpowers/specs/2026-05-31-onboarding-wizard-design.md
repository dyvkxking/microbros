# Onboarding Wizard — Design Spec

**Date:** 2026-05-31
**Status:** Approved

## Overview

A modal wizard that appears on first login only, guiding new users through initial app setup. Triggered once, stored in `localStorage`.

---

## Trigger & Lifecycle

- **Trigger:** First login (checked via `localStorage.getItem('onboarding_completed') !== 'true'`)
- **State key:** `onboarding_completed` — set to `'true'` when wizard is completed or skipped
- **Once only:** Never shows again after dismissal

---

## UI Structure

- **Container:** Centered modal overlay, max-width 520px, semi-transparent backdrop (`bg-black/50`)
- **Progress bar:** Top of modal, step X of 5
- **Navigation:** Back / Skip / Next buttons at bottom
- **Keyboard:** Enter = Next, Escape = Skip

---

## Step 1: Welcome

**Purpose:** Orient the user with what they'll set up.

**Content:**
- Logo + tagline heading: "Selamat datang di BalasBro.ai"
- 3 bullet points:
  - "Terhubung dengan pelanggan via WhatsApp"
  - "AI menangani pesan 24/7"
  - "Order tersimpan otomatis"
- Single "Mulai" button → advances to Step 2

---

## Step 2: Connect WhatsApp

**Purpose:** Guide user to connect their WhatsApp Business account.

**Content:**
- Explanation text: "Koneksikan nomor WhatsApp Business Anda agar bisa menerima dan membalas pesan secara otomatis."
- Two action buttons:
  - **"Hubungkan WhatsApp"** → `window.open('/settings/channels', '_blank')` — opens channels page in new tab
  - **"Lewati dulu"** → marks step as skipped, advances to Step 3
- Small note text: "Anda bisa menghubungkan kapan saja dari menu Saluran"

---

## Step 3: Configure AI Auto-Reply

**Purpose:** Collect basic AI configuration inline.

**Content:**
- **Jam kerja:** Two time pickers (start/end, e.g. 08:00 – 22:00) and a toggle "AI tetap aktif di luar jam kerja" (default off)
- **Nada AI:** Radio group — "Ramah" / "Profesional" / "Formal" (default: Ramah)
- "Konfigurasi lengkap" text link → opens `/settings/ai`
- Skip link available

**Behavior:**
- Settings saved to `/api/ai/config` (PATCH) on step completion
- If config already exists, pre-populate fields

---

## Step 4: Invite Team

**Purpose:** Allow user to invite team members.

**Content:**
- Email input + "Kirim Undangan" button
- Simple list showing already-invited emails (if any)
- "Lewati" link to skip
- Note: "Undang tim Anda untuk mengelola percakapan bersama"

**Behavior:**
- Invitation sent via POST `/api/tenant/team/invite`
- Shows inline success/error feedback

---

## Step 5: Done

**Purpose:** Confirm completion and redirect.

**Content:**
- Checkmark success animation
- Heading: "Akun Anda siap!"
- Summary list with green checkmarks for completed steps, gray dash for skipped
- Single "Masuk Dashboard" button → sets `onboarding_completed = 'true'`, redirects to `/dashboard`

---

## Component Inventory

### `OnboardingWizard` (container component)
- Renders modal overlay
- Manages current step state (1–5)
- Handles keyboard shortcuts (Enter/Escape)
- Shows/hides based on localStorage check

### `OnboardingStep` (wrapper per step)
- Progress bar with step label
- Step content area (varies per step)
- Navigation buttons (Back, Skip, Next)

### Per-step components:
- `WelcomeStep`
- `ConnectWhatsAppStep`
- `ConfigureAIStep`
- `InviteTeamStep`
- `DoneStep`

---

## API Endpoints

- `PATCH /api/ai/config` — save AI settings (working hours, tone, off-hours message)
- `POST /api/tenant/team/invite` — send team invitation by email

---

## localStorage Schema

```json
{
  "onboarding_completed": "true" | null
}
```

---

## Edge Cases

- If WhatsApp is already connected → show green checkmark on Step 2, allow skip
- If AI config already exists → pre-populate Step 3 fields from existing config
- If user has no team yet → Step 4 shows empty state with invitation form
- Network errors on step submission → show inline error, allow retry, don't block navigation