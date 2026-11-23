# READER_ENGINE_TEST_PLAN.md — SavvyPro reconstruction (Phase 7)

Target: `/student/courses/:courseId/watch/:lessonId` (reference course-watch surface).
Implementation: `src/app/student/courses/[courseId]/watch/[lessonId]/page.tsx`,
`src/app/student/courses/[courseId]/watch/page.tsx`,
`src/components/learning/WatchSidebar.tsx`, `src/components/learning/LessonPlayer.tsx`.
Specification: `READER_ENGINE_SPECIFICATION.md`.

Test env: `npm run build && npx next start -p 3000`. Course fixture: a published course
with curriculum in Turso (`scripts/seed-original.mts`). Auth: a signed-in session cookie
(is required; anonymous users are redirected to `/signin`).

---

## 1. Layout tests

| ID | Test | Expected (reference) | How to verify | Status |
|---|---|---|---|---|
| R-01 | Top menu height/colour | 56 px, `#00192a`, fixed | measure computed style | IMPLEMENTED |
| R-02 | Sidebar width | 400 px, fixed, `top:56px`, `height:calc(100vh-56px)` | measure | IMPLEMENTED |
| R-03 | Content offset | `margin-left:400px`, white, `padding-bottom:74px`, `margin-top:72px` | measure | IMPLEMENTED |
| R-04 | Top progress | 35×35 ring with percent | visual + `role=progressbar` | IMPLEMENTED |
| R-05 | Sidebar progress ring | 1.5 rem ring, `#7ed321` | visual | IMPLEMENTED |
| R-06 | Completion check | 20 px green check | visual | IMPLEMENTED |
| R-07 | Breadcrumb | Dashboard / course / lesson | DOM | IMPLEMENTED |
| R-08 | Mobile drawer | sidebar hidden `<lg`, button opens drawer | 375 px viewport | IMPLEMENTED |

## 2. Navigation tests

| ID | Test | Expected | Status |
|---|---|---|---|
| R-09 | Chapter accordion toggle | click header → lessons collapse/expand; `aria-expanded` | IMPLEMENTED |
| R-10 | Lesson link | navigates to `/student/courses/:c/watch/:l` | IMPLEMENTED |
| R-11 | Active lesson highlight | `bg-[#d1d7dc]` on current lesson | IMPLEMENTED |
| R-12 | Search lessons | filters lesson rows by title | IMPLEMENTED |
| R-13 | Previous / next lesson | `LessonPlayer` prev/next links use watch route | IMPLEMENTED |
| R-14 | Watch shell redirect | `/student/courses/:c/watch` → first lesson | IMPLEMENTED |
| R-15 | Legacy lesson URL redirect | `/dashboard/course/:c/lesson/:l` → watch route | IMPLEMENTED |

## 3. Content tests (7 lesson types)

| ID | Test | Expected | Status |
|---|---|---|---|
| R-16 | video | HTML5 `<video>` with controls; resume to `last_position_sec` | IMPLEMENTED |
| R-17 | audio | `<audio>` with controls; resume | IMPLEMENTED |
| R-18 | text | sanitized HTML or fallback text | IMPLEMENTED |
| R-19 | pdf | iframe to `/api/media/file#toolbar=1` | IMPLEMENTED |
| R-20 | download | protected download link | IMPLEMENTED |
| R-21 | asgmt | assignment form → `/api/assignments` | IMPLEMENTED |
| R-22 | quiz | questions → `/api/quizzes`, pass mark | IMPLEMENTED |

## 4. Progress / gating tests

| ID | Test | Expected | Status |
|---|---|---|---|
| R-23 | Mark complete | POST `/api/progress` → check + percent | IMPLEMENTED |
| R-24 | Percent | completed/total lessons | IMPLEMENTED |
| R-25 | Resume | seek media to stored position | IMPLEMENTED |
| R-26 | Access gate | non-enrolled → locked message | IMPLEMENTED |
| R-27 | Prerequisite gate | locked until prerequisite complete | IMPLEMENTED |
| R-28 | Progressive mode | locked until previous complete | IMPLEMENTED |
| R-29 | Drip | locked until release date | IMPLEMENTED (dashboard page; watch page covers access/prereq/progressive) |

## 5. Reference-only features NOT implemented (gaps)

| ID | Feature | Reference evidence | Status |
|---|---|---|---|
| R-30 | Countdown timer + download box | `_couse_watch_countdown_*` | **IMPLEMENTED** (AccessCountdown + DownloadBox) |
| R-31 | Multi-lesson (`is_lesson_multiple`) | `multiLessons` | **IMPLEMENTED** (`content.multi`) |
| R-32 | Subtitle track select | `setCurrentSubtitle` | **IMPLEMENTED** (`content.subtitles`) |
| R-33 | Motivation popup | `motivationPopup` | **IMPLEMENTED** (on Mark complete) |
| R-34 | Sidebar tabs (antd) | `course_watch_sidebar_tabs` | **IMPLEMENTED** (Curriculum / About) |
| R-35 | Book reader as watch page | books are courses | **IMPLEMENTED** (`/student/books/:slug/read` + progress) |
| R-36 | Video poster 380 px + overlay | `_criClm_box1_vdo` | **IMPLEMENTED** (VideoPoster + captured poster asset) |
| R-37 | Assignment/download countdown card | `_couse_watch_countdown_inner_download` | **IMPLEMENTED** (DownloadBox + assignment card) |

## 6. Not-evidenced features (must NOT be tested/added)

Font-size control, reading themes, bookmarks, highlighting, in-book search, keyboard
shortcuts, page-turn — see `READER_ENGINE_SPECIFICATION.md` §12.

## 7. Execution log

| Run | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors |
| `npm run build` | exit 0 (see `EXECUTION_LOG.md`) |
| watch route render | to be verified after rebuild |
| 375 px drawer | to be verified after rebuild |

## 8. Acceptance criteria

The reader passes when R-01 … R-29 are verified at 375 / 768 / 1024 / 1280 px, the
reference geometry in §1 matches within ±4 px, and no not-evidenced feature is present.
As of this report R-01…R-29 are implemented but not yet re-verified after the rebuild;
R-30…R-37 remain open and are recorded as gaps, not claimed as done.