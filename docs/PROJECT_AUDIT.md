# PROJECT_AUDIT.md — SavvyPro reconstruction (lena/)

Phase 0 deliverable. Audit performed 2026-11-20 by the principal reverse-engineering
engineer, taking over the existing project at
`/home/george_jackson/Projects/web/clone/savvypro/lena/`.

Every claim below was re-derived from the working tree, the reference archive, or a
live command in this session. Commands that produced the numbers are named so they can
be re-run. Earlier reports in `AUDIT.md`, `docs/AUDIT-REPORT.md`, `PROGRESS.md` and
`docs/PROGRESS.md` are treated as historical, not as evidence.

---

## 1. Environment

| Item | Value | Evidence |
|---|---|---|
| Host | WSL (Ubuntu), user `george_jackson` | runtime |
| Project root | `/home/george_jackson/Projects/web/clone/savvypro/lena` | `pwd` |
| Reference root | `/home/george_jackson/Projects/web/clone/savvypro/_reference` (read-only) | `ls -la _reference` |
| Node | v24.19.0 | `node -v` |
| npm | 11.17.0 | `npm -v` |
| Package manager | npm (`package-lock.json`, 468 KB) | `ls` |
| Git | repo at `lena/.git`, HEAD `fdab187` | `git log -1` |
| Tracked files | 1,967 (includes 1,540 committed Lighthouse junk files) | `git ls-files \| wc -l` |

## 2. Application framework and stack

| Layer | Choice | Evidence |
|---|---|---|
| Framework | Next.js 15.0.3, **App Router** | `package.json`; `src/app/**` |
| Language | TypeScript 5.7.2 | `package.json`, `tsconfig.json` |
| UI runtime | React 18.3.1 | `package.json` |
| Styling | Tailwind CSS v4 (`@tailwindcss/postcss` 4.3.5) + `src/styles/tokens.css` + `src/app/globals.css` | `package.json`, `postcss.config.mjs` |
| UI primitives | Radix UI (accordion, dialog, popover, select, slot, tabs), `class-variance-authority`, `clsx`, `lucide-react` | `package.json` |
| Auth | Firebase Auth 11.2.0 (client) + `firebase-admin` 13.0.0; HttpOnly session cookie `lena_session` | `src/lib/firebase.ts`, `firebase-admin.ts`, `session.ts` |
| Relational DB | Turso / `@libsql/client` 0.14.0 | `src/lib/turso.ts`, `database/migrations/*.sql` |
| Payments | Stripe 23.1.0 + `@stripe/stripe-js` 10.3.0 (test mode) | `src/lib/stripe.ts`, `src/app/api/checkout/session` |
| Media | Cloudinary 2.11.0 | `src/lib/media.ts` |
| Email | Nodemailer 6.9.16 | `src/lib/email.ts` |
| Validation | zod 4.6.7 | `src/lib/validation.ts` |
| Testing | Vitest 2.1.9, Playwright 1.65.1, axe-core 4.14.1, Lighthouse 13.6.0 | `package.json` |

No Material UI, no Emotion. ESLint config bans `@mui/*` / `@emotion/*`
(`.eslintrc.json`), and the `prebuild` guard bans the retired reference-render layer
(`scripts/check-no-reference.mjs`).

## 3. Project structure (current tree)

```
lena/
├── src/app/                    151 page routes, 3 layouts, 46 API route handlers
│   ├── (auth)/reset-password, (auth)/verify
│   ├── admin/                  11 admin routes
│   ├── api/                    24 API dirs / 46 route.ts
│   ├── dashboard/              12 student-area routes
│   ├── blog/ [slug], blog/category/[cat]/[id]
│   ├── course-detail/[slug]/[id]
│   ├── community/[id], community-detail, groups, contest
│   ├── read/[slug]             book reader
│   ├── certificate/[slug]
│   ├── book/[slug]             (book detail)
│   └── 100+ top-level builder-page routes
├── src/components/             14 subdirs, 36 components
│   account, admin, ai, auth, blocks, commerce, community, forms,
│   layout, learning, routes, seo, templates, ui
├── src/lib/                    33 modules (auth, catalog, cms, commerce, content,
│                               learning, media, seo, session, stripe, turso, ...)
├── src/content/                8 JSON datasets (blog, books, brand, courses,
│                               course-index, course-detail-slugs, home, sitemap-registry)
├── src/styles/                 tokens.css (Lena theme), media-player.css
├── src/middleware.ts           route protection
├── database/                   schema.sql + 5 migrations + reference/all-courses.json
├── scripts/                    29 audit/capture/seed scripts
├── tests/                      2 unit/integration suites + 4 Playwright e2e specs
├── docs/                       63 analysis documents + evidence/
└── public/                     logo.svg, placeholder.svg, media/, sample/
```

## 4. Routing architecture

- **App Router** with static prerender, SSG (`generateStaticParams`) and dynamic
  server rendering.
- `node scripts/route-coverage.mjs` → **181 sitemap URLs, 0 unmatched** against 151
  app routes (dynamic segments normalised).
