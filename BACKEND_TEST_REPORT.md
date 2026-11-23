# Backend Test Report

**Date:** 2026-11-22 · **Stack:** Turso-only DB, first-party auth, Flutterwave

## Verification

| Check | Result |
|---|---|
| `npx tsc --noEmit` | PASS (0 errors) |
| `npm run build` | PASS |
| `npm test` | PASS — 33 tests, 7 files |
| Migrations `0001`–`0011` | PASS on a fresh database |

## Covered by automated tests

- **First-party auth (4 tests):** scrypt hashing, password verification,
  email/password authentication, case-insensitive lookup, password-reset token
  replacement, login endpoint validation and 401 path.
- **Flutterwave webhook (8 tests total in file):** missing/invalid `verif-hash`
  rejected with 401; re-verified successful charge fulfils the pending order and
  grants enrolment; replayed event is idempotent; amount mismatch rejected;
  gate and progress routes still behave correctly.
- **RBAC / analytics / notifications / entitlements / reading (9 tests):**
  roles and permissions seeded, backend grant/revoke, DB-derived statistics,
  notification inbox and templates, access grant/revoke/expiry, reading state.
- Cart service (3 tests): product validation, enrichement from CMS, quantity/subtotal updates, removal and key isolation.
- Validation, AI provider and ICS helpers (9 tests).

## Not verified here

- Live Flutterwave hosted checkout with real test keys (requires credentials).
- Live email/SMTP delivery (outbox driver used locally).
- Multi-instance shared rate limiting (current store is per-process).

These are environment prerequisites; the corresponding server logic is
implemented and unit/integration tested.
