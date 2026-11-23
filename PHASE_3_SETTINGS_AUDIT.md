# Phase 3 — Settings audit, settings-driven behaviour & admin pagination

Scope: `web/clone/savvypro/lena`. Date: 2026-11-23.
All work was limited to the explicitly owned files plus `src/components/layout/Footer.tsx`
(which the assignment explicitly permits for contact/social wiring) and this report.

---

## 1. Setting-by-setting audit

`PlatformSettings` contains **15 settings**. All 15 are present in the admin settings form
(`src/app/admin/settings/page.tsx`) and in `DEFAULT_SETTINGS` (`src/lib/settings.ts`).
No new setting was invented. Seven of the fifteen had *no* consumer in `src/` before this
phase (`getSettings()` was only referenced by `/api/admin/settings` and `/api/auth/register`,
and only `allowRegistration` was actually read).

| # | Setting | Stored / displayed | Consumed before | Connected to (this phase) | Status |
|---|---------|--------------------|-----------------|---------------------------|--------|
| 1 | `siteName` | `site_settings.general` JSON; admin form "Site name" | No | Root `generateMetadata()` → `title`, `applicationName`, `openGraph.siteName`; public footer brand heading | Complete and verified |
| 2 | `tagline` | same; admin form "Tagline" | No | Root metadata title/description fallback; public footer blurb first line | Complete and verified |
| 3 | `supportEmail` | same; admin form | No | Public footer contact band + footer "Contacts" list | Complete and verified |
| 4 | `supportPhone` | same; admin form | No | Public footer "Call us" line | Complete and verified |
| 5 | `whatsapp` | same; admin form | No | Public footer "Chat On WhatsApp" `wa.me` link (digits normalised) + contacts line | Complete and verified |
| 6 | `maintenanceMode` | same; admin form checkbox | No | Registration route returns **503** with a clear message; admin settings page shows an on-screen warning. No middleware, no login gate → administrators can always sign in and disable it | Complete and verified |
| 7 | `currency` | same; admin form "Default currency" | No | `getDefaultCurrency()` / `formatSettingsPrice()` in `src/lib/settings.ts` (delegates to the central `formatPrice()` in `src/lib/catalog.ts`); admin orders display uses it as a fallback when an order has no currency. See limitation L1 | Partially implemented |
| 8 | `address` | same; admin form | No | Public footer contact band (newline-separated) | Complete and verified |
| 9 | `facebook` | same; admin form | No | Public footer Facebook icon URL | Complete and verified |
| 10 | `linkedin` | same; admin form | No | Public footer LinkedIn icon (rendered when configured, http(s) only) | Complete and verified |
| 11 | `twitter` | same; admin form | No | Public footer X/Twitter icon (rendered when configured, http(s) only) | Complete and verified |
| 12 | `seoTitle` | same; admin form | No | Root `<title>` (verified in rendered 404 HTML) | Complete and verified |
| 13 | `seoDescription` | same; admin form | No | Root `<meta name="description">` + Open Graph/Twitter description | Complete and verified |
| 14 | `allowRegistration` | same; admin form checkbox | **Yes** (`/api/auth/register`) | Retained; maintenance check runs first, then the existing 403 closed-registration gate | Complete and verified |
| 15 | `emailVerificationRequired` | same; admin form checkbox | No | `/api/auth/register`: when `false`, new accounts are auto-verified via existing `markEmailVerified()` and the response reflects `emailVerified: true`. When `true`, the original verification-token email flow is unchanged. Existing verified-email gates (`getVerifiedUserId`, checkout) were not weakened | Complete and verified |

**Notifications preference:** there is no notification-related key in `PlatformSettings`, and
none was added. Status: **Missing (by design — no such setting exists; not invented).**
The existing notification feature is driven by `/api/admin/notifications` and per-user
preferences, not by `PlatformSettings`.

### Validation and mass-assignment hardening

`src/lib/settings.ts` now defines `settingsSchema` (zod) with an explicit key list
(`SETTINGS_KEYS`) and `.strict()`:

- `siteName` 1–80 chars; `tagline` ≤ 200; `seoTitle` ≤ 120; `seoDescription` ≤ 300;
  `address` ≤ 200; phone/WhatsApp ≤ 40.
- `supportEmail` must be empty or a valid email; `facebook`/`linkedin`/`twitter` must be
  empty or an **http(s)** URL (plain `z.string().url()` was found to accept `javascript:`,
  so an explicit scheme refinement was added).
- `currency` must be a 3-letter code and is normalised to upper case.
- Booleans must be real booleans (string `"true"` is rejected).
- Unknown keys are rejected → infrastructure secrets cannot be smuggled into the document.
- `getSettings()` re-validates stored JSON and falls back to safe defaults as a whole;
  `saveSettings()` also strips unknown keys as defence in depth.
- `/api/admin/settings` returns **400** with per-field issues on validation failure and
  never echoes the raw request body into the audit log (only the parsed object).
