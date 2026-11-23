# Phase 4 — Security audit

Date: 2026-11-23. Source review plus authenticated/unauthenticated API probes against the dev
server. Temporary probe accounts were deleted (verified 0 remaining).

## Confirmed issues and fixes

| ID | Severity | Issue | Fix applied |
|---|---|---|---|
| V1 | High | Stored XSS: `blog_posts.body` written unsanitized and rendered with `dangerouslySetInnerHTML`; a content_manager could inject same-origin admin API calls | `cms/store.ts` sanitizes blog body, chapter content and lesson HTML on write; `blog/[slug]` sanitizes again at render |
| V2 | High | Upload extension bypass: `evil.svg ` / control-character suffixes passed the deny-list and were stored as same-origin SVG | `lib/media.ts:isSafeUploadName()` trims/normalises filenames and rejects SVG/HTML/JS extensions; both upload APIs use it; stored filename/extension sanitized |
| V3 | Medium/High | Weak regex "sanitizer" in `LessonPlayer` (iframe srcdoc, object data:, obfuscated javascript: bypasses) | Lesson content sanitized server-side at CMS write and at watch-page render using the allow-list sanitizer |
| V4 | Medium | Rate limiting bypass via spoofed `X-Forwarded-For`; unbounded bucket map | `clientKey()` ignores XFF unless `TRUST_PROXY_HEADERS=true`; bounded map with stale-key eviction; documented in `.env.example` |
| V5 | Medium | `/api/auth/profile` returned `password_hash` | Returns an explicit safe projection |
| V6 | Low | Share-token expiry compared ISO string to `datetime('now')`, leaving tokens valid until midnight after expiry | Numeric timestamp comparison in `lib/shares.ts` |
| R1 | High | Refund webhook called the gateway refund API again (double refund) and misread refund id as transaction id | `recordExternalRefund()` reconciles locally using `TransactionId` |
| R2 | High | Refund idempotency inverted (first event skipped, duplicates processed) | Corrected claim check + release-on-failure |
| R3 | Medium | Webhook hash compared with `Buffer.equals` | `timingSafeEqual` |
| R4 | Medium | Webhook/callback race could double-fulfil | Callback shares `claimEvent` idempotency |
| R5 | Medium | Missing `verified.tx_ref` failed open | Now rejected |

## Controls verified as working

* scrypt password hashing, random salts, `timingSafeEqual`; session tokens stored only hashed;
  httpOnly/SameSite=Lax/Secure cookies; session revocation on password change/suspension.
* No session fixation (new token on login); dev mail tokens gated by non-production + explicit flag.
* Relational RBAC fail closed; every admin API checked calls `getAdminIdentity` or
  `requireAdminPermission`; student sessions receive 403 on admin APIs (probed).
* Student data isolation: progress, reading notes, lesson notes, discussions, notifications,
  orders, memberships and submissions all filter by session uid. Cross-user PATCH/DELETE of a
  lesson note returned 404 / `{ok:false}` with the original intact.
* Markdown sanitizer allow-list neutralised 12 XSS payloads (scripts, handlers, javascript:,
  data:, protocol-relative, iframe, svg) and adds `rel=noopener noreferrer nofollow`.
* SQL injection: all dynamic SQL uses bound parameters; dynamic identifiers come from static maps.
* Media delivery resolves inside `public/media` with basename + prefix checks and `nosniff`.
* `safeCallbackUrl()` prevents open redirects; reset endpoint does not reveal account existence.

## Remaining issues (not fixed)

* Inconsistent elevated-role checks between `/role` and `/roles` endpoints; no last-super-admin
  protection on status changes.
* Free-claim endpoint still treats a missing price row as free (one price-less book is currently
  a draft with `access='free'`, so no live exploit observed).
* Rate limiting remains in-process and global when `TRUST_PROXY_HEADERS` is false — requires a
  shared store and trusted proxy configuration for production.
* CSP still allows `unsafe-inline`/`unsafe-eval` and `connect-src http://127.0.0.1:*`; removing
  them would break inline styles and captured embeds and needs a nonce/Trusted Types migration.
* `/api/admin/cms/export` allows any admin-level identity to export all CMS entities.
* `resend-verification` has no rate limit; raw `err.message` is returned by some handlers.
* Auth tokens cannot be validated at the edge (middleware checks only cookie presence).

## Negative test summary

Unauthenticated webhook with missing/wrong hash → 401. Student GET admin APIs → 403.
Student PATCH assignment grade → 403. Cross-user note/discussion deletion → denied.
Invalid/`.svg` upload → 415. Paid book locked chapter → hidden with paywall.
