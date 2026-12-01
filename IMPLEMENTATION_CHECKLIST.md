# Lena redevelopment — persistent implementation checklist

Source of truth for this run. Updated as milestones are verified.

## Stage 1 — Discovery (COMPLETE)
- [x] Inventory `lena/` (Next 15.0.3, React 18, Turso/libSQL, Tailwind v4, Flutterwave).
- [x] Inventory `_reference/` (193 HTML captures, 181 sitemap URLs, CSS + assets).
- [x] Audit public rendering: 130 `src/content/pages/*.json` captured trees rendered by
      `TemplatePage -> PageBlocks` (the architecture the directive forbids).
- [x] Audit backend: auth/RBAC/entitlements/commerce/learning/reading/admin/student all
      implemented and DB-backed (see `SYSTEM_ARCHITECTURE.md`, `DATABASE_SCHEMA.md`).
- [x] Baseline `tsc --noEmit` = 0 errors.
- [x] Note uncommitted working-tree changes (PageBlocks fidelity tweaks) — preserved,
      not reverted; become obsolete when native pages land.

## Stage 2 — Architecture (COMPLETE)
- Next 16.4.6 + React 19.3.1 installed; flat ESLint config; `middleware.ts` → `proxy.ts`;
  `revalidateTag` cache-life profile fixed; `tsc --noEmit` green.
- Native `src/components/site/*` design system created (shell, primitives, marketing
  components, DB-backed grids, accordion, countdown, auth prompt, legal/info pages).
- One-time migration generator emitted 109 checked-in native `page.tsx` files plus a
  static stylesheet; no runtime captured-tree rendering remains on public routes.
Target:
- Next.js 16.x + React 19.x, App Router, TypeScript, Server Components by default.
- Public: **native** `page.tsx` per route + reusable `src/components/site/*` design system.
  No runtime `PageBlocks` / captured-tree replay on public routes.
- Shared reference-accurate `Header` + `Footer` (single global footer root).
- DB-backed catalog cards, publishing-status-aware listings.
- Admin: original premium SaaS design system; keep existing functional modules.
- Keep student/course/book engines; fix gaps found during verification.

## Stage 3 — Public website
- [x] Next.js 16 upgrade (dependencies, lint config, breaking changes).
- [x] Native site component library (Header, Footer, Hero, cards, grids, forms, breadcrumbs,
      pagination, search, section primitives).
- [x] Migrate all public routes off `TemplatePage`/`PageBlocks` to native pages.
- [x] Hand-build priority pages: `/`, `/courses`, `/books`, `/blog`, `/about-us`,
      `/contact-us`, six legal pages.
- [x] Footer: one reusable reference-derived dark global footer; contact band only on
      `/contact-us`; no duplicate footers.
- [x] DB-connected course/book cards with published-only filtering.
- [x] Verify responsive layouts at 375 / 768 / 1280 with Playwright: one header,
      one footer, zero console errors and zero horizontal overflow on all sampled routes.

## Stage 4 — Backend/data
- [x] Publishing lifecycle retained in CMS manager and API (draft/publish/unpublish/
      schedule/archive/duplicate/revisions); public book/course reads now filter status.
- [x] CRUD + authorization on admin entities verified (RBAC guards in route handlers).

## Stage 5 — Admin
- [x] Premium admin shell (dark grouped sidebar, topbar, mobile drawer, active states).
- [x] Real-data overview with stats, recent registrations/orders/activity and charts.
- [ ] Polish remaining management modules with consistent tables/forms/dialogs/feedback.

## Stage 6-8 — Student / course / book engines
- [x] Existing engines preserved; student dashboard upgraded with real progress,
      library and certificate data; 43 automated tests cover auth, commerce,
      entitlements, reading, RBAC, analytics and regression cases.
- [ ] Live Flutterwave/SMTP/Cloudinary journeys require external credentials
      (documented in IMPLEMENTATION_REPORT.md).

## Stage 9-10 — Integration & QA
- [x] `tsc --noEmit` 0 errors; ESLint 0 errors; Vitest 43/43; production build pass.
- [x] Public/admin route smoke tests and 375/768/1280 browser checks pass.
- [x] No PageBlocks/TemplatePage references left in shipped source; build guard enforces it.

## Stage 11-12 — Cleanup & delivery
- [x] Removed obsolete renderer, templates and captured page data after verification.
- [x] Final implementation report (`IMPLEMENTATION_REPORT.md`) + environment docs.

## Notes
- `_reference/` is read-only — never modify.
- Preserve business logic; never fabricate data or fake payments.
- Work tree had uncommitted changes at session start; preserve until superseded.
