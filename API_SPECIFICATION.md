# SavvyPro — API Specification

All endpoints are Next.js route handlers under `src/app/api`, runtime `nodejs`,
data routes `force-dynamic`. Sessions are verified server-side from the
httpOnly `lena_session` cookie against the Turso `sessions` table.

## Conventions

- `401` — no/invalid session. `403` — insufficient permission.
- `400` — validation failure. `404` — not found. `429` — rate limited.
- Client-supplied user ids, prices, amounts and permissions are never trusted.

## Authentication (first-party, Turso)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | public | Create user + verification token |
| POST | `/api/auth/login` | public | Verify password, create session, set cookie |
| POST | `/api/auth/session` | public | Alias of login |
| POST | `/api/auth/logout` | session | Revoke session in DB + clear cookie |
| GET | `/api/auth/me` | optional | Current user or `null` |
| POST | `/api/auth/verify-email` | token | Verify email |
| POST | `/api/auth/resend-verification` | session | Resend verification |
| POST | `/api/auth/request-reset` | public | Password reset token |
| POST | `/api/auth/reset-password` | token | Set new password |
| POST | `/api/auth/change-password` | session | Change password, revoke sessions |
| GET/POST/PATCH/DELETE | `/api/auth/profile` | session | Profile read/update/delete (DELETE needs `confirm=DELETE`) |

Local/dev transports return `devVerificationToken` / `devResetToken` in the
response so journeys can be completed without an email provider.

## Catalog & commerce (Flutterwave)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| GET | `/api/cart` | optional | Cart contents |
| POST | `/api/checkout/session` | verified session | Server-priced Flutterwave checkout init |
| POST | `/api/coupons/validate` | optional | Server-side coupon validation |
| POST | `/api/enrollments` | verified session | Free self-enrolment only |
| GET | `/api/orders` | session | Own orders (admin: all) |
| POST | `/api/webhooks/flutterwave` | `verif-hash` | Signed webhook, API re-verification, idempotent fulfilment/refund |
| GET | `/api/payments/flutterwave/callback` | gateway | Re-verifies transaction then redirects to receipt |
| GET/POST | `/api/memberships` | session/public | Plans / purchase |
| POST | `/api/memberships/cancel` | session | Cancel own subscription |
| GET | `/api/memberships/gate` | session | Entitlement probe |

Webhook security: `verif-hash` must equal `FLW_WEBHOOK_SECRET_HASH`; each
successful charge is re-verified with `GET /v3/transactions/{id}/verify`, and
the verified amount/currency/tx_ref must match the pending order. Events are
claimed once in `processed_events`.

## Learning & reading

| Method | Path | Auth |
|---|---|---|
| GET/POST | `/api/progress` | session |
| POST | `/api/books/progress` | session |
| GET/POST/DELETE | `/api/reading/bookmarks` | session |
| GET/POST/DELETE | `/api/reading/highlights` | session |
| GET/POST/DELETE | `/api/reading/notes` | session |
| GET/POST | `/api/reading/preferences` | session |
| GET/POST | `/api/reading/position` | session |
| GET | `/api/reading/history` | session |
| GET/POST | `/api/quizzes` | session |
| GET/POST | `/api/assignments` | session |
| GET/POST | `/api/certificates` | verified session |
| GET | `/api/certificates/download` | session |

## Access, notifications & support

| Method | Path | Auth |
|---|---|---|
| GET | `/api/access/check` | optional |
| GET | `/api/access/entitlements` | session |
| GET | `/api/notifications` | session |
| PATCH | `/api/notifications` | session (mark all read) |
| PATCH | `/api/notifications/[id]` | session |
| GET/POST | `/api/support` | session/public |

## Administration (permission-guarded)

| Path | Required permission |
|---|---|
| `/api/admin/analytics` | `analytics.view` |
| `/api/admin/roles`, `/api/admin/roles/[slug]` | `roles.manage` |
| `/api/admin/users`, `/api/admin/users/[uid]/roles` | `users.view` / `users.manage` |
| `/api/admin/users/[uid]/status` | `users.manage` |
| `/api/admin/users/import` | `users.manage` |
| `/api/admin/entitlements` | `users.view` / `users.manage` |
| `/api/admin/tiers/[id]/entitlements` | `memberships.manage` |
| `/api/admin/cms/[entity]` and `[id]` | entity-specific permission |
| `/api/admin/media` | `media.manage` (upload) |
| `/api/admin/settings` | `settings.manage` |
| `/api/admin/notifications` | `notifications.manage` |
| `/api/admin/support` | `support.manage` |
