# Phase 4 — System architecture

Date: 2026-11-23. Source-level audit (no prior report treated as evidence).

## Layers

| Layer | Implementation |
|---|---|
| Edge/routing | Next.js 15.0.3 App Router; `src/middleware.ts` performs **cookie-presence** redirects only (not authentication). 167 pages, 86 route handlers. |
| Presentation | Server components + shared UI/page-block components; root metadata from settings; dashboard/admin layouts gate by session/role. |
| API | `src/app/api/**` — all `runtime='nodejs'`, `dynamic='force-dynamic'`; REST-style handlers for auth, commerce, CMS, community, learning, notifications. |
| Domain services | `src/lib/{auth,session,rbac,admin-guard,entitlements,access,commerce,cart,media,email,notifications,cms/store,settings}.ts`. |
| Adapters | `@libsql/client` singleton (`turso.ts`); Flutterwave v3 (`flutterwave.ts`); Cloudinary signed upload; Nodemailer SMTP; AI providers. |
| Persistence | **One** libSQL/Turso database holding identity, sessions, content, commerce, entitlements, notifications, audit, media metadata and email outbox. 17 migrations applied. |
| Background | No durable queue. One HTTP cron route `/api/cron/publish-scheduled`; notification broadcasts are inline `void` promises. |

## Authentication / RBAC

scrypt hashes with random salt + `timingSafeEqual`; opaque 256-bit session tokens stored only
as SHA-256 hashes in `sessions`; httpOnly/SameSite=Lax cookies (Secure in production). Roles
are relational (`roles`, `permissions`, `role_permissions`, `user_roles`) with fail-closed
checks; `admin-guard.ts` requires an admin-level relational role.

## Payment processing

Server-authoritative price resolution; pending order written before gateway init; Flutterwave
hosted redirect; webhook verifies `verif-hash` and re-verifies the transaction via
`GET /v3/transactions/{id}/verify`; tx_ref, amount and currency checks; `processed_events`
idempotency; fulfilment grants enrolments/entitlements and clears cart.

## Storage / email / notifications

`MEDIA_DRIVER=local` writes to `public/media` at runtime; Cloudinary is supported via signed
uploads. Email sends inline SMTP or writes an `email_log` outbox row; in-app notifications
persist to `notifications`. No email queue.

## Environment variables / external services

`.env.example` documents `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`, `NEXT_PUBLIC_BASE_URL`,
`TRUST_PROXY_HEADERS`, `AUTH_PASSWORD_PEPPER`, `FLW_*`, `MEDIA_DRIVER`, `CLOUDINARY_*`,
`EMAIL_DRIVER`, `SMTP_*`, `ALLOW_DEV_MAIL_TOKENS`, `CRON_SECRET`, AI keys. Note:
`AUTH_PASSWORD_PEPPER` was documented but never consumed; `CRON_SECRET` missing from the
example (fixed in Phase 4 docs). Current `.env.local` uses placeholder Flutterwave keys and
local file DB/email drivers — **no live external services are configured**.

## Single points of failure

1. One DB URL/token/client, no retry/failover; outage breaks auth, pricing, checkout and CMS.
2. Local filesystem media by default — lost on restart, instance-local on multi-node.
3. In-process `Map` rate limiter — multiplied limits across instances; key spoofing via XFF
   unless `TRUST_PROXY_HEADERS=true` (Phase 4 fix).
4. Synchronous email/broadcasts — slow SMTP blocks requests; crash loses work.
5. No durable payment reconciliation queue — a lost webhook leaves an order pending.
6. Cron depends on an external HTTP caller with no scheduler config in the repository.

## Duplicated / coupled logic

* "Is free" / price resolution exists in at least six places with slightly different rules
  (`content.ts`, `commerce.ts`, `cart.ts`, `access.ts`, `entitlements.ts`, inline enrol/claim).
  `access.ts:24` historically treated a missing price as free while `entitlements.ts` did not.
* `commerce.ts` is a god module (pricing, orders, payments, coupons, entitlements, membership,
  refunds, audit) with dynamic-import cycle breaks.
* Role truth is split between `users.role`/`profiles.role` and `user_roles` with a sync helper.
* Entity/permission maps duplicated (`cms/store.ts` ENTITIES vs `admin-guard.ts` permission map).
* Cookie name hardcoded in three places; runtime `CREATE TABLE` in two request handlers.
* Legacy Stripe/Firebase residue remains in migrations/scripts (no live SDK dependency).

## Deployment configuration

Only `dev/build/start/lint/type-check/test` scripts; no Dockerfile, Procfile, vercel.json,
CI workflow or prestart migration hook. `database/schema.sql` is a stale 10-table snapshot
that does **not** reflect migrations 0002–0017; any deploy following
`PRODUCTION-CHECKLIST.md` to apply it would create an unusable database.

## Fixes applied in Phase 4

* `TRUST_PROXY_HEADERS` gate + bounded eviction in `rate-limit.ts`; documented in `.env.example`.
* Profile API now returns a safe projection (no `password_hash`).
* Share expiry compared numerically (ISO vs `datetime('now')` bug fixed).
* Blog/lesson HTML sanitized on write and render.
* Strict upload filename validation (`isSafeUploadName`) in `lib/media.ts` and both upload APIs.
* Orders idempotency UNIQUE removed via migration 0017; orders can be retried after failure;
  `failOrder()` records failed checkouts.
* Refund idempotency and external-refund reconciliation corrected.

## Remaining architectural work (not done)

Provision remote Turso + deploy-time migrations; Cloudinary in production; shared rate limiter;
email/payment queues; error boundaries/structured logging; consolidate pricing/access/role
logic; remove legacy residue; add CI.
