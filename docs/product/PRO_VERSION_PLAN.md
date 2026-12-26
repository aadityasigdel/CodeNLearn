# Code N Learn — Pro Version Plan (Proposal Only)

> **Status:** Planning document only — **no billing, paywall, or subscription code is implemented**.  
> Core learning across all 7 languages, 30 browser-isolated coding challenges, Interview Academy, and Study Space remain free.

---

## 1. Free vs. Pro Tier Comparison

| Capability | Free Tier (Current) | Pro Tier (Planned) |
|---|---|---|
| **Multi-Language Lessons** | All 7 languages (`Python`, `JS`, `C#`, `Lua`, `C++`, `TS`, `SQL`) | All Free lessons + Deep-Dive Architecture Tracks |
| **Coding Practice** | 30 browser-executed challenges + Weekly Hard Challenges | Unlimited company-tagged & system-design coding labs |
| **Hint Tokens** | `3 / 3` hint tokens per day (auto-refreshes daily) | **Unlimited** hints + step-by-step walkthroughs |
| **Interview Academy** | 9 tracks, spaced repetition, timed mocks, 24 PDFs | AI-assisted mock feedback & custom rubric scoring |
| **Authoritative Grading** | Browser tests + human admin review | Isolated server-side container/sandbox auto-grading |
| **Cloud Sync & Backup** | Opt-in 2 MB Study Space snapshot | Multi-device version history & 25 MB workspace snapshots |
| **Certificates** | — | Verified completion certificates with public verification ID |

---

## 2. Technical & Security Prerequisites Before Implementation

1. **Entitlement Enforcement (`server/`):**
   - Add a `plan` (`free | pro`) and `plan_expires_at` column to `users` via Prisma migration, enforced strictly server-side (never via `localStorage` flags).
2. **Webhook-Verified Billing:**
   - Integrate Stripe Checkout + signature-verified webhooks (`STRIPE_WEBHOOK_SECRET`) with idempotency keys in PostgreSQL.
3. **Server-Side Sandboxed Execution (`SEC-012`):**
   - Dedicated ADR required before enabling server-side authoritative grading for Pro Weekly Hard Challenges (isolated ephemeral containers with CPU/memory/network quotas).
4. **Hint Token Server Sync:**
   - Move `hintTokens` from `cnl:v1:hintTokens` (`localStorage`) to a server-backed daily quota table for authenticated Pro/Free accounts.
