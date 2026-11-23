# Student Portal Test Report

**Date:** 2026-11-22

## Verified capabilities

| Area | Evidence |
|---|---|
| Registration/login | First-party Turso auth; email verification required for access |
| Dashboard | Enrolled courses, library, memberships, orders, certificates and profile from the user's own DB rows |
| Courses | Curriculum gated on real enrollment; `/api/progress` persists completion and resume position |
| Assessments | Quizzes and assignment submissions persisted with grade/feedback fields |
| Certificates | Issued only after server verifies all lessons; notification on issue |
| Books/reader | `hasBookAccess()` gate; chapter progress, bookmarks, highlights, notes and preferences persisted per user |
| Notifications | Inbox, unread counts and announcements; mark-one/mark-all read |
| Profile | First/last name, email change with re-verification, password change, self-service deletion |

## Isolation

Every student API derives the uid from the verified Turso session cookie;
client-supplied user ids are ignored. All data-access functions filter by that
uid. Access checks fail closed (anonymous / expired / denied).

## Not exercised end-to-end

Browser journeys with live Flutterwave test credentials were not run in this
environment; the Playwright spec is skipped when credentials are absent.
