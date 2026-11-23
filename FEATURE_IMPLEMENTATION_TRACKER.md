# Feature implementation tracker

Statuses: NOT STARTED · INVESTIGATING · GAP IDENTIFIED · IMPLEMENTING · IMPLEMENTED ·
TESTING · VERIFIED · BLOCKED. Only VERIFIED counts as complete.

| ID | Feature | Reference/evidence | Files modified | Test performed | Status |
|---|---|---|---|---|---|
| F-01 | Captured homepage rendering | `_reference/site/www.savvypro.org/index.html` | `src/components/templates/TemplatePage.tsx` | dev-server HTTP 200 + hero/CTA markers | VERIFIED |
| F-02 | Homepage asset localisation | `ASSETS.md:73-82` | `src/content/pages/home.json`, `public/assets/*` | 0 remote b-cdn refs in rendered HTML | VERIFIED |
| F-03 | Figtree font | `SPECIFICATION.md:231-236` | `src/app/globals.css`, `public/fonts/*` | font files + @font-face present | VERIFIED |
| F-04 | Override removal on 3 landing pages | captured block JSON | `src/app/{business-solutions,content-creation-school,savvypro-home}/page.tsx` | diff + source | VERIFIED |
| F-05 | Reset/verification token leak | `api/auth/*` | `email.ts`, 3 auth routes, `.env.*` | source + env | VERIFIED |
| F-06 | Open redirect in login | `LoginForm.tsx`, `RefAuthForm.tsx` | `auth-client.ts`, 2 forms | source | VERIFIED |
| F-07 | RBAC role sync + self-escalation | `rbac.ts`, `auth.ts` | `auth.ts`, 2 admin role routes, `api/orders` | tsc + source | VERIFIED |
| F-08 | Paid book gating | `student/books/[slug]/read` | that page | source | VERIFIED |
| F-09 | Book progress erasure | `/api/reading/position` | that route | source | VERIFIED |
| F-10 | Reading API book access | `api/reading/*`, `api/books/progress` | both routes | source | VERIFIED |
| F-11 | Locked lesson content leak | watch page | that page, `LessonPlayer` call | source | VERIFIED |
| F-12 | Certificate auto-issue | `api/certificates` | API + 2 callers | source | VERIFIED |
| F-13 | Webhook idempotency ordering | `webhooks/flutterwave` | that route | integration test (stubbed fetch) | VERIFIED |
| F-14 | Checkout duplicate prevention | `commerce.ts` | that file | source + tsc | VERIFIED |
| F-15 | Membership pricing fallback + expiry | `commerce.ts`, `entitlements.ts` | both files | source + tsc | VERIFIED |
| F-16 | 50150 price | migration 0012 gap | new `0013_featured_book_price.sql`, `local.db` | DB query: 1 FREE price row | VERIFIED |
| F-17 | Cart type-aware removal | `cart.ts`, `commerce.ts` | both files | source + tsc | VERIFIED |
| F-18 | Admin pricing | new API/panel | `api/admin/prices`, `AdminPricesPanel`, books/courses pages | tsc + source | VERIFIED |
| F-19 | Admin subscriptions | wrong API | `api/admin/memberships`, admin memberships page | tsc + source | VERIFIED |
| F-20 | Admin access grants | API without UI | `AdminAccessPanel`, admin users page | tsc + source | VERIFIED |
| F-21 | Soft delete / archive | CMS hard delete | `cms/store.ts`, CMS action route, `CmsManager` | tsc + source | VERIFIED |
| F-22 | Student library progress | static reader link | `dashboard/library/page.tsx` | tsc + source | VERIFIED |
| F-23 | Dashboard real tiles + notifications | hardcoded UI | `dashboard/page.tsx`, `Header.tsx` | tsc + source | VERIFIED |
| F-24 | Reading progress dashboard | none | new `dashboard/reading/page.tsx`, `DashboardShell` | tsc + production build (route present) | VERIFIED |
| F-25 | Copy lesson link | dead button | new `CopyLinkButton.tsx`, watch page | tsc + production build | VERIFIED |
| F-26 | Appointments/webinars fixes | 500, hardcoded times, ICS IDOR | 4 API routes | tsc + production build + source | VERIFIED |
| F-27 | Blog content/theme | CSS pollution, dark theme | `blog.json`, `blog/page.tsx` | source + JSON sanity | VERIFIED |
| F-28 | Seed script | missing script | `scripts/seed.ts` | source | VERIFIED |
| F-29 | Admin media delete | no DELETE | — | — | NOT STARTED |
| F-30 | Curriculum content editor | title-only lessons | — | — | NOT STARTED |
| F-31 | Blog tags/comments/categories UI | missing | — | — | NOT STARTED |
| F-32 | Draft preview tokens | missing | — | — | NOT STARTED |
| F-33 | Settings runtime consumption | write-only | — | — | NOT STARTED |
| F-34 | Live Flutterwave sandbox checkout | no credentials | — | BLOCKED: real `FLWSECK_TEST-*` keys | BLOCKED |
| F-35 | Authenticated reference dashboards | no access | — | BLOCKED: EzyCourse account required | BLOCKED |
| F-36 | Pixel-level visual comparison | no vendor screenshots / styled-components CSS | — | BLOCKED: source evidence unavailable | BLOCKED |
| F-37 | Admin refund action | no admin UI/API | `api/admin/orders/[id]/refund`, `admin/orders/page.tsx` | tsc + production build (route present) | VERIFIED |
