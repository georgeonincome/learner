# Phase 4 — Flutterwave payment audit

Date: 2026-11-23. Official docs consulted live: v3 webhooks, transaction verification,
refunds, `POST /v3/payments`, OpenAPI, and v4 webhook/idempotency docs. **No secret key values
are reproduced.** No live or sandbox credentials were configured (`FLW_SECRET_KEY` placeholder),
so real settlement was not executed.

## Lifecycle as implemented

`createCheckout`/`createCartCheckout` → server-authoritative price → pending order + idempotency
key → `POST /v3/payments` → hosted redirect → webhook (`verif-hash`) → `verifyTransaction` →
tx_ref/amount/currency checks → event claim → `fulfillOrder` → entitlements + order paid + cart
clear → receipt (best-effort). The browser callback also verifies but is not the default redirect
target.

## Test matrix (code-level + local mock/negative tests)

| Scenario | Status | Evidence |
|---|---|---|
| Successful single-item payment | Covered by tests | `tests/integration-api.test.ts` asserts paid order, tx id, enrollment |
| Successful multi-item cart | Implemented, untested | `commerce.ts` grants each `order_items` row |
| Failed / cancelled / pending | Partial — no DB status transition | webhook ignores non-successful; `failOrder()` now records init failures; no explicit `cancelled` event handling |
| Delayed confirmation | Implemented, untested | event claim released on fulfil failure so retries work |
| Duplicate webhook | Covered by tests + improved | `claimEvent` + duplicate response; release-on-failure added |
| Invalid hash | Covered by tests | missing/wrong hash → 401; now uses `timingSafeEqual` |
| Incorrect tx_ref | Implemented + hardened | missing `verified.tx_ref` now fails closed (was fail-open) |
| Incorrect amount | Covered by tests | exact minor-unit match |
| Currency mismatch | Implemented this phase | webhook + callback now compare `verified.currency` to `order.currency` |
| Expired checkout | Implemented partially | `orders.expires_at/cancelled_at` added by migration 0017; no expiration cron yet |
| Refund request | Code only | admin endpoint guarded by `ORDERS_MANAGE`; gateway status must be `completed` |
| External refund webhook | **Fixed this phase** | old code called the refund API again (double refund) and misread `data.id`; now `recordExternalRefund` reconciles locally using `TransactionId` |
| Repeated refund | Implemented | `refundOrder` early-returns on `status='refunded'`; webhook event claim prevents duplicates |
| Refund failure | Improved | non-completed gateway status throws; webhook releases the event so Flutterwave retries |

## Critical issues found and fixed

1. **Repeat purchase impossible** — `orders.idempotency_key` had a UNIQUE constraint while the
   app checks only *pending* duplicates. Migration 0017 rebuilds `orders` without that UNIQUE
   constraint (all rows preserved) and adds expiry/cancellation columns.
2. **Pending order orphaned on gateway failure** — `initializePayment` was called after writing
   the order with no rollback. Both checkout paths now call `failOrder()` on gateway error.
3. **Double refund** — refund webhooks invoked `refundOrder()`, which calls the gateway again.
   Replaced with `recordExternalRefund()` (no gateway call) using the refund event's
   `TransactionId`.
4. **Inverted refund idempotency** — `if (!claimEvent(...))` skipped the first event and
   processed duplicates. Corrected, with release-on-failure retry support.
5. **Currency not validated** — added to webhook and callback.
6. **Fail-open tx_ref** — missing `verified.tx_ref` now rejected.
7. **Webhook/callback race** — callback now shares the webhook's event claim.
8. **Receipt failure rolled back fulfilment semantics** — receipt is now best-effort after the
   order is paid.

## Official-doc divergences (documented, not all changed)

* v3 uses static `verif-hash`; v4 uses HMAC-SHA256 over the raw body with
  `flutterwave-signature` and different event field names. This integration is **v3-only**;
  switching the dashboard to v4 would reject all webhooks (fail closed).
* Docs allow `amount >= expected` with excess refund; implementation requires exact equality.
* Webhook verification failures return 400/500 rather than the recommended 200, which invites
  pointless retries. Changing this would break existing negative tests, so it was left and
  documented.
* No `payment_events` ledger stores raw payloads/decisions; auditability is limited to
  `processed_events` and `audit_log`.
* No `X-Idempotency-Key` is sent to the gateway (v3 has no header; v4 would require it).

## Remaining blockers

* **Requires external service:** sandbox keys and a dashboard-configured webhook hash are
  necessary for real hosted checkout, real transaction ids, real refund statuses and live
  webhook delivery. Do **not** claim live payments work.
* **Incomplete:** explicit failed/cancelled state transitions, order-expiry cron, payment ledger,
  v4 compatibility.

## Tests executed in this phase

* `npx tsc --noEmit` — 0 errors after fixes.
* `npm test` — see final report (existing 43 tests; webhook hash, amount mismatch, duplicate
  delivery and idempotent fulfilment still asserted).
* Negative API probes: missing/invalid webhook hash → 401; student admin access → 403 (Phase 2/3).