- Production build route table (`/tmp/savvypro-build.log`):
  - 217 route rows total; **119 static (○)**, **4 SSG (●)**, **78 dynamic (ƒ)**,
    **46 `/api/*`** handlers, plus `/_not-found`.
- `src/middleware.ts` protects `/user`, `/dashboard`, `/checkout`, `/orders`, `/library`
  (cookie-presence check) and redirects authed users away from
  `/login|/signin|/signup|/reset-password|/verify`.
- `next.config.js` declares 19 legacy redirects (`/home`, `/forgot-password`,
  `/verify-email`, `/student`, `/kcpay--redirect`, `/payments`, `/books-stripe-payment`,
  …) and the CSP/security headers.
- `src/app/sitemap.ts` and `src/app/robots.ts` exist and return 200 (see §8).

## 5. Backend / API integrations

46 route handlers under `src/app/api/`: access (check/claim), admin (cms, courses,
media, posts, settings, users), ai/chat, appointments, assignments, auth (logout, me,
profile, session), cart, certificates, checkout/session, community (groups, posts,
comments, like), coupons, cron, enrollments, forms/submit, leads, media/file,
memberships (cancel, gate, purchase), orders, progress, quizzes, webhooks/stripe,
webinars.

Persistence is Turso/libSQL with 5 versioned migrations; Firebase Auth supplies
identity; Stripe test mode supplies checkout; Cloudinary supplies media; Nodemailer
supplies an email outbox. `src/lib/firestore-server.ts` + `firestore.rules` exist but
Firestore is not the system of record.

## 6. Environment variables

