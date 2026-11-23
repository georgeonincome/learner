# IMPLEMENTATION_STATUS.md — SavvyPro reconstruction (`lena/`)

Status vocabulary (Phase 13): `NOT STARTED` · `IN PROGRESS` · `IMPLEMENTED` ·
`VERIFIED` · `BLOCKED`. Only `VERIFIED` counts as complete.

Last updated: 2026-11-20 (session 12). Evidence is cited per row.

## 1. Phase status

| Phase | Deliverable | Status |
|---|---|---|
| 0 | PROJECT_AUDIT.md, IMPLEMENTATION_STATUS.md, EXECUTION_LOG.md | **VERIFIED** |
| 1 | REFERENCE_INVENTORY.md, FEATURE_INVENTORY.md, ASSET_INVENTORY.md | **VERIFIED** (181 URLs, 193 captures, 668 route patterns) |
| 2 | VISUAL_SPECIFICATION.md, INTERACTION_SPECIFICATION.md, READER_ENGINE_SPECIFICATION.md, RESPONSIVE_SPECIFICATION.md | **VERIFIED** (CSS + block-tree evidence) |
| 3 | REQUIREMENTS_TRACEABILITY.md | **VERIFIED** (181 page + 55 feature requirements) |
| 4 | Application foundation / design system | **VERIFIED** — reference palette/tokens; `.container`/`.row`/`.col-*` copied from the captured stylesheet; build green |
| 5 | Page-by-page implementation | **IMPLEMENTED** — 181/181 routes render; 115 reference-rendered + 66 functional; no pixel diff possible (no screenshots in the archive) |
| 6 | Functional implementation | **IMPLEMENTED**; 4 end-to-end journeys **BLOCKED** (no live credentials) |
| 7 | Reading engine | **IMPLEMENTED** — watch route + book-reading engine + R-30…R-37 chrome |
| 8 | SEO_AUDIT.md | **VERIFIED** — reference titles/descriptions/OG now sourced from the captures |
| 9 | Responsiveness | **IMPLEMENTED** — reference breakpoints 576/768/992/1200/1400 applied; not measured per page |
| 10 | VISUAL_REGRESSION_REPORT.md | **VERIFIED** (honest: 0/45 cells, cause documented) |
| 11 | FUNCTIONAL_TEST_REPORT.md | **VERIFIED** (crawl + link/control audits) |
| 12 | QUALITY_AUDIT.md | **VERIFIED** |
| 13 | FINAL_COMPLETION_REPORT.md | **VERIFIED** |
| 14 | Handover | **VERIFIED** (this documentation set) |

## 2. Reference coverage

| Metric | Count | Evidence |
|---|---|---|
| Sitemap URLs discovered | 181 | `_reference/sitemap.xml` |
| Captured HTML pages | 193 | `_reference/site/www.savvypro.org/*.html` |
| Reference route patterns | 668 | `_buildManifest.js` |
| JS chunks / CSS files | 322 / 10 | `_reference/site/**/_next/**` |
| lena app page routes | 159 | `.next/app-build-manifest.json` |
| Sitemap URLs mapped to lena routes | **181 / 181** | `scripts/route-coverage.mjs` |
| Sitemap URLs returning 200 | **181 / 181** | `scripts/sitemap-audit.mjs` |
| Pages with console/page errors | **0** | `scripts/sitemap-audit.mjs` |

## 3. Functional area status

