# SavvyPro — System Architecture

## 1. Overview

SavvyPro is a **modular monolith**: one Next.js 16 App Router application serves
the public website, admin panel, student portal, LMS, book reader, membership
engine and blog CMS. All modules share **one Turso database** and **one
first-party identity system**. There are no external identity or database
services and no disconnected frontends.

The original reference is a hosted EzyCourse SaaS site whose backend is not
observable. All server behaviour here is an original implementation; the
captured pages and `public/screenshots/` define the visual design.

## 2. Technology stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 App Router + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 only (ESLint bans `@mui/*` / `@emotion/*`) |
| Database | **Turso / libSQL (SQLite-compatible) — the sole datastore** |
| Data access | Typed SQL helpers in `src/lib/turso.ts` |
| Auth | First-party sessions in Turso; scrypt password hashing; httpOnly cookie |
| Payments | **Flutterwave v3** hosted checkout + signed webhooks |
| Media | Local driver / Cloudinary (optional) |
| Email | Nodemailer + `email_log` outbox |
| Tests | Vitest + Playwright |

## 2.1 Public rendering architecture

Every public route is a real `src/app/**/page.tsx` composing native components.
`PublicShell` supplies the single reference header/footer; `src/components/site/*`
holds the reusable primitives, marketing sections and DB-backed catalog grids.
Captured reference page trees are **not** read at runtime: they were converted
once into checked-in JSX by `scripts/generate-native-pages.mts`, with their
per-device geometry emitted to the static `src/styles/generated-site.css`.
The migration source lives in `scripts/migration-source/pages/` purely as
provenance. The build guard `scripts/check-no-reference.mjs` rejects any
reintroduction of `PageBlocks`, `TemplatePage`, captured JSON imports or legacy
reference CSS.

## 3. Request lifecycle

```
Browser
  └─ middleware (session cookie presence, route redirects)
      └─ server component / route handler
          ├─ getSessionUser()       → Turso session lookup + expiry check
          ├─ requireAdminPermission() → relational RBAC
          ├─ canUserAccessResource()  → unified entitlement decision
          ├─ domain service (commerce / learning / reading / notifications)
          └─ Turso (single source of truth)
```

## 4. Module map

| Module | Key files |
|---|---|
| Identity | `src/lib/auth.ts`, `session.ts`, `auth-constants.ts`, `src/middleware.ts` |
| Auth UI/API | `src/lib/auth-client.ts`, `src/app/api/auth/**`, `src/components/auth/**` |
| RBAC | `src/lib/rbac.ts`, `admin-guard.ts` |
| Entitlements | `src/lib/entitlements.ts`, `access.ts` |
| Payments | `src/lib/flutterwave.ts`, `commerce.ts`, `/api/webhooks/flutterwave`, `/api/payments/flutterwave/callback` |
| Learning | `src/lib/learning.ts`, `certificates.ts` |
| Publishing | `src/lib/cms/store.ts` |
| Reading | `src/lib/books.ts`, `reading.ts`, `ReaderTools.tsx` |
| Notifications | `src/lib/notifications.ts` |
| Analytics | `src/lib/analytics.ts` |
| Settings | `src/lib/settings.ts` |
| Public/admin/student UI | `src/app/**`, `src/components/**` |

## 5. Key flows

### Registration → access
1. `/api/auth/register` creates a `users` row with an scrypt hash, a `profiles`
   projection, and an email-verification token.
2. `/api/auth/login` verifies the password and writes a `sessions` row; the raw
   token is set as an httpOnly `lena_session` cookie (5 days, or 30 with
   remember-me).
3. Verification via `/verify?token=…` sets `email_verified = 1`. Enrolment,
   checkout and certificates require verified email.

### Flutterwave purchase → entitlement
1. Client requests `/api/checkout/session`; the server resolves the price from
   `prices`, writes a pending `orders` row with a unique `flutterwave_tx_ref`.
2. `initializePayment()` calls Flutterwave `/v3/payments` and returns the hosted
   checkout link.
3. The webhook requires `verif-hash`, re-verifies the transaction via
   `/v3/transactions/{id}/verify`, checks amount and reference, claims the event
   idempotently and calls `fulfillOrder()`.
4. `fulfillOrder()` grants enrolment/access grant, writes an `entitlements` row,
   assigns membership-tier entitlements, notifies the learner and marks the
   order paid. The browser callback also verifies via API — it never trusts a
   `status` query parameter.

## 6. Deployment

Single Node process (`npm run build && npm start`). Set the environment
variables in `.env.example`, apply migrations, configure the Flutterwave
webhook to `/api/webhooks/flutterwave` with the matching hash, and take a
Turso backup before release.