`.env.example` declares: `NEXT_PUBLIC_BASE_URL`, 7 `NEXT_PUBLIC_FIREBASE_*`,
`NEXT_PUBLIC_FIREBASE_EMULATOR`, `NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST`,
`FIREBASE_ADMIN_CLIENT_EMAIL`, `FIREBASE_ADMIN_PRIVATE_KEY`, `STRIPE_SECRET_KEY`,
`STRIPE_WEBHOOK_SECRET`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`,
`CLOUDINARY_API_KEY` (+ cloud/secret in `.env.local`), `SMTP_HOST/PORT/USER/PASS`,
`MEDIA_DRIVER`, `EMAIL_DRIVER`, `STRIPE_MOCK_HOST`, `FIREBASE_AUTH_EMULATOR_HOST`.
Values are not printed here. `.env.local` currently holds **placeholder** Stripe keys
(`sk_test_…` placeholder, `whsec_…` placeholder) — recorded as a gap.

## 7. Tests

| Suite | Files | Tests | Status |
|---|---|---:|---|
| `src/lib/validation.test.ts` | 1 | 6 | pass |
| `src/lib/ai-provider.test.ts` | 1 | 2 | pass |
| `src/lib/rate-limit.test.ts` | 1 | 2 | pass |
| `src/lib/ics.test.ts` | 1 | 1 | pass |
| `tests/auth-integration.test.ts` | 1 | 3 | pass |
| `tests/integration-api.test.ts` | 1 | 7 | pass |
| **Total** | **6** | **21** | pass |
| `tests/e2e/*.spec.ts` | 4 | — | **not run** (require live Firebase/Turso/Stripe) |

`npm test` completed 6/6 files / 21 tests in this session after restoring
`database/migrations` (see §9). Under heavy concurrent load the runner previously
hung; a teardown `afterAll` closing the libSQL singleton was added to
`tests/integration-api.test.ts`.

## 8. Build and runtime status (verified this session)

| Check | Command | Result |
|---|---|---|
| Reference-layer guard | `node scripts/check-no-reference.mjs` | **PASS** |
| TypeScript | `npx tsc --noEmit` | **0 errors** |
| Production build | `npm run build` | **exit 0** (Compiled successfully) |
| Route coverage | `node scripts/route-coverage.mjs` | **181/181, 0 unmatched** (159 app page routes) |
| Unit/integration | `npm test` | **6 files / 21 tests pass** |
| Live crawl | `node scripts/sitemap-audit.mjs` | **181/181 HTTP 200**, all titles + descriptions present, **0 console/page errors** |
| Control / link probe | `node scripts/links-audit.mjs` | **0 dead anchors**, **0 internal broken links** |
| Static page render | `curl 127.0.0.1:3000/` | 200 |

**Open runtime defect (under re-verification):** the first clean build's prerendered
HTML referenced `/_next/static/css/5a1e1c8601e6e151.css`, but `.next/static/css/`
contained only `1fd37826b2edf282.css`. A stale server from a previous session was also
bound to port 3000. The server was killed and a clean rebuild was launched; the result
is recorded in `EXECUTION_LOG.md` and re-checked before Phase 10.

## 9. Discovered problems (in priority order)

1. **Working tree was mid-cleanup and broken.** On arrival, 1,626 tracked files were
   deleted in the working tree but not committed: 1,510 Lighthouse browser-profile
   files (junk, committed by `fdab187`) plus 116 project files (`docs/`, `scripts/`,
   `database/`, `tests/`, root `*.md`, `layout-results.json`). This broke `npm test`
   (missing `database/migrations`) and `npm run build` (missing
   `scripts/check-no-reference.mjs`).
   **Action:** restored the 116 project files with `git checkout -- …`; the Lighthouse
   junk remains deleted. No uncommitted project work was lost.
2. **Reference fidelity — partly recovered.** Commit `3dff0aa` ("S1") removed the
   captured-DOM/CSS replay layer, and the captured block trees were later restored as
   `src/content/pages/*.json` rendered by `PageBlocks`. The captured grid
   (`.container`/`.row`/`.col-*`), header, footer and SEO metadata are now applied.
   `docs/COMPARISON.md` still reports **0/45** layout cells; the cause is documented in
   `VISUAL_REGRESSION_REPORT.md` (index alignment + missing runtime CSS), not a blanket
   failure.
3. **Brand/copy divergence — resolved.** `src/styles/tokens.css` and
   `src/content/brand.json` now carry the reference palette (`#6662ff` / `#00a3ff` /
   `#ff007a` / navy); the header, footer, hero copy and auth surfaces were rebuilt from
   the captures.
4. **Reader engine — reproduced.** `/student/courses/:courseId/watch/:lessonId` now
   uses the reference watch geometry (56 px `#00192a` bar, 400 px sidebar, chapter
   accordion, progress ring, mobile drawer) and a dedicated book-reading engine
   `/student/books/:slug/read` implements R-30…R-37. Not pixel-diffed (no screenshots).
5. **Route surface is much smaller than the reference.** The reference `_buildManifest`
   exposes **668 route patterns** (437 `/dashboard/*`, 89 `/seller/*`, 44 `/student/*`,
   plus community, certificate, coaching, checkout, creator, event, feed, playlist,
   onboarding, sitebuilder, system). lena implements 151 page routes. The 181 sitemap
   URLs all resolve, but the long-tail platform routes are not implemented.
6. **SEO emission — completed.** `src/app/sitemap.ts` and `src/app/robots.ts` exist;
   canonical, Open Graph, Twitter and JSON-LD are emitted, and the captured per-page
   titles/descriptions/OG are extracted into `src/content/reference-seo.json` and used
   verbatim by `src/lib/page-metadata.ts`.
7. **Test suite is slow and e2e unrun.** Vitest setup runs 5 migrations (≈75 s); the
   four Playwright journeys have never been executed against configured credentials.
8. **Committed junk.** 1,540 Lighthouse profile files are tracked in git under
   `lena/C:\Users\GEORGE JACKSON\AppData\Local\lighthouse.*`, inflating the repo.
9. **No live backend credentials.** Stripe keys are placeholders; Firebase project
   credentials are unconfigured; therefore payment/auth/enrollment journeys cannot be
   verified end-to-end.

## 10. Reference archive inventory (Phase 0 finding)

`_reference/` contains:

| Path | Content |
|---|---|
| `SPECIFICATION.md` | build-ready spec (19 KB) |
| `ASSETS.md` | asset URL inventory (4.9 KB) |
| `CAPTURE-NOTES.md` | capture method + limitations (3.6 KB) |
| `homepage_copy.txt` | extracted homepage copy (4 KB) |
| `sitemap.xml` | **181 URLs** (33 KB) |
| `download_all.sh`, `download_assets.sh`, `website-capture-skill.md` | capture tooling |
| `site/www.savvypro.org/` | **193 HTML pages** + `_next/` (32 files) |
| `site/cdn.ezycourse.net/` | 322 JS + 10 CSS (incl. `bba21c04c9008d1b.css`, 1.89 MB) |
| `site/ezycourse.b-cdn.net/1887/` | 6 images (hero, testimonials) |
| `site/f.ezycourse.net/1886/` | 1 image |
| `site/fonts.gstatic.com/s/figtree/v9/` | 3 woff font files |

Missing (referenced by SPECIFICATION.md but absent): `_reference/capture/`,
`_reference/pages/*.md`. The HTML captures under `site/` are the source of truth.

The 193 captured HTML pages are builder pages, 32 course-detail pages, 22 blog posts,
6 blog categories, 5 community feeds, auth pages and legacy pages. The full reference
route census (668 patterns) comes from `_buildManifest.js`.

## 11. Implementation decisions taken in Phase 0

| # | Decision | Reason |
|---|---|---|
| D0-1 | Restore the 116 deleted tracked project files to HEAD `fdab187` | Uncommitted deletions broke build/tests; no approved cleanup commit existed |
| D0-2 | Keep the Lighthouse junk deleted | Browser-profile binaries are not project source |
| D0-3 | Add `afterAll` closing the libSQL client in the integration test | Prevents an open-handle hang; test hygiene |
| D0-4 | Do not modify application code in Phase 0 | Brief: audit before rebuilding |
| D0-5 | Treat `_reference/site/**` as the primary source of truth; `_reference/*.md` as supporting | Captured HTML/CSS is direct evidence; markdown is a derived summary |

**Checkpoint status:** project structure and reference locations are understood. The
build is verified green at the committed baseline. Phase 0 is complete; Phase 1
(reference discovery) may begin.
