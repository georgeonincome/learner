# Phase 4 — End-to-end and reliability test log

Date: 2026-11-23. All temporary accounts/content were deleted after testing.

## Workflows previously executed and re-checked in Phase 4

| Journey | Result | Evidence |
|---|---|---|
| Student register → verify → login → profile | PASS (prior phases; auth regression tests pass) | `tests/auth-integration.test.ts`, 4 tests |
| Course create → lesson → assignment → publish → enrol → submit → grade → feedback | PASS (Phase 3 E2E, fresh-login persistence checked) | `PHASE_3_ASSIGNMENT_GRADING.md` |
| Book create → Markdown chapters → publish → claim → read → notes/highlights → resume | PASS (Phase 2/3 E2E) | `PHASE_2_PRODUCT_PARITY_REPORT.md` §3 |
| Community create → join → post → leave → admin roster | PASS (Phase 3 E2E) | `PHASE_3_COMMUNITY_IMPLEMENTATION.md` |
| Transcript search/seek, timestamped notes CRUD, discussion, share link, mark sheet | PASS (Phase 3 browser/API) | `PHASE_3_COURSE_WATCH_IMPLEMENTATION.md` |
| Cart → checkout → free entitlement / paid webhook fulfilment (mock) | PASS at code/API level; **live settlement not tested** | `tests/integration-api.test.ts` |
| Settings save → rendered footer/metadata | PASS on shared-footer pages | `PHASE_3_SETTINGS_AUDIT.md` |

## Multi-user isolation test (Phase 4, large fixture DB)

Two authenticated students were enrolled in the same course and each created a timestamped
lesson note via `POST /api/lesson-notes`:

* Student 1 saw only `student1 private note` (count 1).
* Student 2 saw only `student2 private note` (count 1).
* Student 2 deleting student 1's note → **404 `{"ok":false}`**; note remained intact.
* Both notes were then deleted by their owners.

Conclusion: per-student data separation holds for lesson notes under concurrent-like access.

## Persistence checks

Prior phases verified persistence after page refresh, logout/login, and a new browser session
for book progress, notes/highlights/preferences, course progress, assignment grades/feedback,
community membership and settings. No new persistence regression was found in Phase 4.

## Email and notification audit

| Workflow | Implementation | Status |
|---|---|---|
| Registration verification email | `sendEmail` in `register` route; outbox row in dev | Stored/delivered via configured driver only |
| Password reset email | `request-reset` → `sendEmail` | Same |
| Resend verification / email change | `sendEmail` | Same |
| Purchase receipt | `sendEmail` in webhook (best-effort after fulfilment) | Same |
| Enrolment notification | `notifyFromTemplate('enrollment')` → in-app row | Implemented |
| Certificate notification | `notifyFromTemplate('certificate')` | Implemented |
| Password security notice | `notifyFromTemplate('password_security')` | Implemented |
| Lead magnet / booking / webinar emails | `sendEmail` with templates | Implemented via driver |
| Payment failure email | none | **Missing** |
| Assignment submission / grading notification | none | **Missing** |
| Discussion activity / community membership notification | none | **Missing** |
| Email templates with `channel='email'` seeded in 0006 | never dispatched as email | **Incomplete** |

No SMTP service is configured locally; `EMAIL_DRIVER=outbox` writes to `email_log`. Do **not**
claim emails were delivered. A real delivery service and queue are required.

## Error-handling probes (Phase 4)

* Missing/invalid webhook hash → 401; student admin API access → 403; student grading → 403;
  cross-user note deletion → 404; invalid/`.svg` upload → 415; paid content without entitlement
  → paywall. No 500s observed in these negative probes.
* Remaining weakness: many handlers still return raw `err.message`; no `error.tsx` /
  `global-error.tsx` exists, so unexpected UI failures show the default Next.js error page.
