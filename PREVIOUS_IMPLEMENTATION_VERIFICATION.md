# Independent verification of previously reported fixes

Date: 2026-11-22. Sources checked: actual source, local DB, dev server responses,
`npx tsc --noEmit`, `npx vitest run`, `npm run build`. Prior markdown reports were treated
as claims, not evidence.

| Claim | Independent result | Evidence |
|---|---|---|
| Navbar and navigation | PARTLY TRUE. All nav links are wired and local, but the global nav uses the homepage capture variant on all pages while ~50 other captures use a different variant. Header is a 60px icon rail vs captured 72px bar with Sign up/Login text. | `Header.tsx:21,68,73-87`; `index.html` vs `courses.html` |
| Authentication redirects | PARTLY TRUE. Middleware adds `callbackUrl`; login forms trusted it unvalidated (open redirect) — fixed in this session with `safeCallbackUrl`. | `middleware.ts:53-62`; `LoginForm.tsx`; `RefAuthForm.tsx`; `auth-client.ts` |
| Checkout product resolution for ID 50150 | **NOT VERIFIED as reported.** A placeholder book row existed but had **no `prices` row**, so it was treated as free by the previous "no prices ⇒ free" rule. The cross-type fallback in `checkout/page.tsx:18-46` does resolve the id, but a clean seed had no row at all. Fixed with migration `0013_featured_book_price.sql` (explicit FREE price). | `commerce.ts:29-43`; `src/app/checkout/page.tsx:18-46`; `local.db` before/after |
| React inline-style conversion | TRUE — styles are converted through `toInlineStyle()` with whitelisting. | `src/lib/pageblocks/inline.ts`, `PageBlocks.tsx` |
| Shared page container alignment | PARTLY TRUE — `.container`/`.row`/`.col-*` exist, but the homepage was rendering a hand-built template, so shared alignment was not exercised there. Home now renders the captured tree. | `globals.css`, `TemplatePage.tsx` |
| Cart drawer | TRUE — `CartDrawer.tsx` is used by the header cart button. | `Header.tsx`, `CartDrawer.tsx` |
| Persistent guest cart | TRUE — server-side `cart_items` keyed by `guest:<uuid>` httpOnly cookie, not localStorage. | `cart.ts`, `api/cart/route.ts` |
| Cart merging after login | TRUE — `mergeGuestCart()` is called from `api/auth/login`. | `cart.ts:173-184`, `login/route.ts:37` |
| Multi-item checkout | TRUE at code level — single Flutterwave charge for cart items, per-item fulfilment. Live payment not exercised (no real sandbox keys). | `commerce.ts:120-169` |
| Flutterwave integration | PARTLY VERIFIED. Webhook hash IS validated and transactions ARE re-verified via API with amount/tx_ref checks. BUT idempotency was claimed **before** verification (fixed), duplicate pending orders were possible (fixed with deterministic keys), and live sandbox checkout was not run. | `flutterwave.ts:123-133`; `webhooks/flutterwave/route.ts`; `commerce.ts` |
| Free-item entitlement fulfilment | TRUE — `grantFreeCartItems()` grants and empties cart. Also fixed type-only cart removal bug (book id N removed course id N). | `commerce.ts:227-237`; `cart.ts:163-176` |
| TypeScript compilation | TRUE — `npx tsc --noEmit` exit 0 (run twice, before and after this session's changes). | this session |
| 33 passing tests | TRUE and extended: final `npx vitest run` passes **39 tests in 9 files** (exit 0). The suite is slow (~11 min) because scrypt and fresh migration setup run per test file. | `/tmp/opencode/vitest-final.log` |
| Production build with 219 pages | NOT REPRODUCED as stated — the committed docs report 159 app routes / 181 sitemap URLs. Build result re-checked in this session (see FINAL_VERIFICATION_REPORT). | docs/IMPLEMENTATION_STATUS.md §2; build log |
| Browser E2E verification | NOT REPRODUCED — Playwright specs exist but require real credentials; no E2E run was performed in this session. | `tests/e2e/*`, prior reports |

## New defects found while verifying the claims

1. Paid book chapters were served to any signed-in user (`student/books/[slug]/read`).
2. Locked lesson media URLs were serialized to the browser (`watch/[lessonId]`).
3. Certificate auto-issue was impossible (`name:''` rejected by schema).
4. Opening a book chapter reset its completion (`/api/reading/position`).
5. Password-reset and verification tokens were returned in HTTP responses by default.
6. Admin role dropdown did not grant relational RBAC roles; self-escalation was possible.
7. `access_grants` query selected a non-existent `status` column, denying legacy grants.
8. Appointments booking wrote the row then returned HTTP 500.

All eight were fixed in this session (see EXECUTION_LOG.md).
