# Book reader parity report

Date: 2026-11-23.

## Reference evidence

No authentic reader screenshot was available. The reconstruction uses direct evidence from:

* `_reference/site/www.savvypro.org/_next/static/css/bba21c04c9008d1b.css` —
  `._criClmMnu*` (top bar), `._left_sidebar_crse{width:400px}`,
  `._criClmSdbr_itm_top` / `._criClmSdbr_itm` (light chapter header),
  `._criClmSdbr_lsn_lst` (lesson padding), `._chemark_done` (green check),
  `._criClmSdbr_prcntgCrcl` (progress ring), `._criClmSdbr_itm_srch` (search),
  `._lesson_title` (bordered title), `._criClm_content{margin-left:400px,...padding-bottom:74px}`.
* `_reference/site/cdn.ezycourse.net/_next/static/chunks/33834-*.js` — antd Tabs
  (`course_watch_sidebar_tabs`, "Course content"/"Transcript"/"Notes"), button labels
  "Complete & Continue" / "Complete Course", `course_watch_logo` sizing.
* `_reference/site/cdn.ezycourse.net/_next/static/chunks/53072-*.js` — lesson rows and
  "Course completion" box.

## Changes implemented

| Element | Before | After |
|---|---|---|
| Top bar | `#0e1320`, 25×37 base64 logo fragment, 31px ring, 28px close | `#00192a`, 170×33 local full logo, `#6d6969` divider, 35px conic progress ring, 30px close, 12px/25px padding |
| Sidebar | 380px from `md`, purple chapter banners, purple completion circles, no tabs/search | 400px from `xl`, light `#f7f9fa` chapter header with `#d1d7dc` border and green ring, timeline rows `12px 7px 12px 53px`, green 20px checks, active row `#d1d7dc`, antd-style tabs, working lesson search |
| Notes tab | `SidebarTabs` dead code | functional for books: fetches `/api/reading/notes` and lists notes |
| Content | `md:ml-380`, top 134px, bottom 64px, grey title chip | `xl:ml-400`, top 72px, bottom 74px, bordered `_lesson_title`-style heading |
| ReaderTools | defaults 15px/2.1, fixed 760px maxWidth, highlights could be saved but not viewed | defaults 18px/1.7 (matching backend), `maxWidth:min(760px,100%)`, Highlights panel with list/delete |
| Bottom bar | always "Complete & Continue"; non-reference Hide/Show Bar | "Complete Course" on final chapter; Hide/Show Bar removed |
| Markdown | plain text only | sanitised Markdown/HTML rendered with `.reader-prose` typography (see markdown report) |

## Verification (browser, dev server)

* 1440px screenshot: `/tmp/opencode/after-student-books-start-where-you-are-book-read-d.png`
  — 56px dark bar, 400px sidebar, light chapter header, timeline, bottom action.
* 390px screenshot: same path, `-m.png` — sidebar becomes off-canvas drawer; content fills width.
* Chapter navigation, Notes tab, search field, settings sliders, bookmark/highlight/note
  panels and progress POST were exercised through the UI/API.
* Markdown test book created through CMS API and opened in reader: `<h1>`, `<ul>` and
  blockquote rendered; injected `<script>` removed (see `UI_UX_TEST_RESULTS.md`).
* No horizontal overflow at 1440/1280/1024/768/390/360 on the tested routes.

## Remaining limitations

* No vendor screenshot → rule-level parity only; pixel comparison impossible.
* Full-screen mode and page-turn/keyboard shortcuts are **not implemented**: no
  reference-backed evidence was found for them; not invented.
* Reading history is persisted and shown on `/dashboard/reading`, not inside the reader.
* Most seeded chapters have no body text (reference supplied titles/structure only);
  administrators can now supply real content via Markdown upload.
* Bookmark/highlight text offsets are still 0 (no scroll-offset capture in the reference
  implementation); progress itself persists correctly in `book_progress`.
