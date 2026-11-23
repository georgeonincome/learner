# Security Test Report

**Date:** 2026-11-22

| Control | Result |
|---|---|
| Admin endpoints guarded | PASS — all mutating routes call `getAdminIdentity()` / `requireAdminPermission()` |
| Student isolation | PASS — all reads filter by verified session uid |
| Session security | PASS — Turso sessions, opaque token, SHA-256 storage, expiry + revocation, no demo fallback |
| Password storage | PASS — scrypt with random salt; no plaintext in DB (test asserts) |
| Role scope | PASS — `platform.manage` only for Super Admin; test confirms `admin` cannot call `roles.manage` |
| Anonymous / expired access | PASS — automated negative tests |
| Flutterwave webhook | PASS — `verif-hash` required, API re-verification, amount/reference match, idempotency; 401/400 negative tests |
| Callback safety | PASS — re-verifies API; query `status` never marks an order paid |
| SQL injection | PASS — bound parameters, whitelisted dynamic columns |
| File uploads | PASS — MIME allowlist, 50 MB limit, private proxy |
| Secrets | PASS — documented environment variables only; no credentials committed |
| XSS | PASS — React escaping; no raw untrusted HTML injection |

## Not performed

Live penetration testing against a deployed stack, and distributed rate-limit
stress testing (the limiter is per-process). No unprotected admin endpoints or
hardcoded access shortcuts were found in the reviewed code paths.
