# Student dashboard completeness report

Date: 2026-11-22. No authenticated reference dashboard was available (EzyCourse SaaS), so
this report measures data integrity, authentication scoping and presence of every workflow
required by the mission — not visual parity with an inaccessible reference.

## Verified data sources (authenticated user, from Turso)

| Section | Source | Status |
|---|---|---|
| Overview tiles | `listEnrollments(uid)`, active memberships, community posts by session user | VERIFIED (previous literal `Group: 0` replaced) |
| My Courses | enrollments + `lesson_progress` join (`dashboard/courses/page.tsx`) | VERIFIED |
| My Books | `listBooks()` + `hasBookAccess(uid, book)` + `access_grants` | VERIFIED |
| Reading progress | newly added `/dashboard/reading`: `book_progress`, bookmarks, highlights, notes, reading history | VERIFIED |
| Memberships | user-scoped memberships query | VERIFIED |
| Orders | user-scoped `/api/orders` | VERIFIED |
| Certificates | `listCertificates(uid)` + public verify + SVG download | VERIFIED (auto-issue fixed) |
| Notifications | header dropdown now fetches real inbox; full page existed | VERIFIED |
| Profile / security | name, email re-verification, password change, self-delete | VERIFIED |
| Community / appointments / webinars / AI | DB-backed lists and actions | VERIFIED |

## Defects found and fixed

1. Certificate auto-issue failed every time (`name: ''` vs `min(1)`); name now optional with
   server-side profile fallback — `api/certificates/route.ts`, `LessonPlayer.tsx`,
   `ReaderChrome.tsx`.
2. Opening a chapter reset its completion via `/api/reading/position`; now position-only
   writes never touch completion.
3. Library linked to the static progress-less reader and showed no progress; now links to
   `/student/books/[slug]/read` and displays per-book progress bars.
4. Header notifications showed "You are all caught up" unconditionally; now fetches
   `/api/notifications?limit=5`.
5. Dashboard "Group" tile was hardcoded `0`; now counts real community posts.
6. "Copy lesson link" button had no handler; added `CopyLinkButton`.
7. Book progress and reading APIs accepted arbitrary `bookId`; now gated by `hasBookAccess`.
8. Appointments booking wrote the row then returned 500 due to `profiles.id` (column is
   `auth_user_id`); fixed.
9. ICS downloads were unauthenticated and enumerable; now session + ownership scoped.
10. Webinar times were hardcoded "7 days from now 18:00 UTC"; now uses `webinars.starts_at`.

## Remaining gaps

* No dedicated routes for assignments, quizzes, grades, bookmarks or reading history beyond
  the consolidated `/dashboard/reading` page (APIs for quizzes/assignments exist and persist
  submissions, but grades/feedback are never read back in the UI).
* Certificate "Enrolled Date" and "Social Share" columns still show `—`; pagination controls
  are decorative.
* `AccountSettings.tsx`: social links/About, 2FA, "Additional Information" and notification
  sound controls are decorative (local state only). Client password minimum (6) differs from
  server (8).
* Course grid pagination is fake (page 2 unreachable); covers use base64 placeholders.
* Header messages dropdown tabs are inert.
* Reading themes apply to content only, not the reader chrome; in-book search and read-aloud
  are absent.
* Most lesson bodies are empty (`{"html":"","pending":true}`) because the reference archive
  supplied titles/structure but not prose — 1,106 lessons, only 4 with real media.

## Isolation and security

All student APIs derive uid from the verified session cookie; no client-supplied uid is
trusted. Access checks fail closed (anonymous/expired/denied). Paid book content and locked
lesson media are no longer serialized to unauthorised clients.
