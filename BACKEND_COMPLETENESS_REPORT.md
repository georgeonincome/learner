# Backend completeness report

Date: 2026-11-22. Scope: auth, sessions, RBAC, cart, checkout, payments, webhooks,
entitlements, access control, API validation. Source-level audit; no markdown reports used
as evidence.

## Architecture (verified)

* **Data store:** Turso/libSQL only (`src/lib/turso.ts`). Identity, sessions, content,
  orders, entitlements, reading state and notifications are all persisted.
* **Sessions:** opaque 32-byte token, SHA-256 hash stored in `sessions`, httpOnly/Lax cookie
  (`auth.ts`, `session.ts`, `auth-constants.ts`). No JWT, no demo fallback.
* **Passwords:** scrypt with random salt, timing-safe comparison (`auth.ts`).
* **RBAC:** relational `roles` / `permissions` / `role_permissions` / `user_roles`, fail-closed
  (`rbac.ts`, `admin-guard.ts`). Legacy `users.role` now synced by `setUserRole`.
* **Pricing:** server-authoritative `prices` table, client never supplies amounts
  (`commerce.ts`, `cart.ts`). Membership tiers now fall back to `price_usd` / `price_zmw`.
* **Payments:** Flutterwave hosted redirect; webhook `verif-hash` validated; transaction
  re-verified via API with `tx_ref` and amount checks (`flutterwave.ts`, webhook route).
* **Idempotency:** `processed_events` UNIQUE claim, order-level `status === 'paid'` guard,
  deterministic per-user/per-product pending-order keys.

## Defects found and fixed in this session

| ID | Defect | Evidence | Fix |
|---|---|---|---|
| B-01 | Reset/verification tokens returned in API responses → account takeover | `api/auth/request-reset`, `register`, `resend-verification` | Gated behind `ALLOW_DEV_MAIL_TOKENS` + non-production; always use outbox transport |
| B-02 | Webhook consumed idempotency key before verification | `webhooks/flutterwave/route.ts:54-55` | Claim moved after verification, before fulfilment |
| B-03 | No duplicate-payment prevention | random `order_${uuid}` idempotency keys | Deterministic `chk_<uid>:<type>:<id>` / `cart_<uid>` + pending-order guard |
| B-04 | Membership entitlements never expired | `assignTierEntitlements(uid, id, null)` | End date read from membership and passed through |
| B-05 | Expired entitlement short-circuited other valid access sources | `entitlements.ts:151` | Deferred `expired` decision until all sources evaluated |
| B-06 | Legacy grants always denied (`SELECT status` from table with no status column) | `entitlements.ts:162-166` | Select `id` instead |
| B-07 | Missing price ⇒ free for any entity | `entitlements.ts:179-185` | Missing price now denied unless the entity's own `access` rule is `free` |
| B-08 | Free-claim removed cart items by numeric id only | `cart.ts:163-167` | Type-aware removal |
| B-09 | Admin "role" dropdown ineffective; self-escalation possible | `auth.ts:setUserRole`, `users/[uid]/roles` | Synced `user_roles`; blocked self changes and unauthorised super_admin grants |
| B-10 | Orders admin check used legacy column | `api/orders/route.ts:12` | Uses `hasPermission(ORDERS_VIEW)` |
| B-11 | Book progress/reading APIs accepted arbitrary `bookId` | `api/books/progress`, `api/reading/[resource]` | Server-side `hasBookAccess` check using DB book rule |
| B-12 | Media proxy served any media id to any enrolled user | `api/media/file` | Media id bound to lesson/book content |
| B-13 | ICS endpoints unauthenticated with guessable ids | appointment/webinar ICS routes | Session + ownership checks; random ids |
| B-14 | Webinar ICS used hardcoded date | `webinars/register/*` | Uses `webinars.starts_at` / `duration_min` |
| B-15 | `50150` had no price row | `local.db`, migration 0012 | New migration 0013 adds explicit FREE price |
| B-16 | Seed entry referenced missing script | `scripts/seed.ts:17` | Points to `seed-reference.mts` |
| B-17 | `/you-have-paid` double-encoded callback | `you-have-paid/page.tsx:31-33` | Built with `URLSearchParams` |

## Remaining gaps (documented, not fixed)

* No DB transaction around order → order_items → Flutterwave init; failure can leave
  orphan pending orders. Mitigated by deterministic keys + idempotent fulfilment, but a
  reconciliation job is still needed.
* Rate limiting is per-process and trusts `x-forwarded-for`.
* No CSRF/Origin validation on cookie-authenticated POSTs (SameSite=Lax mitigates).
* `site_settings` is persisted but no runtime code consumes the toggles.
* `/api/admin/courses` and `/api/admin/posts` remain in-memory stubs (dead code, no UI callers).

## Security verification

* Students cannot access admin APIs: every `/api/admin/**` handler calls
  `getAdminIdentity()` or `requireAdminPermission()` (source-scanned).
* Student data APIs derive uid from the session cookie; no client-supplied uid is trusted.
* Webhook rejects missing/invalid hash (401) and amount mismatch (400); tests assert this.
* File uploads: MIME allowlist + size limit + private proxy (`media.ts`, `media/file`).
* No SQL injection found: dynamic identifiers are whitelist-derived.

## Tests

`npx vitest run` — 39 tests / 9 files passed (final run). `tests/integration-api.test.ts` covers webhook
signature rejection, amount mismatch, idempotent fulfilment, enrolment creation, gating and
progress. Negative security tests are present in `src/lib/platform.test.ts`.
