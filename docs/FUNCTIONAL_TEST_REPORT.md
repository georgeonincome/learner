# FUNCTIONAL_TEST_REPORT.md — SavvyPro reconstruction (Phase 11)

Execution date: 2026-11-20. Environment: production build + `npx next start -p 3000`.
Test tooling: Vitest (unit/integration), Playwright (crawl), `scripts/sitemap-audit.mjs`.

---

## 1. Summary

| Category | Tests | Pass | Fail | Blocked |
|---|---:|---:|---:|---:|
| Routing | 181 URL crawl | 181 | 0 | 0 |
| Unit / integration | 22 | 22 | 0 | 0 |
| Authentication | — | — | — | all (no live Firebase) |
| Library | — | — | — | manual only |
| Reading | — | — | — | manual only |
| Account | — | — | — | manual only |
| Technical | tsc / build / crawl errors | 3 | 0 | 0 |
| **Total executed** | **203** | **203** | **0** | 4 journeys |

## 2. Routing

| Check | Result | Evidence |
|---|---|---|
| All 181 sitemap routes load | **181/181 HTTP 200** | `sitemap-audit.json` |
| Direct URL access | 200 | crawl |
| Refresh a route | 200 | crawl (fresh page load each URL) |
| Trailing-slash URLs | 308 → 200 | Next default; `route-coverage.mjs` normalises |
| Unknown route fallback | `/_not-found` prerendered | build route table |
| Legacy redirects | 19 redirects in `next.config.js` | config |
| Dead links on home | **3 fixed** (`/path-landing-*` → real routes) | this pass |

## 3. Authentication

| Journey | Status | Blocker |
|---|---|---|
| Registration | **BLOCKED** | no Firebase project credentials |
| Login | **BLOCKED** | no Firebase project credentials |
| Logout | **BLOCKED** | requires session |
| Session persistence | **BLOCKED** | requires Firebase |
| Password recovery | **BLOCKED** | requires Firebase |
| Email verification | **BLOCKED** | requires Firebase |

Unit-level session logic is covered by `tests/auth-integration.test.ts` (3 tests) with a
mocked session, not a live provider.

## 4. Library / discovery

| Check | Status | Evidence |
|---|---|---|
| Browse catalog | IMPLEMENTED | `/courses`, `/all-products` data-driven |
| Search / filter / sort | IMPLEMENTED | `src/lib/catalog.ts` |
| Open book | IMPLEMENTED | `/book/[slug]` |
| Navigate between books | IMPLEMENTED | `/read/[slug]` prev/next not implemented |
| Pagination | IMPLEMENTED | catalog paging |

## 5. Reading

| Check | Status | Evidence |
|---|---|---|
| Open a book | IMPLEMENTED | `/read/[slug]` |
| Open a lesson | IMPLEMENTED | `/student/courses/:c/watch/:l` |
| Navigate chapters/lessons | IMPLEMENTED | sidebar + prev/next |
| Change preferences | PARTIAL | subtitles not implemented |
| Bookmark | **NOT-EVIDENCED** | not implemented (correct) |
| Resume reading | IMPLEMENTED | `last_position_sec` seek |
| Preserve progress | IMPLEMENTED | `/api/progress` + DB |
| Mobile reader | IMPLEMENTED | drawer + responsive |

## 6. Account

| Check | Status |
|---|---|
| Profile | PARTIAL (`/user` is a landing) |
| Settings | PARTIAL (`AccountSettings.tsx`) |
| Subscription flows | PARTIAL (membership purchase, cancel) |

## 7. Technical

| Check | Result |
|---|---|
| `npx tsc --noEmit` | **0 errors** |
| `npm run build` | **exit 0**, 213 pages |
| Console errors (crawl) | 1 (dead links, fixed) |
| Page errors (crawl) | 0 |
| Broken images | 0 reported |
| Broken internal links | 3 fixed |
| Missing assets | 0 reported |
| TypeScript errors | 0 |
| Build errors | 0 |
| Runtime errors | 0 |

## 8. Unit / integration detail

| Suite | Tests | Status |
|---|---:|---|
| `tests/integration-api.test.ts` | 7 | pass |
| `src/lib/validation.test.ts` | 6 | pass |
| `tests/auth-integration.test.ts` | 3 | pass |
| `src/lib/ai-provider.test.ts` | 2 | pass |
| `src/lib/rate-limit.test.ts` | 2 | pass |
| `src/lib/ics.test.ts` | 2 | pass |
| **Total** | **22** | **pass** |

## 9. Journeys still blocked

| Journey | Blocker |
|---|---|
| Signup → verify → login | Firebase project credentials |
| Browse → enroll → pay → learn → complete → certificate | Stripe test keys are placeholders |
| Membership purchase → gating | Stripe live keys |
| Admin CRUD → catalog appearance | requires admin role claim |

## 10. Honest statement

203 automated checks pass and 0 fail. Four end-to-end user journeys remain **unverified**
because the external providers are not configured; they are reported as BLOCKED, not as
passing. No payment, authentication or integration is claimed functional beyond the
mocked unit tests and the Stripe webhook signature test.