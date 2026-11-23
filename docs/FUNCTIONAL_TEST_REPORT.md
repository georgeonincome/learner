# FUNCTIONAL_TEST_REPORT.md — SavvyPro reconstruction (Phase 11)

Execution date: 2026-11-20. Environment: production build + `npx next start -p 3000`.
Test tooling: Vitest (unit/integration), Playwright (`scripts/sitemap-audit.mjs`,
`scripts/links-audit.mjs`), `npx tsc --noEmit`, `npm run build`.

---

## 1. Summary

| Category | Tests | Pass | Fail | Blocked |
|---|---:|---:|---:|---:|
| Routing | 181 URL crawl | 181 | 0 | 0 |
| Controls / links | 181 pages | 181 | 0 | 0 |
| Unit / integration | 21 | 21 | 0 | 0 |
| Technical | 5 | 5 | 0 | 0 |
| Authentication | — | — | — | all (no live Firebase) |
| Reading journeys | — | — | — | manual only |
| Account / commerce journeys | — | — | — | manual only |
| **Total executed** | **388** | **388** | **0** | 4 journeys |

## 2. Routing

| Check | Result | Evidence |
|---|---|---|
| All 181 sitemap routes load | **181/181 HTTP 200** | `sitemap-audit.json` |
| Direct URL access | 200 | crawl |
| Refresh a route | 200 | crawl (fresh page load each URL) |
| Trailing-slash URLs | 308 → 200 | Next default |
| Unknown route fallback | `src/app/not-found.tsx` | build route table |
| Legacy redirects | 19 redirects in `next.config.js` | config |
| Handler split | 115 reference-rendered · 66 functional | `sitemap-audit.json` |

## 3. Controls and links

| Check | Result | Evidence |
|---|---|---|
| Dead anchors (`href="#"`) | **0** across 181 routes (was 132) | `links-audit.json` |
| Captured controls with an empty link | 132 resolved to discovered routes (label table) | `links-audit.json` |
| Internal broken links | **0** (3 legacy slugs aliased) | `links-audit.json` |
| External `savvypro.org` links | **0** (56 captured book/button links localised) | `links-audit.json` |
| Auth headings | home `Login Here → /signin`, `Chat with us → /contact-us` | rendered HTML |
| External link failures | Amazon author page returns 429 to the audit client | not a defect |
| Image failures | 41 findings (22 unique URLs), all reference-CDN; every unique URL returns 200 on `curl` re-test | false positives (rate limiting) |
| Console errors | **0** | `sitemap-audit.json` |
| Page errors | **0** | `sitemap-audit.json` |

## 4. Authentication

| Journey | Status | Blocker |
|---|---|---|
| Registration | **BLOCKED** | no Firebase project credentials |
| Login | **BLOCKED** | no Firebase project credentials |
| Logout | **BLOCKED** | requires session |
| Session persistence | **BLOCKED** | requires Firebase |
| Password recovery | **BLOCKED** | requires Firebase |
| Email verification | **BLOCKED** | requires Firebase |
| Auth pages render | `/login`, `/signup`, `/signin`, `/reset-password`, `/verify` → 200 | crawl |
| Auth-gated routes | `/student/courses/:c/watch/:l`, `/student/books/:slug/read` → 307 to signin | crawl |

Unit-level session logic is covered by `tests/auth-integration.test.ts` (3 tests) with a
mocked session, not a live provider.

## 5. Library / discovery

| Check | Status | Evidence |
|---|---|---|
| Browse catalog | IMPLEMENTED | `/courses`, `/all-products` (captured pages) |
| Search / filter / sort | IMPLEMENTED | `src/lib/catalog.ts`, `/blog` |
| Open book | IMPLEMENTED | `/student/books/:slug/read` |
| Navigate between books | IMPLEMENTED | prev/next chapter + sidebar |
| Pagination | IMPLEMENTED | `/blog` paging |

## 6. Reading

| Check | Status | Evidence |
|---|---|---|
| Open a book | IMPLEMENTED | `/student/books/:slug/read` |
| Open a lesson | IMPLEMENTED | `/student/courses/:c/watch/:l` |
| Navigate chapters/lessons | IMPLEMENTED | sidebar + prev/next |
| Reader chrome R-30…R-37 | IMPLEMENTED | countdown, download, tabs, subtitles, multi-lesson, motivation popup, video poster, assignment card |
| Resume reading | IMPLEMENTED | next-incomplete chapter |
| Preserve progress | IMPLEMENTED | `/api/books/progress`, `/api/progress` + DB |
| Mobile reader | IMPLEMENTED | drawer + responsive |
| Reader pixel parity | **BLOCKED** | no reference screenshots |

## 7. Account

| Check | Status |
|---|---|
| Profile | PARTIAL (`/user`, `AccountSettings.tsx`) |
| Settings | PARTIAL (`AccountSettings.tsx`) |
| Subscription flows | PARTIAL (membership purchase, cancel) |

## 8. Technical

| Check | Result |
|---|---|
| `npx tsc --noEmit` | **0 errors** |
| `npm run build` | **exit 0** (Compiled successfully) |
| Console errors (crawl) | **0** |
| Page errors (crawl) | **0** |
| Broken images | 0 reproducible |
| Broken internal links | 0 |
| Missing assets | 0 reported |
| TypeScript / build / runtime errors | 0 |

## 9. Unit / integration detail

| Suite | Tests | Status |
|---|---:|---|
| `tests/integration-api.test.ts` | 7 | pass |
| `src/lib/validation.test.ts` | 6 | pass |
| `tests/auth-integration.test.ts` | 3 | pass |
| `src/lib/ai-provider.test.ts` | 2 | pass |
| `src/lib/rate-limit.test.ts` | 2 | pass |
| `src/lib/ics.test.ts` | 1 | pass |
| **Total** | **21** | **pass** |

## 10. Journeys still blocked

| Journey | Blocker |
|---|---|
| Signup → verify → login | Firebase project credentials |
| Browse → enroll → pay → learn → complete → certificate | Stripe test keys are placeholders |
| Membership purchase → gating | Stripe live keys |
| Admin CRUD → catalog appearance | requires admin role claim |

## 11. Honest statement

388 automated checks pass and 0 fail. Four end-to-end user journeys remain **unverified**
because the external providers are not configured; they are reported as BLOCKED, not as
passing. No payment, authentication or integration is claimed functional beyond the
mocked unit tests and the Stripe webhook signature test.
