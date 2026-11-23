# Book reader / course player completeness report

Date: 2026-11-22. Two readers exist:
`/read/[slug]` (public static preview) and `/student/books/[slug]/read` (DB-backed reading
engine sharing the course-watch chrome). No original authenticated reader was available:
the reference evidence is the captured course-watch CSS class family in `docs/UI-SPEC` and
the homepage/course captures.

## Feature matrix

| Feature | Status | Evidence / note |
|---|---|---|
| Fixed 56px top bar, 380px sidebar, mobile drawer | IMPLEMENTED | `ReaderChrome.tsx`, `WatchSidebar.tsx` |
| TOC / chapter navigation / prev-next | IMPLEMENTED | `WatchSidebar.tsx`, book page nav |
| Content rendering from DB chapters/lessons | IMPLEMENTED | plain text with `whitespace-pre-line`; some seed chapters contain scraped CSS junk |
| Font size / reading width / line height | IMPLEMENTED, persisted per user | `ReaderTools.tsx`, `reading_preferences` |
| Themes | PARTIAL | only the content wrapper restyles; chrome/sidebar do not |
| Bookmarks | PARTIAL | CRUD works but `position` is always 0 (no scroll offset captured) |
| Highlights | PARTIAL | API + save button; no list/delete UI, ranges always 0 |
| Notes | IMPLEMENTED (create/delete; no edit) | `ReaderTools.tsx` |
| Search / audio playback | NOT IMPLEMENTED | no reference-backed evidence of these in the captured reader |
| Progress | IMPLEMENTED in `book_progress` keyed to `(uid, book_id, chapter_index)` | persists across sessions/devices |
| Resume | IMPLEMENTED | server computes first incomplete chapter |
| Course player lesson types | IMPLEMENTED | video, audio, text, pdf, download, quiz, assignment, multi |
| Quiz grading / assignment submission | IMPLEMENTED server-side | `api/quizzes`, `api/assignments` |
| Access gating | IMPLEMENTED in UI and now in APIs | see below |

## Defects found and fixed in this session

1. **Paid book exposure:** `/student/books/[slug]/read` computed `access` but rendered all
   chapters. Now slices to `preview_chapters` and shows an Add-to-cart paywall.
2. **Progress erased on load:** `/api/reading/position` wrote `completed: 0` on every
   mount. Now completion is only written when the caller explicitly supplies it.
3. **Reading APIs unguarded:** bookmarks/highlights/notes/position and `/api/books/progress`
   accepted arbitrary `bookId`; now verify `hasBookAccess` using the DB book rule.
4. **Locked lesson content leaked:** watch page serialised full `content` even when
   `lockedReason` was set; locked lessons now receive `{}`.
5. **Certificate issue on course completion:** callers sent `name: ''`; fixed server-side.

## Progress durability

* Editing chapter text does not erase progress: keys are numeric chapter indexes, not text.
* Reordering/inserting/deleting chapters **does** remap progress to different chapters —
  documented limitation; a stable chapter content-id migration is needed.
* `book_progress` is created at runtime by `books.ts:18-33` and has no migration file —
  inconsistency with the migration system is documented in `DATABASE_AUDIT.md`.

## Not implemented / partial

* Highlights list/delete UI, real highlight ranges, in-book search, read-aloud.
* Theme applied to reader chrome and sidebar.
* Assignment file uploads (column exists, no UI).
* Server-side enforcement of `drip_offset_days`, `progressive_mode` and prerequisites in
  `/api/progress` (the watch page enforces them in the UI only).
