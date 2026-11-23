# SavvyPro — Security Specification

## 1. Identity & sessions

- All identity data lives in Turso (`users`, `sessions`, token tables). No external
  identity provider is used.
- Passwords are salted and hashed with scrypt; plaintext is never stored.
- Login sets an httpOnly, SameSite=Lax `lena_session` cookie containing an opaque
  256-bit token; only its SHA-256 hash is stored in `sessions`.
- Sessions expire after 5 days (30 with remember-me) and are deleted on logout,
  password change or account suspension.
- Email verification is required for enrolment, checkout and certificates.
- Login attempts (success and failure) are recorded in `login_history` with IP
  and user agent; auth endpoints are rate limited.

## 2. Authorisation

- Relational RBAC: five seeded roles and 19 granular permissions in Turso.
- `getAdminIdentity()` + `requireAdminPermission()` enforce checks in every
  mutating admin route; CMS entities map to specific permissions.
- `canUserAccessResource()` is the single server-side access decision for all
  protected content; it fails closed on error and honours expiry.
- All student data reads filter by the uid from the verified session; client
  supplied user ids are ignored.

## 3. Input/output safety

- Mutating endpoints validate payloads (zod / explicit checks) and return 400
  on malformed input; mutating APIs are rate limited.
- SQL uses bound parameters; CMS dynamic columns are whitelisted.
- React escapes output; untrusted rich text is never injected as raw HTML.
- Uploads enforce a MIME allowlist and 50 MB limit; private files are served
  through an authorising proxy.
- CSP and security headers are configured in `next.config.js`; Flutterwave
  hosts are explicitly allowed.

## 4. Payments

- Prices are resolved from the `prices` table; client amounts are ignored.
- A pending order with a unique `flutterwave_tx_ref` is written before checkout.
- Webhooks require the `verif-hash` header to equal
  `FLW_WEBHOOK_SECRET_HASH` (fail closed when unset).
- Every successful charge is re-verified against the Flutterwave API; amount,
  currency and tx_ref must match the order. Events are claimed idempotently.
- The browser callback also re-verifies via API; a `status=success` query string
  never marks an order paid.
- Refunds are recorded audibly; no card data is handled by the application.

## 5. Auditability

`audit_log` records content CRUD, role changes, role assignment, entitlement
grant/revoke, settings changes, broadcasts, support updates, order fulfilment
and refunds, and self-service account deletion.

## 6. Production checklist

- Set `TURSO_DATABASE_URL` / token and all `FLW_*` keys including the webhook hash.
- Enforce HTTPS so the session cookie carries the Secure flag.
- Apply migrations and take a database backup before release.
- Configure the Flutterwave webhook URL to `/api/webhooks/flutterwave`.
- Use a shared rate-limit store for multi-instance deployments.
