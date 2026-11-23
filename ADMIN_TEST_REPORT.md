# Administrator Control Panel Test Report

**Date:** 2026-11-22

## Verified capabilities

| Area | Evidence |
|---|---|
| Dashboard | Async server component; every figure from Turso aggregates (`src/lib/analytics.ts`) |
| Content CRUD | `/api/admin/cms/[entity]` — create, update, delete, duplicate, publish, schedule, unpublish, reorder, revision restore |
| Audit | Every mutation snapshots a revision and writes `audit_log`; `/admin/audit` displays it |
| Users | `/api/admin/users` reads `users`; role, suspend/reactivate/delete and validated CSV import endpoints |
| Roles | `/admin/roles` edits role permissions and creates custom roles; `roles.manage` enforced |
| Entitlements | Grant/revoke per user and per membership tier |
| Orders | Webhook-driven Flutterwave fulfilment/refund records; revenue analytics |
| Media | MIME/size-validated uploads in `media`; private file proxy |
| Settings | `site_settings` in Turso, no in-memory state |
| Notifications | Broadcasts, announcements and templates with `notifications.manage` |
| Support | Request triage with `support.manage` |

## Permission enforcement

Backend checks were added to every mutating admin route. `admin` holds
operational permissions but not `roles.manage` or `platform.manage`;
`content_manager` holds only content/media permissions; `instructor` holds
course/lesson permissions. `requireAdminPermission()` returns 403 on a missing
permission. Tests confirm the `admin` role cannot call `roles.manage`.

## Not exercised end-to-end

Interactive browser journeys require a seeded admin account in the local Turso
database; the Playwright admin spec exists but was not run here.
