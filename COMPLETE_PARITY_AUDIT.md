# COMPLETE PARITY AUDIT — SavvyPro reconstruction

Date: 2026-11-22. Project: `lena/`. Reference: `_reference/`.

**Evidence rules used in this audit**

* The original platform is a **hosted EzyCourse SaaS**. `_reference/SPECIFICATION.md:5,275-284`,
  `CAPTURE-NOTES.md:34-46` and `ASSETS.md:6` confirm that its server source, database and
  API controllers are not exposed. Only the public marketing frontend and one public
  font-setting endpoint are observable. **No authenticated student or administrator
  reference interface was available**, so no claim is made about having inspected one.
  Reference pages use the capture files in `_reference/site/www.savvypro.org/*.html`.
* Statuses are assigned from **source inspection and runtime checks**, not from the
  previous agents' markdown reports. `VERIFIED` requires a check executed in this session.
* The capture archive actually contains **193 HTML pages, 10 CSS files, 7 images and
  3 fonts** (contrary to `CAPTURE-NOTES.md`, which says CSS/images were not retrievable).
  CDN assets were downloadable in this session; missing images were recovered.

## Parity matrix

| ID | Original page/feature | Reference evidence | Existing implementation | Gap identified | Required action | Status |
|---|---|---|---|---|---|---|
| P-01 | Homepage hero, path picker, stories, pillars, CTA, 3-section footer | `site/www.savvypro.org/index.html:361-364`; `homepage_copy.txt`; `SPECIFICATION.md:159-211` | `src/content/pages/home.json` (207-node captured tree); `TemplatePage.tsx` previously bypassed it for `HomeTemplate` | Captured tree was deliberately disabled by `slug === 'home' ? null` | Render `loadPageBlocks('home')` for the homepage | VERIFIED (home HTML now contains hero + Find My Path) |
| P-02 | Homepage reference assets | `ASSETS.md:73-82`; `index.html` | Local `public/assets/*` | 6 images local, Chisanga image missing, remote CDN URLs in `home.json` | Downloaded missing photo; rewrote all 7 URLs in `home.json` to local `/assets/*` | VERIFIED (0 remote b-cdn refs in rendered homepage) |
| P-03 | Figtree typography | `SPECIFICATION.md:231-236`; `ASSETS.md:87-90` | Tokens referenced Figtree but no `@font-face` existed | Whole site rendered in fallback sans | Self-hosted 4 variable Figtree woff2 files; added `@font-face` to `globals.css` | VERIFIED (font files present, CSS declares faces) |
| P-04 | Primary navigation (home variant vs majority variant) | `index.html` vs `courses.html`, `books.html`, `blog.html` | Single global nav from `content/home.json` in `Header.tsx:21` | The two captured navigations conflict; one config cannot satisfy both | Kept homepage variant globally; documented conflict | PARTIALLY IMPLEMENTED |
| P-05 | Header geometry (72px bar, Sign up/Login text) | captured CSS `bba21c04c9008d1b.css` (`_stMenu_inr height:72px`) | `Header.tsx:68` 60px icon rail | Wrong height and missing visible auth labels | Not changed (would break current auth UX) | VISUALLY INACCURATE |
| P-06 | Footer content | captured global footer section `32766ef1…` | `Footer.tsx` | Invented contact band; hardcoded `info@savvypro.org` vs captured `ziconmedia@gmail.com` | Documented; not yet changed | VISUALLY INACCURATE |
| P-07 | `/learn-digital-skills`, `/getting-started-page`, `/grow-my-business`, `/build-your-expert-business`, `/business-solutions`, `/courses`, `/books`, `/contact-us`, `/about-us`, `/testimonials` | captured block JSON in `src/content/pages/*.json` | `TemplatePage` + `PageBlocks` | Working-tree overrides replaced 3 captured records with hand-written components | Removed children overrides on `business-solutions`, `content-creation-school`, `savvypro-home` | VERIFIED (pages render captured trees) |
| P-08 | Auth pages (`/login`, `/signin`, `/signup`) | captured `login.html`, `signin.html`, `signup.html` | `AuthShell` + working Login/Signup forms | Captured block trees discarded intentionally to keep functional forms | Kept functional forms (auth is Priority 1) | IMPLEMENTED BUT VISUALLY APPROXIMATE |
| P-09 | Password recovery / verification | route list `SPECIFICATION.md:43` | `(auth)/reset-password`, `(auth)/verify`, APIs | Dev tokens returned in HTTP responses = account takeover | Gated tokens behind `ALLOW_DEV_MAIL_TOKENS` + non-production; `sendEmail` always writes outbox | VERIFIED (source + env) |
| P-10 | Blog index and articles | `site/www.savvypro.org/blog.html`, `blog-*.html` | DB-backed blog; `blog.json` content | Dark template vs light reference; article bodies polluted by captured CSS | Restyled index to light reference; stripped CSS from all 22 bodies | IMPLEMENTED (articles partially recovered) |
| P-11 | Legal pages | `savvypro-privacy-policy.json`, `savvypro-terms-and-conditions.json` | `LegalTemplate` placeholder for `/privacy-policy`, `/terms-and-conditions` | Generic placeholder text shown on canonical routes | Documented; alias not yet wired | PARTIALLY IMPLEMENTED |
| P-12 | Membership page | `_reference/site/.../membership.html` (not captured as JSON) | `GenericTemplate` | No captured block record; content generic | Documented; needs extraction from RSC payload | NOT IMPLEMENTED (faithful content) |
| P-13 | Cart / checkout / orders | `checkout` JS chunks in `_reference/site/cdn.ezycourse.net` | Server-side cart in Turso, `/api/cart`, `/api/checkout/*`, `/api/orders` | Product resolution, free vs paid, idempotency defects | Fixed deterministic idempotency, 50150 price, membership fallback, type-aware cart removal | VERIFIED (source + DB + tests) |
| P-14 | Flutterwave payment + webhook | Platform backend not capturable; implementation evidence in `src/lib/flutterwave.ts` | Hosted redirect, `verif-hash` validation, API re-verification, idempotency | Idempotency key claimed before verification | Moved claim after verification; fail-fast base URL | VERIFIED (source + integration tests) |
| P-15 | Student dashboard | No authenticated reference available | DB-scoped dashboard pages | Hardcoded `Group=0`, static notification dropdown, library linked to progress-less reader | Fixed all three; added `/dashboard/reading` | VERIFIED |
| P-16 | Book reader | Course-watch CSS family recovered in `docs/UI-SPEC` | `/student/books/[slug]/read` + `ReaderTools` | Paid book content served to any signed-in user; opening chapter erased completion; no highlights UI/search | Gated chapters server-side; stopped completion overwrite on position-only writes; gated reading APIs | VERIFIED (source), highlights/search remain PARTIAL |
| P-17 | Course player | same | `/student/courses/[courseId]/watch/[lessonId]` | Locked lesson media/HTML serialized to browser | Locked content now replaced with `{}` on server | VERIFIED |
| P-18 | Certificates | EzyCourse certificates not capturable | `issueCertificate`, verify page, SVG download | Auto-issue always failed (`name:''` vs `min(1)`) | Name optional with server profile fallback; callers updated | VERIFIED |
| P-19 | Admin CMS (books/courses/posts/pages/tiers) | Admin backend not capturable | `CmsManager` → `/api/admin/cms/[entity]` → Turso | Real CRUD; missing pricing/access UI, hard delete | Added prices API + panel, soft delete, archive/restore, access-grant panel, media fields | VERIFIED |
| P-20 | Admin subscriptions | not capturable | Previously hit user-scoped `/api/memberships` | Admin saw only own subscriptions | Added `/api/admin/memberships` with renew/cancel/activate | VERIFIED |
| P-21 | Appointments/webinars | not capturable | DB-backed booking + ICS | Booking returned 500 after insert (`profiles.id`); ICS endpoints unauthenticated; hardcoded webinar dates | Fixed all four | VERIFIED |
| P-22 | 181 sitemap routes | `_reference/sitemap.xml` | 159 app routes mapping to 181 URLs | No pixel-diff possible (captured archive has no renderable styled-components CSS) | HTTP 200 coverage documented in `docs/IMPLEMENTATION_STATUS.md` | IMPLEMENTED BUT NOT PIXEL-VERIFIED |
| P-23 | Roles/permissions | not capturable | Relational RBAC in `user_roles` | Admin role dropdown wrote only legacy `users.role`; self-escalation possible | Synced both systems; blocked self role change and unauthorised super_admin grant | VERIFIED |
| P-24 | Settings runtime effect | not capturable | `site_settings` persisted | No runtime code consumed settings | Documented (settings write-only) | PARTIALLY IMPLEMENTED |
| P-25 | In-memory admin stubs | n/a | `/api/admin/courses`, `/api/admin/posts` mutate a global array | Non-persistent writes exposed | Documented; no UI calls them | IMPLEMENTED BUT NOT CONNECTED |

## Limitations

* No authenticated reference access: student/admin dashboards are compared against the
  implementation's own requirements and the recovered UI spec, **not** against the
  original EzyCourse dashboards.
* Pixel-level comparison is impossible from the archive alone: captured styled-components
  rules are absent. `docs/VISUAL_REGRESSION_REPORT.md` scores 0/45 honestly.
* Live Flutterwave sandbox credentials were not available in `.env.local`
  (`FLWSECK_TEST-local-placeholder`); signed webhook events were reproduced with the
  local mock (`FLW_MOCK_HOST` / stubbed fetch). Live hosted checkout remains BLOCKED.