- No infrastructure secrets (DB URL/token, Flutterwave/Cloudinary keys) are exposed through
  settings. Verified: a POST containing `DATABASE_URL` was rejected with 400 and the key was
  absent from the stored document.

---

## 2. Pagination

All listed list APIs now accept `page` (1-based) and `pageSize` (bounded 1–50, default 20;
CMS defaults to 50 for backward compatibility with the unowned `CurriculumEditor` caller)
and return the original array key **plus** `total`, `page`, `pageSize`, `pages`.

| API | Key preserved | Extra fields | Filters preserved | Status |
|-----|---------------|--------------|-------------------|--------|
| `GET /api/admin/users` | `users` | total/page/pageSize/pages | `search` (same LIKE semantics as `listUsers`) | Complete and verified |
| `GET /api/orders` | `orders` | total/page/pageSize/pages | new optional `status`; user/admin scoping unchanged | Complete and verified |
| `GET /api/admin/memberships` | `memberships` | total/page/pageSize/pages | `status` | Complete and verified |
| `GET /api/admin/media` | `items` | total/page/pageSize/pages | — | Complete and verified |
| `GET /api/admin/cms/[entity]` | `items` | total/page/pageSize/pages | `drafts=1` (same published filter as `listEntity`) | Complete and verified |

Counts and slices are executed **server-side** with `COUNT(*)` + `LIMIT/OFFSET` (bound args),
not by fetching and slicing in the browser. `pageSize` is clamped and `page` is floored; out-of-range
pages return an empty array with the correct total rather than an error.

UI updates (all in owned files): request `page`/`pageSize`, show true totals instead of the
page slice length, Previous/Next controls disabled at the boundaries, a per-page selector
(10/20/50), and explicit **loading / error / empty** states. A 403 is reported as a permission
message and is visually distinct from an empty result. Search filters reset to page 1;
the CMS manager resets to page 1 after save/action/delete so newly created (highest-id) items
are visible. All existing CMS field defaults, JSON validation, markdown-upload integration,
and publish/unpublish/schedule/duplicate/archive/restore actions were preserved unchanged.

UI status: **Implemented but partially verified** — SSR smoke tests (HTTP 200) and API
assertions passed, but interactive browser clicks (Next/Previous/page-size) were not automated.

---

## 3. Files modified

Settings + SEO + footer:
- `src/lib/settings.ts`
- `src/app/api/admin/settings/route.ts`
- `src/app/admin/settings/page.tsx`
- `src/app/layout.tsx` (metadata only; body/children structure untouched)
- `src/components/layout/Footer.tsx` (explicitly permitted contact/social wiring)
- `src/app/api/auth/register/route.ts`

Pagination APIs:
- `src/app/api/admin/users/route.ts`
- `src/app/api/orders/route.ts`
- `src/app/api/admin/memberships/route.ts`
- `src/app/api/admin/media/route.ts`
- `src/lib/media.ts`
- `src/app/api/admin/cms/[entity]/route.ts`

Pagination UIs:
- `src/app/admin/users/page.tsx`
- `src/app/admin/orders/page.tsx`
- `src/app/admin/memberships/page.tsx`
- `src/components/admin/MediaLibrary.tsx`
- `src/components/admin/CmsManager.tsx`

Report: `PHASE_3_SETTINGS_AUDIT.md` (this file).

`src/lib/seo.ts` was **not** changed: root metadata was sufficient, and changing the synchronous
`buildMetadata()` would have broken pages that use it as a static `metadata` export.

---

## 4. Database changes

**None.** No migration was added and no schema was altered. Settings continue to be stored as
a single JSON document at `site_settings.key = 'general'`. Pagination uses existing columns
(`created_at`, `id`, `starts_at`, `status`) and existing tables. All temporary QA rows and the
QA-created `general` settings row were deleted after verification; the pre-existing 9
`site_settings` keys and all pre-existing user/order/media rows are unchanged. (Other agents'
QA users present in the shared local DB were left untouched.)

---

## 5. Tests executed and actual results

All checks ran against the already-running `next dev` server on port 3000 with `local.db`,
using a temporary super-admin created solely for QA and deleted afterwards. No credentials
are recorded here.

1. **Type check of owned files** — `npx tsc -p /tmp/opencode/tsconfig.phase3.json --noEmit`
   → exit 0. (The repo-wide `npm run type-check` currently fails on two *pre-existing,
   unowned* problems: a syntax error in `src/lib/lesson-discussions.ts` and a missing
   `@types/nodemailer` declaration used by `src/lib/email.ts`. A temporary ambient shim
   was used outside the repo for the scoped check; neither file was modified.)
