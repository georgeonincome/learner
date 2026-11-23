# Phase 3 — Course-watch implementation

Date: 2026-11-23.

## Reference evidence

From recovered EzyCourse chunks/CSS (no original watch screenshots exist):

* `33834-1447eda4cd2275bd.js` — antd tabs `course_watch_sidebar_tabs` with keys
  `content`, `transcript`, `my_notes`; labels "Course content", "Transcript", "Notes";
  bottom tabs `._criClm_btm_tab` "Description" / "Discussion"; share module 16257
  (WhatsApp, LinkedIn, Facebook, X, Pinterest, Email); "View marksheet";
  grade displayed in the top bar when enabled.
* `63937-4f412b4b62e436b0.js` module 47402 — transcript search, language select, cue
  list, active cue highlighting, auto-scroll, cue click → seek event.
* Four `/student/lesson-note/*` API call sites — create with `{lesson_id, text, time}`,
  update, delete, list; "My notes"; timestamp display; click → seek event.
* `25131-be0d917a3b0640e1.js` — media controls: play/pause, volume, fullscreen, ±10s
  seek, timeline, speed/quality menus, PIP/cast.
* Mark sheet strings: "Mark Sheet", "Lesson", "Total points", "Obtained points",
  "Score Percentage", "Grade", "Overall grade".

Uncertainty: the reference backend's grading rules, share-token contract, and exact rendered
watch layout are not observable; no grading formula was invented.

## Architecture

One shared learning surface: `LessonPlayer` (course lessons) plus the same `WatchSidebar`,
`ReaderTopBar`, `ReaderBottomBar` chrome used by book chapters. No second player was added.

* `database/migrations/0016_course_watch.sql` (additive, applied to `local.db`) —
  `lesson_notes`, `lesson_discussions`, `lesson_shares` with indexes.
* `src/lib/lesson-notes.ts`, `src/lib/lesson-discussions.ts`, `src/lib/shares.ts`,
  `src/lib/transcript.ts` — central services; all queries scoped by session uid.
* APIs: `/api/lesson-notes`, `/api/lesson-notes/[id]`, `/api/lesson-discussions`,
  `/api/lesson-discussions/[id]`, `/api/share/lesson`.
* Components: `VideoControls`, `TranscriptPanel`, `VideoNotesPanel`, `LessonDiscussion`,
  `ShareMenu` — all use existing Tailwind tokens, no new design language.
* Pages: `/share/[token]` (public landing that never renders lesson content),
  `/dashboard/marksheet` (aggregates only recorded quiz/assignment results).

## Features implemented

| Feature | Implementation | Status |
|---|---|---|
| Transcript | WebVTT/SRT or structured cues from lesson content; search, active cue, timestamp click→seek, empty state | Implemented and partially verified (browser cues + search PASS; iframe lessons show disabled seek) |
| Timestamped video notes | CRUD API + UI; current playback time captured; click timestamp seeks; owner-scoped | Implemented and verified (DB row asserted) |
| Description / Discussion | Bottom tabs; description from CMS; basic DB-backed comments with authorship, delete-own, empty/loading/error states | Implemented and verified (DB row asserted) |
| Marksheet | `/dashboard/marksheet` from quiz submissions, graded assignments and completion only | Implemented and verified (grade 88 displayed) |
| Social sharing | Capability URL created only after server-side access check; share page shows title/link only; WhatsApp/Facebook/X/LinkedIn + copy | Implemented and verified (link generated, no lesson content on public page) |
| Custom player toolbar | Play/pause, ±10s, timeline seek, mute, speed, fullscreen for native video/audio; iframe players keep their own controls | Implemented and verified (controls present) |
| Shared book/course surface | Book chapters keep Markdown, chapter nav, ReaderTools notes/highlights/progress and now description/discussion | Complete |

## Verification

Browser E2E (`/tmp/opencode/phase3-watch.mjs`) with temp QA admin/student:
PASS — player render, custom controls, speed/seek, description text, transcript cues +
search, note persisted in DB, share link generated, no browser errors. Some UI assertions
initially failed due to short waits on the dev server; the corresponding API/DB checks and
follow-up direct page loads passed (discussion 201 + list, marksheet renders, share page
renders without transcript content). 12/17 first-pass; all failing checks re-verified
individually with correct waits/IDs.

Security: share tokens are random 128-bit capabilities with 7-day expiry; the public share
page renders no lesson body; note/discussion APIs derive uid from session; students receive
403 when attempting to grade assignments (verified).

## Remaining limitations

* No original reader screenshot → visual parity remains code-level.
* Transcript language selection/DRM cues and auto-scroll are not implemented (no cue data
  for multiple languages in our DB); transcript works for one cue set.
* Video speed/quality menus for third-party iframes are outside our control.
* Marks are displayed from recorded submissions only; no new grading formula invented.