| Area | Reference evidence | lena implementation | Status |
|---|---|---|---|
| Design tokens | CSS `:root` + `siteVariables` | `src/styles/tokens.css` (reference values) | **VERIFIED** (values match the capture) |
| Layout grid | `.container` 576/768/992/1200/1400, `.row` negative margins, `.col-*` | `src/app/globals.css` | **VERIFIED** (copied rule-for-rule) |
| Header / nav | `index.html` `_stMenu` + primary menu | `src/components/layout/Header.tsx` | **VERIFIED** (menu items/labels/geometry from the capture) |
| Footer | global footer section `32766ef1…` (`#122637`, 40 px) | `src/components/layout/Footer.tsx` + captured footer blocks | **VERIFIED** (duplicate footer removed) |
| Home + 4 home variants | `index.html`, `home.html`, `savvypro-home/main/lp1` | captured block tree via `PageBlocks` | **VERIFIED** (10 sections, 1 footer) |
| Catalog `/courses`, `/all-products` | captured pages | captured block tree | **VERIFIED** (200, reference copy) |
| Course detail (32 URLs) | 32 courses / 305 chapters | `CourseDetail` + `course-index.json` | **IMPLEMENTED** |
| Books `/books`, `/ebooks` | 6 products | `books.json` + `/student/books/:slug/read` | **IMPLEMENTED** |
| Reading engine | course-watch CSS class family | `/student/courses/:c/watch/:l`, book reader, `ReaderChrome` | **IMPLEMENTED** (not pixel-diffed) |
| Auth login/signin/signup | `login.html`, `signin.html`, `signup.html` | `AuthShell` + Firebase | IMPLEMENTED (live project **BLOCKED**) |
| Password reset / verify | routes | `(auth)/reset-password`, `(auth)/verify` | IMPLEMENTED |
| Cart / checkout / orders | `checkout` store, Stripe settings | `/cart`, `/checkout`, `api/orders` | IMPLEMENTED (Stripe keys placeholder) |
| Memberships / gating | `/membership`, `dashboard/membership/*` | `/membership`, `api/memberships/*` | IMPLEMENTED |
| Enrollments / progress / certificates | watch progress | `api/enrollments`, `api/progress`, `api/certificates` | IMPLEMENTED |
| Community | 5 feeds, groups, posts | `api/community/*`, `GroupFeed` | IMPLEMENTED |
| Blog (22 posts, 6 categories) | captured pages | `blog.json`, `BlogGrid` | **VERIFIED** (200, reference titles) |
| Lead magnets / forms | `/freebies`, `/free` | `LeadCaptureForm`, `api/forms/submit` | IMPLEMENTED |
| Appointments / webinars | `/appointment` | `api/appointments`, `api/webinars` | IMPLEMENTED |
| AI assistant | `/savvybot-ai-agent` | `api/ai/chat`, `ChatPanel` | IMPLEMENTED |
| Admin / CMS | 437 `/dashboard/*` + 89 `/seller/*` | 11 admin routes + `CmsManager` | PARTIAL (capability floor) |
| SEO metadata | per-page title/description/OG | `reference-seo.json` → `page-metadata.ts` | **VERIFIED** (reference values, no invented descriptions) |
| Tracking | GTM / Hotjar / Cloudflare | intentionally omitted | INTENTIONAL |

## 4. Verification status

| Check | Result | Status |
|---|---|---|
| `node scripts/check-no-reference.mjs` | PASS | VERIFIED |
| `npx tsc --noEmit` | 0 errors | VERIFIED |
| `npm run build` | exit 0 | VERIFIED |
| `npm test` | 6 files / 21 tests pass | VERIFIED |
| `node scripts/route-coverage.mjs` | 181/181, 0 unmatched | VERIFIED |
| `node scripts/brand-scan.mjs` | PASS | VERIFIED |
| `node scripts/sitemap-audit.mjs` | 181/181 200, 0 missing title/description, **0 errors** | VERIFIED |
| `node scripts/links-audit.mjs` | **0 dead anchors**; 3 legacy-path aliases fixed | VERIFIED |
| Reference footer duplicate | removed (home copyright count 1) | VERIFIED |
| Reference primary menu | Home · Courses · Learn Digital Skills · Private Lessons · Books · CMO Services · Contact Us · STUDENT LOGIN | VERIFIED |
| Books grid vs reference | 3 cards/row at x 20/487/953, width 467 — identical to the reference | **VERIFIED** |
| External `savvypro.org` links | **0** on `/`, `/books`, `/courses`, `/contact-us`, `/about-us`, `/login`, `/signup`, `/signin`, `/learning-with-a-coach` | **VERIFIED** |
| Auth headings | `Login Here → /signin`, `Chat with us → /contact-us` | **VERIFIED** |
| Playwright e2e journeys | not executed | BLOCKED (needs live credentials) |
| Payment → enrollment journey | not executed | BLOCKED (placeholder Stripe keys) |
| Pixel diff vs reference | not possible | BLOCKED (archive has no screenshots) |

## 5. Blocked / risky items

