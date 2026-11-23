# Phase 3 — Assignment grading implementation

Date: 2026-11-23.

## Previous state
`assignment_submissions` existed with grade/feedback/status columns, students could submit via
`/api/assignments`, but there was no read API, no grading API, no staff inbox, no student
history, no release control, no file upload UI and no link to progress/marks.

## Implementation
* `database/migrations/0015_assignment_grading.sql` (additive, applied) — `updated_at`,
  `graded_by`, `graded_at`, `released` (default 0), `resubmit_count`, `attempt`, unique
  `(uid, lesson_id, attempt)` plus status/lesson indexes. Existing rows renumbered safely.
* `src/app/api/assignments/route.ts` — session-scoped list (grades/feedback hidden until
  released), create new attempt, resubmit via PATCH. Client-supplied uid/grade/status ignored.
* `src/app/api/assignments/[id]/route.ts` — single submission (owner or staff); PATCH grading
  (grade/feedback/status/released) restricted to `requireAdminPermission(LESSONS_MANAGE)`.
* `src/app/api/admin/assignments/route.ts` — staff inbox with `courseId`, `lessonId`, `uid`,
  `status` filters and server-side `page`/`pageSize` with totals.
* `src/app/api/admin/assignments/[id]/file/route.ts` — staff-only attachment download.
* `src/components/admin/AssignmentInbox.tsx` + `/admin/assignments` — filters, table, detail,
  grade/feedback/status/release form, loading/error/empty states, attachment download link.
* `src/app/dashboard/assignments/page.tsx` — student submission history with status and
  released grade/feedback.
* `src/components/learning/LessonPlayer.tsx` — assignment form now supports file attach via
  `/api/assignments/upload` (MIME/extension/size checks, entitlement required) plus text.
* `src/app/dashboard/marksheet/page.tsx` — graded results appear in the mark sheet.
* Nav links added to admin and student dashboards.

## Database changes
One additive migration; no destructive updates; multiple attempts preserved as separate rows.

## Verification
Browser/API E2E with temporary QA admin/student (data cleaned afterwards):
* admin creates assignment course/lesson → PASS;
* student enrolls and submits text → PASS (submission row created);
* student sees own submissions → PASS;
* student PATCH grade attempt → **403 Forbidden** (privacy enforced);
* admin inbox lists submission → PASS; admin grades (88, "Good work", released) → PASS;
* student sees grade/feedback on `/dashboard/assignments` after a fresh login → PASS;
* mark sheet shows grade 88 → PASS;
* file upload with valid text file → 201; `.svg` upload → 415; browser-fetch upload stored a
  media row → PASS.

## Remaining limitations / status
* Complete and verified: submission, grading, release, student visibility, privacy, mark sheet,
  basic file upload and validation.
* Implemented but partially verified: staff attachment download endpoint (code + auth path,
  not downloaded through the browser in this run); pagination UI click-through.
* Not implemented: automatic progress advancement on grade (intentionally avoided — no
  reference rule), instructor-specific assignment ownership beyond RBAC permission, and
  rich file preview in the inbox (download only).
