# Phase 2 product parity report

Date: 2026-11-23. Project: `lena/`. This report is based on source inspection, direct DB
queries, API calls and real browser workflows executed in this session — not on the claims of
earlier reports.

## 0. Evidence rules and limitations

* SavvyPro is EzyCourse-hosted. No authenticated reference account was supplied, and none was
  bypassed. **No claim is made about having inspected the original student/admin dashboard.**
* `_reference/` contains 544 files: 322 JS chunks (including both old `fb86…` and newer
  `4315b58e…` builds), 193 HTML pages, 10 CSS files and a handful of images/fonts. It contains
  **no reader/watch screenshots**. `.shots/*-ref.png` are original marketing/auth captures;
  `.shots/*-clone.png`, `.current-shots/*` and `lena/public/screenshots/*` are clone captures.
  Therefore all reader parity statements are **code/CSS-level, never pixel-level**.
* Public `https://www.savvypro.org/`, `/books/` and a course-detail page were fetched
  unauthenticated (200); authenticated reader URLs were not attempted.
* Temporary QA admin/student accounts and all books/courses created for testing were deleted
  from `local.db` after verification (verified 0 remaining).

---

## 1. Audit of the last UI/UX restoration

Verified independently in source and browser:

| Area | Result | Evidence |
|---|---|---|
| Shared container | Working | `layout.ts CONTAINER='container mx-auto'`; `PageBlocks` strips inner `.container`; header/footer/dashboard/admin all use it |
| Dashboard cards | Working | 3 DB-derived links with pointer/hover/focus; clicking each reached `/dashboard/courses`, `/dashboard/community`, `/community` |
| Navbar auth state | Working | `SiteHeaderServer` seeds the session; anonymous shows no Messages/Notifications/Profile/Cart and shows Sign up/Login; authenticated shows the rail |
| Active navigation | Working | Exactly one `#3a34df` item with `aria-current` on `/`, `/dashboard`, `/dashboard/profile`, `/courses`, `/learning-with-a-coach` |
| Reader restored styling | Working | 56px `#00192a` bar, 170×33 logo, 35px ring, 400px sidebar, light chapter headers, green checks, tabs/search, 72px content offset |
| Markdown persistence | Working | Upload → parse → preview → save → CMS PATCH → DB chapters JSON → reader render; XSS tests pass |
| Checkout/cart/payments/entitlements | Still wired | Server-priced cart, deterministic pending-order keys, signed webhook verification, entitlement grants unchanged by UI work |

**Regressions found and fixed in this phase**

| ID | Issue | Root cause | Fix |
|---|---|---|---|
| R-1 | `overflow-x:hidden` still clipped ~90 captured pages | `PageBlocks` injected compiled CSS from `pageblocks/css.ts`, which did not filter the property (only `inline.ts` did) | `css.ts:declarations()` now drops it in all device blocks |
| R-2 | Malformed chapter JSON saved "successfully" and rendered as empty | `fromForm()` kept raw invalid strings; `parse()` silently falls back to `[]` | `CmsManager.save()` validates JSON and required fields before any request |
| R-3 | Narrow fallback templates expanded to 1400px | unlayered `.container` beat layered `max-w-3xl` utilities | Added `NARROW`/`NARROWER` wrappers |
| R-4 | Nav links had no visible focus state | only `.ui-focus` existed | Added `focus-visible:` to nav classes |
| R-5 | Second `.md` import replaced the first chapter | upload selector did not advance after adding | Selector now advances to the new chapter |
| R-6 | Admin small-screen overflow (8px) | grid children with automatic min width | `min-w-0` on admin aside/main |
| R-7 | Admin "Pricing" heading dark-on-dark | token mismatch | Corrected heading token |

---

## 2. Deep reader comparison (feature-by-feature)

Statuses: Complete / Partially complete / Missing / Broken / Unable to verify.