2. **Pagination API assertions** (admin session, `pageSize=2`):
   - users: page 1 → 2 items, `total=6`, `pages=3`; page 2 → different ids, same total.
   - users search `@example`: `total=5`, `pages=3` (filter-compatible).
   - orders: `total=6`, `pages=3`, distinct ids on pages 1/2; `status=pending` → `total=6`;
     `status=paid` → `total=0`, `pages=0` (no such rows).
   - media: `total=8`, `pages=4`, distinct ids on pages 1/2.
   - CMS courses `drafts=1`: `total=37`, `pages=19`; published only: `total=33`, `pages=17`
     (drafts flag preserved and count differs accordingly).
   - memberships with 3 temporary rows: `total=3`, `pages=2` (2+1 items);
     `status=active` → `total=1`, `pages=1`. Temp rows deleted (0 remaining).
   - bounds: `pageSize=999` → `pageSize=50`; `page=-4` → `page=1`.
   - unauthenticated: users/media/memberships/CMS/settings → 403, orders → 401
     (never a 200 with empty data).
   - **Result: 0 failures.**
3. **Settings → rendered output** (full 15-key POST, then fetch of a route with no
   page-level metadata):
   - `<title>QA SEO Title from settings</title>` present; SEO description in HTML;
     `application-name` present.
   - Footer contained the changed site name, tagline, support email, support phone,
     WhatsApp number/link, address, Facebook, LinkedIn and X URLs.
   - **Result: 13/13 render assertions passed.**
4. **Settings validation / safety**: rejected (400) invalid email, `javascript:` URL,
   string boolean, unknown key (`DATABASE_URL`), over-long site name, invalid currency.
   Admin could still read settings after each rejection. **Result: 7/7 passed.**
5. **Access gates**: `maintenanceMode=true` → register **503**, admin settings still 200;
   `allowRegistration=false` → register **403**;
   `emailVerificationRequired=false` → register **201** with `emailVerified: true`.
   **Result: 4/4 passed.** Settings restored to original values afterwards.
6. **Admin page SSR smoke**: `/admin/users`, `/admin/orders`, `/admin/memberships`,
   `/admin/media`, `/admin/settings`, `/admin/posts` all returned 200 with the admin cookie.
7. **Vitest suite**: `npm test` and targeted `npx vitest run ...` were attempted but the
   harness stalled after printing `RUN v2.1.9` (even for a single small test file and with
   `--pool=forks`). Migration replay outside vitest completes in ~1.4s, so this appears to be
   a pre-existing vitest/Node runtime issue, not a regression from these changes.
   Status: **Blocked by unavailable test-harness evidence** (manual API verification above
   was used instead).

---

## 6. Remaining limitations

- **L1 — checkout price formatting (Partially implemented).** The settings-driven default
  currency is exposed through `getDefaultCurrency()`/`formatSettingsPrice()` (which delegates
  to the existing central `formatPrice()`) and is used in the owned admin orders view as a
  fallback. The public `CheckoutPanel` still formats prices from the authoritative per-product
  `prices` rows with inline `toFixed(2)`; changing that component is outside the strict file
  ownership for this phase, so no commerce behaviour was touched. Converting it to call the
  central formatter with a settings fallback is a one-line follow-up in an unowned file.
- **L2 — UI interaction verification (Implemented but partially verified).** Pagination
  controls and the 403/empty/loading states were verified by SSR smoke tests and API
  assertions, not by an automated browser session.
- **L3 — CMS default page size.** `GET /api/admin/cms/[entity]` defaults to `pageSize=50`
  (the top of the allowed 20–50 range) so the unowned `CurriculumEditor`, which reads whole
  chapter/lesson lists in one request, keeps working. Very large entities (>50 items) will
  be truncated for that unowned caller unless it opts into paging explicitly.
- **L4 — page-level SEO.** Settings drive the *root* metadata only. Pages that call
  `buildMetadata()` or `pageMeta()` still emit their own titles/descriptions; wiring settings
  defaults into those would require editing many unowned page files. `src/lib/seo.ts` was left
  unchanged to avoid breaking static `export const metadata = buildMetadata(...)` callers.
- **L5 — notifications.** No notifications preference exists in `PlatformSettings`; none was
  created per the "do not invent new settings" rule.
- **L6 — pre-existing repository issues.** `npm run type-check` fails on unowned files
  (`lesson-discussions.ts` syntax error, missing `@types/nodemailer`) and the vitest harness
  stalls on startup. Neither was modified under strict ownership.

---

## 7. Overall status

| Area | Status |
|------|--------|
| Settings enumeration & audit | **Complete and verified** |
| Settings storage/display, zod validation, mass-assignment prevention | **Complete and verified** |
| Root metadata/SEO + footer/social/contact wiring | **Complete and verified** |
| Registration maintenance / registration gate / verification preference | **Complete and verified** |
| Currency connection | **Partially implemented** (L1) |
| Notifications preference | **Missing — no such setting exists** (L5) |
| Server-side pagination + counts in all listed APIs | **Complete and verified** |
| Pagination UI + loading/error/empty states | **Implemented but partially verified** (L2) |
| DB changes | **None** |
| Automated test suite | **Blocked by unavailable test-harness evidence** (L6) |

No administrator was locked out at any point: maintenance mode was implemented as a plain
server-side registration check with the admin panel and login flow untouched, and it was
explicitly verified that an admin could still read/write settings while it was enabled.
