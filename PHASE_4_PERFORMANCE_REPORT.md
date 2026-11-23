# Phase 4 — Performance report

Date: 2026-11-23. Measurements, not estimates.

## Method

* Copied `local.db` to `/tmp/opencode/perf-test.db` (production build, port 3001).
* Injected deterministic fixtures: **1,005 users, 537 courses, 1,010 books, 11,107 lessons,
  10,006 orders, 5,002 assignment submissions, 5,012 community posts**.
* Measured 3 sequential HTTP requests per route against `next start` with the fixture DB;
  median/min/max reported below. CPU/host is the local development machine — these are
  **relative** indicators, not SLA guarantees.

## Results

| Route | Before fix (median) | After fix (median) | Notes |
|---|---:|---:|---|
| `/` | 193 ms | 169 ms | captured block tree |
| `/courses` | 105 ms | 128 ms | DB catalogue (12 rows) |
| `/books` | **500 ms** | **117 ms** | was rendering all 1,010 books; now paged |
| `/blog` | 150 ms | 71 ms | DB posts |
| `/admin` | 96 ms | 110 ms | aggregate counts over large tables |
| `/admin/users?page=1` | 68 ms | 53 ms | server-side pagination |
| `/admin/orders?page=1` | 98 ms | 52 ms | server-side pagination |
| `/admin/courses?page=1` | 108 ms | 57 ms | server-side pagination |
| `/admin/books?page=1` | 45 ms | 46 ms | server-side pagination |
| `/api/admin/users?page=1&pageSize=20` | 22 ms | 23 ms | API |
| `/api/admin/cms/courses?page=1` | 25 ms | 24 ms | API |
| `/api/admin/cms/lessons?page=1` | 22 ms | 22 ms | API |
| `/api/admin/media?page=1` | 35 ms | 19 ms | API |

## Bottleneck found and fixed

`src/components/catalog/DbCatalogSection.tsx` used `listBooks()` which selected **every**
published book and rendered all of them. With 1,010 books `/books` took ~500 ms and produced a
very large HTML document. Added `listBooksPaged()` in `src/lib/content.ts` (COUNT + LIMIT/OFFSET,
search compatible) and wired `page`/`q` through `/books` and `/courses` with Previous/Next
controls. Result: `/books` median 500 ms → 117 ms with only 12 cards rendered.

## Other observations

* Admin aggregate dashboard (`analytics.ts`) performs ~25 COUNT/SUM queries per load; it still
  responds in ~110 ms with these fixtures, but it is the most likely future bottleneck.
* `getCurriculum()` loads all lessons for a course in two queries; a single course with 11,107
  lessons would produce a very large watch sidebar. Our fixture spread lessons across 500
  courses (≈20 each), so this was not stress-tested at the extreme.
* Rate limiting remains in-process (per-instance) and the DB is a single local file; neither is
  a scalable production configuration.
* No client bundle profiling or image-optimisation audit was performed; do not claim
  front-end performance parity.

## Fixture cleanup

`/tmp/opencode/perf-test.db` is outside the project and was used only for these measurements;
it can be deleted. No fixture rows were written to `local.db`.