| Feature | Reference evidence | Reconstruction | Status / gap |
|---|---|---|---|
| Watch route | `pages/student/courses/[course_id]/watch/[lesson_id]-b1d9c899689dbcfc.js` + `watch-7119…js`, APIs `getCourseDetailsToWatch` | route + shell redirect exist | Partially complete — `enrollment_id`, bundle/source params, `share-lesson` absent |
| Top bar | live `33834…js`: `course_watch_topbar`, `bg-ezy-gray-900` 56px, 36px Ant ring; legacy CSS `#00192a`, 35px ring | legacy styling: `#00192a`, 35px ring, 170×33 logo | Partially complete — matches legacy build, not current `#101828`/36px build; no Grade/marksheet |
| Sidebar | live `--course-watch-sidebar-width:23.75rem` (380px); legacy `._criClm_content{margin-left:400px}` | 400px at `xl` | Partially complete — legacy geometry |
| Tabs | `course_watch_sidebar_tabs`: content / transcript / notes (with addon gates) | content + book-only Notes tab | Partially complete — transcript missing |
| Lesson list | `course_watch_lesson`, `side_progress_line`, `FREE PREVIEW`, lock/playing ARIA states; legacy 53px padding + connector | accordion, 53px padding, green checks, search | Partially complete — no FREE PREVIEW badge/lock/playing states/duration |
| Video notes | four `/student/lesson-note/*` APIs, timestamp, edit/delete, seek cue event | no video notes; only book notes | **Missing** on course watch |
| Transcript | module `47402`: search, language select, cues, auto-scroll | none | **Missing** |
| Search | transcript search; legacy `._criClmSdbr_itm_srch` CSS only | lesson-title filter | Partially complete — inferred from CSS |
| Progress/completion | `completeLessonV2`, watch-time model, `Mark Incomplete`, `Complete & View answers`, badges/motivation | `/api/progress`, `Complete & Continue`/`Complete Course` | Partially complete — watch-time and variants missing |
| Typography/theme/bookmarks/highlights | **No evidence** in 322 chunks; font-size strings are builder-toolbar only | `ReaderTools` provides them | **Unable to verify / non-reference extension** (retained from prior product requirement) |
| Player toolbar | Vidstack: PIP, cast, fullscreen, ±10s, speed/quality, thumbnails | native `<video>/<audio>` controls | Partially complete |
| Description / Discussion, marksheet, review modal, social share | present in recovered chunks | absent | **Missing** |
| Lesson types | 13 types incl. scorm, survey, ppt, live, certificate | 7 types | Partially complete |
| Mobile | off-canvas below `xl` | drawer below `xl` | Partially complete (no reference screenshot) |

**Cannot be verified:** pixel fidelity of any reader screen; runtime layout of the newer
`4315b58e` watch build; lesson-search behaviour (CSS only); EzyCourse backend semantics; exact
video-player rendering (key chunk absent); free-preview/drip/badge visuals.

---

## 3. End-to-end workflows executed

### Book publishing + reading (QA admin and student; data cleaned up)

| Step | Result |
|---|---|
| Admin creates book (CMS API → Turso) | PASS |
| Upload cover → media row + `cover_media_id` patch | PASS |
| Upload 2 chapters as Markdown through **admin UI** (parse → preview → add → save) | PASS after R-5 fix |
| Publish book | PASS |
| Student library lists published book | PASS |
| Free claim grants access | PASS |
| Reader renders Markdown `<h1>`, list, quote; no `<script>` | PASS |
| Chapter navigation | PASS |
| Note + highlight + font-size change saved to `/api/reading/*` | PASS (DB rows asserted) |
| Leave and return: preference persists | PASS |
| Paid book: locked chapter body absent, paywall shown | PASS |

### Course lifecycle (data cleaned up)

Admin create course → chapter → lesson with content → free price → publish → discover in
`/courses` DB catalogue; student enroll → player → complete lesson → dashboard progress →
DB/API progress rows: **12/12 PASS**.

### Communities and groups

| Feature | Actual | Status |
|---|---|---|
| DB spaces/posts/comments | real Turso rows | Complete |
| Public `/community` list | switched from in-memory demo store to `listSpaces()` | Fixed this phase |
| Public `/community/[id]` | was a generic placeholder; now renders DB-backed `GroupFeed` | Fixed this phase |
| Admin group management | no page; now `/admin/community` with CMS + pricing | Fixed this phase |
| Post/comment author | hardcoded `Learner`; now session name | Fixed this phase |
| Post counts | hardcoded `0`; now `COUNT(*)` | Fixed this phase |
| Dashboard nav | no Community/Groups entries; added | Fixed this phase |
| Paid group gate | checked `product` while prices are `community`; aligned types | Fixed this phase |
| Group join/membership table, post deletion, notifications on join | none | **Missing** |
| Assignment review/grading | submissions written, no read/grade API | **Missing** |
| Transcript / video notes / marksheet | absent | **Missing** |

---

## 4. Security and data integrity (negative tests executed)

| Test | Result |
|---|---|
| Student GET admin APIs (users, CMS, prices, memberships, roles, entitlements) | 403 on all |
| Student POST admin CMS | 403 |
| Student POST Markdown parse | 403 |
| Invalid/missing webhook `verif-hash` | 401 / 401 |
| Cross-user `uid` query params | ignored; session-scoped responses |
| Paid book content without entitlement | hidden; paywall shown |
| Markdown `<script>`, `onerror`, `javascript:`, `data:`, protocol-relative URLs | stripped by sanitizer (unit tests) |
| Invalid Markdown file type (.html) | HTTP 415 |

**Fixed this phase:** CMS import no longer bypasses per-entity permissions; destructive
unseeded "Teacher" role option removed; registration now honours `allowRegistration` setting;
community access type aligned.

**Remaining security gaps:** SVG uploads allowed from same origin; read endpoints (CMS list,
export, roles, media, audit) use coarse `getAdminIdentity()`; refund API does not require
`status='paid'` and swallows gateway errors; settings body is mass-assigned without validation.

---

## 5. Visual regression

Screenshots captured at 1440/768/390 for: homepage, courses, books, login, cart, community,
student dashboard/courses/community, course player, admin overview/books/courses/lessons/
community, book reader. Files: `/tmp/opencode/p2-*.png` and `/tmp/opencode/{before,after}-*.png`.