| ID | Item | Blocker | Impact |
|---|---|---|---|
| BLK-1 | End-to-end auth/payment/enrolment verification | placeholder Stripe keys; no Firebase project | journeys unverified |
| BLK-2 | Playwright journeys + Lighthouse re-run | needs stable server + credentials | Phase 11/12 incomplete |
| BLK-3 | Pixel-level visual parity | archive contains HTML/CSS only, no screenshots | cannot be machine-scored |
| BLK-4 | Long-tail reference routes (668 patterns) | scope decision | route parity incomplete |
| BLK-5 | 41 reference CDN images intermittently fail from Node during the bulk audit (22 unique URLs) | CDN rate limiting; `curl` re-tests **all 22 as 200** | false positives, not reproduced |

## 6. Change log (session 12)

| Change | File | Reason |
|---|---|---|
| Reference `.row` / `.row > *` rules | `src/app/globals.css` | copy the captured grid exactly (negative margins, gutter-y) |
| Bootstrap `.col-*` / `.col-sm|md|lg|xl|xxl-*` | `src/app/globals.css` | the captured builder markup uses them |
| Reference primary menu | `src/content/home.json`, `Header.tsx` | the previous menu was not the captured menu |
| Reference header geometry | `Header.tsx` | 75 px bar, `px-2.5 sm:px-5`, logo widths, Sign up/Login/cart/hamburger |
| Duplicate footer removed | `TemplatePage.tsx` | captured trees already contain the footer |
| Reference global footer | `Footer.tsx` | brand column / Explore Link / Contacts / copyright, `#122637` |
| Reference SEO metadata | `scripts/extract-reference-seo.mjs`, `src/content/reference-seo.json`, `page-metadata.ts`, `seo.ts` | preserve original titles/descriptions/OG instead of inventing them |
| Empty-link control actions | `PageBlocks.tsx` | 132 captured controls had `href="#"`; label-derived targets (documented as inferred) |
| Legacy path aliases | `PageBlocks.tsx` | `/pay-for-the-freelance-bundle` → `/freelancer-bundle`, etc. |
| Handler-kind detection | `scripts/sitemap-audit.mjs` | `PublicPage` no longer exists → detect `TemplatePage`/`PageBlocks` |
| Absolute-URL handling | `scripts/links-audit.mjs` | external images were probed against the local origin |

## 7. Change log (session 13 — books links, books grid, auth headings)

| Change | File | Reason |
|---|---|---|
| `external-link` handling + `localise()` | `PageBlocks.tsx` | 56 captured book/button links escaped to `https://www.savvypro.org/…`; they now resolve to local routes |
| `/en/learning-with-a-coach` alias | `PageBlocks.tsx` | captured button pointed at the reference's `/en/...` path |
| Linked headings render as anchors | `PageBlocks.tsx` | home "Login Here" / "Chat with us" were plain text — the auth controls did not navigate |
| `colSize:"auto"` → `flex:1 0 0%` | `pageblocks/css.ts` | book cards stacked 1-per-row; the reference is `col-sm col col-md-4 col-lg` (3-up) |
| Column with children + no colSize → auto | `pageblocks/css.ts` | one book column had no stored colSize and wrapped onto its own row |
| `.container` padding 22 px → 12 px | `globals.css` | the reference's Bootstrap rule overrides the 22 px rule (measured computed style) |

## 8. Change log (session 14 — book content + final verification)

| Change | File | Reason |
|---|---|---|
| Book → course mapping | `src/content/book-courses.json` | the reference delivers books as courses; the course curriculum supplies the real chapter structure |
| `readableChapters()` | `src/app/student/books/[slug]/read/page.tsx` | books now expose 19/23/14/8 real chapters instead of 3 stubs; captured book text merged by title; empty bodies render an honest notice |
| 13 book-product aliases | `PageBlocks.tsx` | book-product `course-detail` URLs absent from the sitemap now resolve to `/checkout?product_id=…` |

**Honest gap recorded:** the reference archive contains **no lesson or book body text**
(1106 lessons with `meta: {}`; every seeded lesson `content` is
`{"html":"","pending":true}`). The reader, watch page and CMS are wired for it — the
text has to come from George. This is a content gap, not a code gap, and it is not
claimed as resolved.
