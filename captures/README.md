# SavvyPro Reference Captures

Real captured reference data from **https://www.savvypro.org** (logged-in member
session), used to rebuild the webapp 1:1. Captured 2026-12-02.

## Structure

| Folder | What's inside |
|--------|---------------|
| `pages/` | One folder per captured page. Each has `rendered.html` (post-hydration DOM), `inline.css`, `css-links.json`, `script-srcs.json`, `api.json` (all `/api/` responses with bodies). `*-lessons/` folders hold per-lesson reader text (`lessons.json`). |
| `pages/ref-49795/` | The course-watch / reader reference for **course 49795** (`/student/courses/49795/watch/739645`) — `rendered.html`, `watch-data.json` (full curriculum structure), `all-lessons.json` (all 19 real lesson bodies), `course-details.json`. |
| `course-data/` | `courses.json` — 11 captured courses / 134 lessons with full real text. `inventory.json` — page capture index. |
| `reference-css/` | `community.css` (715 community rules), `feed.css` (509 feed/chat rules) extracted from the reference stylesheets. |
| `saved/` | The original full "Webpage, Complete" save (`page.html` + `files/` with all CSS/JS/images). |
| `capture-scripts/` | Playwright/CDP scripts used to capture (connect over CDP, crawl, extract lesson content). |

## Key captured pages (`pages/`)
- `community-834`, `community_834` — advanced member community view
- `dashboard`, `dash-*` — student dashboard (profile, memberships, courses, certificates)
- `watch-*`, `bundle-watch-*` — course player / reader (ebooks, audiobooks, courses)
- `course-detail_*` — public course sales pages
- `checkout_*` — checkout pages
- `home`, `books`, `learn-digital`, `private-lessons`, `cmo-services`, `contact` — public marketing

## The reader page we're replicating (course 49795)
- Reference: `pages/ref-49795/rendered.html` + `watch-data.json` + `all-lessons.json`
- Built page: `/student/courses/49795/watch/739645`
- Layout: sticky 56px topbar (`course_watch_topbar`, bg-ezy-gray-900) · 380px sidebar (`course_watch_*` chapters/lessons) · content (`_criClm_box1` → `_course_player_content_header_title` → `_quiz_course_txt`) · fixed bottom bar.
- **Sidebar**: light-gray (`ezy-gray-100`) curriculum panel, centered sticky "Course content" tab (full-width purple ink bar), no search box, full-width purple chapter header with progress ring, reference lesson type glyph. `Sidebar trigger` pill **tracks the sidebar edge**: at the sidebar's right edge (x=380) when open, sliding to the page's left edge (x=0) when collapsed; label **Close** when open, **Open** when collapsed. Clicking collapses the sidebar (width → 0) and the content + bottom bar automatically expand to fill the freed space.
- **Bottom bar** (`web-student-bottom-bar`, `Student Course Curriculum Button`): **one button** only — `Complete & Continue` (`_btn_complete _btn1`) / `Mark Incomplete` (`_btn_incomplete _btn1`) — and its width auto-tracks the sidebar: `xl:w-[calc(100%-23.75rem)]` when open → `xl:w-full` when collapsed. `Curriculum Button Toggle` ("Hide Bar"/"Show Bar" with the exact captured chevron SVG) at bottom-right.

## Auth / security
- Captured via the user's real browser over Chrome DevTools Protocol (CDP).
- **No credentials are stored here** — session tokens/cookies were removed after capture.
- The live site is Cloudflare/WAF-protected; headless browsers are blocked, so captures used the real browser + same-origin APIs.