* No horizontal overflow at 1440/1280/1024/768/390/360 on public/student/admin routes after
  R-6 (the only remaining 8px overflow at 360 was fixed).
* Admin header/white-content contrast, reader chrome and course player use the shared tokens.
* No original reader screenshot exists, so reader visual parity remains **unverified pixelwise**.

---

## 6. Prioritised gap report

Severity: P0 security/data integrity → P1 broken core workflows → P2 missing business →
P3 reader parity → P4 visual/polish.

| ID | Feature/page | Expected | Actual | Evidence | Root cause | Severity | Fix / status | Verification |
|---|---|---|---|---|---|---|---|---|
| G-01 | CMS bulk import | per-entity permission | any admin-ish role could overwrite any entity | `cms/import/route.ts:10-17` | `getAdminIdentity()` only | P0 | Fixed: `requireAdminPermission` per entity | source + tsc |
| G-02 | "Teacher" role | real RBAC role | stripped roles, granted none | `users/page.tsx` option; `rbac.ts` seeds | unseeded role | P0 | Fixed: option/enum removed | source |
| G-03 | Webhook/idempotency/payments | signed, verified, unique | already hardened in previous phase | `webhooks/flutterwave`, `commerce.ts` | — | P0 | Complete | negative tests 401 |
| G-04 | Course/book creation with default form | saves | NOT NULL failure | `CmsManager.fromForm` | empty numeric → null | P1 | Fixed: numeric defaults + validation | source + tsc + E2E API create |
| G-05 | Lesson content authoring | edit all lesson types | `content:{}` only | `CurriculumEditor.tsx:41-45` | no editor | P1 | Fixed: per-lesson content editor (HTML/media/questions/duration/drip/prereq/publish) | tsc; UI panel added |
| G-06 | Course thumbnail | upload + attach | impossible | no field/picker | no UI | P1 | Fixed: cover field + MediaLibrary on courses + Copy ID | source |
| G-07 | Public catalogues | show DB content | static captured trees | `courses/books page.tsx` | static blocks | P1 | Fixed: DB catalogue section appended | browser: new course/book discoverable |
| G-08 | Public community detail | working feed | generic placeholder | `community/[id]/page.tsx` | static template | P1 | Fixed: GroupFeed | source |
| G-09 | Community admin | CRUD groups | none | no nav/page | missing | P2 | Fixed: `/admin/community` | browser screenshot |
| G-10 | Post attribution/counts | real author/count | `Learner`, `0` | community APIs | hardcoded | P2 | Fixed | source |
| G-11 | Registration setting | closes signup | inert | `settings.ts` only caller was settings route | no consumer | P2 | Fixed: register route gate | source |
| G-12 | Assignment submission UI | form for `asgmt` | checked `asgmnt` | `LessonPlayer.tsx:260` | typo | P1 | Fixed | tsc |
| G-13 | Assignment grading inbox | review/grade | none | `assignment_submissions` insert-only | missing | P2 | **Not implemented** | — |
| G-14 | Video notes / transcript | per reference chunks | none | JS chunk evidence | missing | P3 | **Not implemented** | — |
| G-15 | Marks/discussion/share/marksheet | per reference chunks | none | JS chunk evidence | missing | P3 | **Not implemented** | — |
| G-16 | Community membership/join | persisted members | no table/API | schema | missing | P2 | **Not implemented** | — |
| G-17 | Settings: maintenance/site name/SEO | runtime effect | persisted only | `settings.ts` | no consumers | P2 | Partially fixed (registration) | — |
| G-18 | Pagination/loading/error states | consistent | mostly absent across admin | admin components | not built | P4 | **Not implemented** | — |
| G-19 | SVG upload XSS | safe | allowed same-origin | `admin/media/route.ts:10` | MIME allowlist | P0 | Fixed: SVG/HTML/JS MIME + extension denied | source + tsc |
| G-20 | Refund API | only paid orders; gateway errors surfaced | any order; errors swallowed | `commerce.ts:317-323` | missing checks | P1 | Fixed: paid-only guard, gateway errors propagate to admin UI | source + tsc |
| G-21 | Reader pixel parity | vs original | impossible | no vendor screenshots | evidence gap | P3 | Unable to verify | — |

## 7. Technical verification

* `npx tsc --noEmit`: 0 errors after all Phase 2 edits.
* `npm test`: **43/43 tests pass** in 10 files (`EXIT=0`, 836s).
* `npm run build`: **exit 0, 213 pages** (new `/admin/community` and public `/community/[id]`
  routes included). Reference-layer guard passes.
* Browser: E2E workflows, negative security tests and responsive overflow checks above.

## 8. Honest conclusion

The platform now supports real admin content management, DB-backed catalogues, book Markdown
publishing, course authoring/progress and community groups, with core workflows verified in a
browser and against the database. It is **not** complete parity: the original's authenticated
reader features (transcript, timestamped video notes, marks/discussion/share, richer player,
current-build styling) are absent or only approximated, and no original reader screenshot
exists to prove visual fidelity. Remaining P0/P1 gaps are listed above rather than hidden.
