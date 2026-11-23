# Phase 4 — Database integrity and recovery

Date: 2026-11-23. Read-only inspection of all 17 migrations plus `local.db` queries.

## Baseline findings (measured)

* `PRAGMA integrity_check = ok`; `PRAGMA foreign_key_check` returned 0 rows; 69 tables;
  17/17 migrations applied.
* Declared FKs exist but are not consistently enforced in app code; libSQL local connections
  have FK enforcement on by default (`PRAGMA foreign_keys=1`), so a table rebuild needed an
  explicit PRAGMA toggle (migration 0017).
* Orphan/denormalised data (legacy Firebase era): 21 profiles, 19 enrollments, 10 access
  grants, 96 lesson_progress rows, 12 certificates, 43 login_history rows and 12 community
  posts reference no `users` row. One orphan `user_roles` row has `super_admin` — inert today
  because auth requires a `users` row, but it should be retired.
* Duplicate default prices: 76 `is_default=1` rows across 43 groups (32 groups had >1).
* 2 assignment rows had `grade` with status `<> graded`; 1 had `released=1` on an ungraded row.
* `database/schema.sql` covers only 10 of 69 tables; `PRODUCTION-CHECKLIST.md` still says to
  apply it. Migration runner is non-transactional and lacks down/rollback support.

## Multi-step operations that can partially succeed

| Operation | Failure window |
|---|---|
| Create order | order + item insert → gateway init → payment_reference update; gateway failure left an orphan pending order (fixed). |
| Fulfil order | grants → order paid → coupon increment → notification/audit; claims and fulfilment were separate, so a failure could leave paid-but-unfulfilled or stuck event (improved; not fully atomic). |
| Refund | gateway refund → revoke → status update; failure after gateway success left access active (external-refund path fixed, admin path still sequential). |
| Register / set role | multiple independent writes across `users`, `profiles`, `user_roles` — observed instructor/student role drift. |
| CMS publish | entity update, revision snapshot and audit are separate writes. |
| Grade assignment | update then best-effort audit; no student notification. |
| Migration apply | per-statement execution; partial run leaves unversioned schema. |

## Fixes applied

* `database/migrations/0017_integrity.sql` (applied to `local.db`, data preserved):
  - rebuilt `orders` to drop the blocking UNIQUE on `idempotency_key`, added
    `expires_at`, `cancelled_at`, `failure_reason`, recreated all indexes;
  - demoted duplicate default prices and added partial unique index
    `(entity_type, entity_id, currency) WHERE is_default = 1` (76 → 43 defaults);
  - declared `book_progress` and its unique index in the migration set (previously runtime-only);
  - normalised graded/ungraded assignment status.
* `commerce.ts`: `failOrder()` records failed checkouts; gateway init failures no longer leave
  a blocking pending order; `releaseEvent()` lets failed fulfilment/refund retries proceed;
  external refunds reconcile locally without a second gateway charge.
* Webhook/callback share idempotency claims.
* `media.ts` no longer derives file extensions from unsanitized names.

## Remaining risks

* No FK enforcement guarantee for remote Turso; orphan rows not quarantined.
* No `payments`/`refunds` ledger; payment history relies on order status + audit log.
* No transactional boundaries via `client.batch()` for fulfilment, registration, role sync or
  CMS multi-writes; no rollback/down migrations.
* No backup/restore scripts and **no tested restoration** — do not claim backups work.
* `database/schema.sql` remains stale; the production checklist must point to migrations.

## Recovery guidance

Before any schema change: copy `local.db` (or use `turso db dump` for remote), verify the copy,
and test restoration into a temporary database before applying. Migration 0017 was applied to
a copy first and verified (orders indexes, default price count) before touching `local.db`.
