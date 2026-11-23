# UI/UX test results

Date: 2026-11-23. Browser: headless Chromium (Playwright), dev server on port 3000.

## Navbar (verified in browser)

| Scenario | Result |
|---|---|
| Anonymous `/` | nav = 8 items, exactly 1 purple (`Home`), `aria-current=page` on Home; no Messages/Notifications/Profile/Cart controls; Sign up + Login visible |
| Authenticated `/` | same nav, 1 purple (`Home`); Messages/Notifications/Profile/Cart present; Sign up/Login absent; no logged-out flash (session seeded server-side) |
| Authenticated `/dashboard` | exactly 1 purple: `MY DASHBOARD` |
| Authenticated `/dashboard/profile` | exactly 1 purple: `MY DASHBOARD` (nested route) |
| `/courses` | exactly 1 purple: `Courses` |
| `/learning-with-a-coach` | exactly 1 purple: `Private Lessons` |
| Notification badge | shows unread count only (cart count no longer leaks into the bell) |

## Dashboard cards (verified by clicking)

| Card | Destination after click | Notes |
|---|---|---|
| Courses (0) | `/dashboard/courses` | pointer cursor, aria-label, hover/focus styles |
| Communities (0) | `/dashboard/community` | DB-backed count, zero still navigable |
| Group (0) | `/community` | DB-backed count, zero still navigable |

## Reader (verified in browser at 1440 and 390)

* 56px dark bar with 170×33 logo, divider, clamped title, 35px progress ring.
* 400px sidebar with antd-style tabs, working lesson search, light chapter headers,
  green completion checks, Notes tab loading real DB notes.
* Chapter navigation, reading settings, bookmark/highlight/notes panels, progress POST
  and off-canvas mobile drawer all present and wired to APIs.
* Screenshots: `/tmp/opencode/after-student-books-start-where-you-are-book-read-d.png`
  and `-m.png`.

## Markdown (verified through admin APIs + reader)

| Check | Result |
|---|---|
| Valid `.md` upload | HTTP 200; title from H1; sanitised HTML contains `<h1>`, no `<script>` |
| Invalid `.html` upload | HTTP 415 |
| CMS create test book with markdown chapter | HTTP 201 |
| Reader render | `<h1>` present, 2 list items rendered, no `<script>` element |
| Test book cleanup | deleted via CMS API |

## Responsive overflow

Checked `/`, `/courses`, `/books`, `/blog`, `/dashboard`, `/admin` at
**1440, 1280, 1024, 768, 390, 360px**: `document.documentElement.scrollWidth -
clientWidth <= 2` on every page (0 flagged overflows).

## Technical checks

* `npx tsc --noEmit`: PASS (0 errors, run after all edits).
* `src/lib/markdown.test.ts`: 4/4 PASS (GFM rendering, XSS stripping, safe URLs, Unicode).
* `npm test`: **43 tests / 10 files PASS** (`EXIT=0`, 745s).
* `npm run build`: **exit 0, 219 pages**, reference-layer guard passes.
* Production smoke (`next start`): admin header now `#090e21` with off-white text,
  admin page heading `#212529`; no console errors on `/`, `/courses`, `/books`, `/blog`,
  `/dashboard`, `/admin`.

## Known limitations

* No authenticated vendor screenshots → reader parity is rule-level (captured CSS/JS),
  not pixel-level.
* Full-screen mode, page-turn/keyboard shortcuts and in-reader reading history were not
  added: not evidenced in the reference capture.
* Most seeded book chapters contain no body prose; Markdown upload now allows admins to
  provide it.
