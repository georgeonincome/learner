# Administrator control panel completeness report

Date: 2026-11-22. No administrator reference interface exists (EzyCourse SaaS backend is not
capturable), so this report measures completeness against the full platform requirements in
the mission and against the implementation's own CMS schema.

## What was verified as real, DB-backed functionality

* `/admin` overview — real Turso aggregates (`src/lib/analytics.ts`).
* `CmsManager` (`/admin/books`, `/admin/courses`, `/admin/memberships`, `/admin/posts`,
  `/admin/pages`, `/admin/testimonials`) — real CRUD, revisions, publish/schedule/unpublish,
  duplicate, SEO fields (`/api/admin/cms/[entity]` → `src/lib/cms/store.ts`).
* Audit log (`/admin/audit`), notifications (`/admin/notifications`), roles/permissions
  (`/admin/roles`), support triage (`/admin/support`), user suspension/CSV import
  (`/admin/users`), settings persistence (`/admin/settings`).

## Gaps found in this session and their status

| Area | Gap | Fix applied | Status |
|---|---|---|---|
| Roles | UI role dropdown wrote only `users.role`; relational `user_roles` ignored; self-escalation possible | `setUserRole` syncs both; elevated-role guard + self-change block | VERIFIED |
| Orders | Admin list used legacy role column; read-only with no refund action | RBAC check switched to `hasPermission(ORDERS_VIEW)`; new `POST /api/admin/orders/[id]/refund` + Refund button | VERIFIED |
| Memberships | Subscriptions list called user-scoped `/api/memberships` | New `/api/admin/memberships` (all subscribers + renew/cancel/activate) | VERIFIED |
| Pricing | No admin way to change course/book prices | New `/api/admin/prices` (CRUD, permission-scoped) + `AdminPricesPanel` on books/courses | VERIFIED |
| Access | Entitlements API existed with no UI | `AdminAccessPanel` wired into `/admin/users` | VERIFIED |
| Books | No cover/file media fields in CMS form | Added `cover_media_id` / `file_media_id` to `CmsManager` book fields | VERIFIED |
| Archive/restore | Delete was hard delete; restore of deleted row threw "Not found" | Soft delete via `status='archived'`; archive/restore actions + buttons | VERIFIED |
| Media | Upload/list only, no delete | Documented (not yet implemented) | NOT IMPLEMENTED |
| Curriculum | Lesson content/duration/drip/prerequisites not editable in UI | Documented (not yet implemented) | NOT IMPLEMENTED |
| Preview | No draft preview token/route | Documented | NOT IMPLEMENTED |
| Blog taxonomy | `blog_categories` CMS entity not exposed in nav; no tags/comments | Documented | NOT IMPLEMENTED |
| Settings | Persisted but never consumed at runtime | Documented | IMPLEMENTED BUT NOT CONNECTED |
| In-memory stubs | `/api/admin/courses`, `/api/admin/posts` mutate a global array | Documented; no UI callers | IMPLEMENTED BUT NOT CONNECTED |

## Permission enforcement

Every `/api/admin/**` route performs `getAdminIdentity()` or `requireAdminPermission()` as
its first statement. Remaining hygiene issues:

* `/api/admin/cms/export` and `/import` require only `getAdminIdentity()`, so an instructor
  can bulk-import any CMS entity (privilege gap).
* Page-level guards exist only on `/admin` layout and `/admin/audit`; other pages render
  but their data APIs return 403 for unauthorised actors.
* Role assignment endpoint forbids self-modification and restricts `super_admin` to
  `roles.manage` holders (fixed this session).

## Operation matrix (summary)

Books: create/edit/publish/schedule/unpublish/duplicate/archive/restore ✅; chapter upload
as JSON text ✅ (no visual organiser); preview ❌; per-book analytics ❌.
Courses: create/edit/publish ✅; modules/lessons by title ✅; resource/assessment editor ❌;
pricing ✅ (new panel); enrolments list ❌.
Memberships: tiers CRUD ✅; pricing ✅; subscriptions/cancel/renew ✅; tier entitlement UI ❌
(API exists).
Students: view/search/suspend/reactivate ✅; access grants ✅; edit profile/suspend
details/progress/transactions/activity ❌.
Blog: CRUD/publish/schedule ✅; categories entity exists but no page ❌; tags/comments ❌.
Platform: analytics/audit/notifications/settings ✅; orders read ✅; refunds/coupons/media
delete ❌.
