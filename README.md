# SavvyPro — full-stack learning & publishing platform

A database-driven reconstruction of `savvypro.org`, built from the captured
references in `web/clone/savvypro/_reference/` and the UI screenshots in
`public/screenshots/`.

**Stack:** Next.js 16 App Router · React 19 · TypeScript · Tailwind CSS v4 ·
**Turso/libSQL as the only datastore** · first-party session auth ·
**Flutterwave payments**. No Firebase, Firestore, Material UI or Stripe.

The public website is implemented as native Next.js pages with reusable React
components in `src/components/site/*`. The earlier captured page-tree renderer
(PageBlocks/TemplatePage) and its JSON trees have been removed; a one-time
migration generator (`scripts/generate-native-pages.mts`) emitted checked-in
JSX pages and a static stylesheet from the reference. `npm run build` fails if
any retired reference-layer import reappears (`scripts/check-no-reference.mjs`).

## Quick start

```bash
npm install
cp .env.example .env.local
npx tsx scripts/migrate.mts   # apply all migrations to file:local.db
npm run dev                   # http://localhost:3000
```

Production:

```bash
npm run build
npm run start
```

The public site renders without any credentials. For local development the
Turso file database, built-in outbox email driver and local media driver need
no external accounts. Set real Flutterwave keys to exercise hosted checkout.

## Environment

See `.env.example`. Required in production:

| Variable | Purpose |
|---|---|
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Turso database (single source of truth) |
| `FLW_SECRET_KEY` | Flutterwave server API key |
| `FLW_PUBLIC_KEY` | Flutterwave public key (optional for hosted checkout) |
| `FLW_WEBHOOK_SECRET_HASH` | Hash configured in the Flutterwave webhook dashboard |
| `NEXT_PUBLIC_BASE_URL` | Public origin used for redirects |

Optional: `MEDIA_DRIVER`/`CLOUDINARY_*`, `EMAIL_DRIVER`/`SMTP_*`.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` / `build` / `start` | Dev server / production build / serve |
| `npm run type-check` | `tsc --noEmit` |
| `npm test` | Vitest (unit + API integration) |
| `npm run lint` | ESLint (fails on `@mui/*` and `@emotion/*` imports) |
| `npx tsx scripts/migrate.mts` | Apply versioned Turso migrations |
| `npx tsx scripts/seed.ts` | Migrate + import the reference content dataset |
| `npx tsx scripts/create-admin.mts <email> <password>` | Bootstrap a Super Administrator account |
| `node scripts/route-coverage.mjs` | Sitemap URL → app route coverage |
| `node scripts/layout-compare.mjs` | Visual fidelity against the captured reference |

## Modules

- **Public site** — reference-faithful marketing pages, catalogs, course/book
  detail, blog, checkout and legal pages.
- **Identity** — registration, email verification, login, remember-me, password
  reset/change, account deletion, login history. All stored in Turso
  (`users`, `sessions`, verification/reset token tables).
- **Access control** — relational RBAC with five seeded roles and granular
  permissions, enforced in route handlers.
- **Entitlements** — one `canUserAccessResource()` service used by books,
  courses, lessons and resources.
- **Commerce** — server-priced Flutterwave checkout, signed webhooks,
  re-verification against the Flutterwave API, idempotent fulfilment, refunds.
- **Learning** — structured curriculum, lessons, quizzes, assignments,
  progress, certificates.
- **Reading** — bookmarks, highlights, notes, preferences and reading sessions
  persisted in Turso.
- **Admin panel** — live dashboard, CMS, roles, users (including CSV import),
  entitlements, orders, notifications, audit log, support, settings.
- **Student portal** — courses, library, memberships, orders, certificates,
  notifications and profile.

## Verification

See `BACKEND_TEST_REPORT.md`, `ADMIN_TEST_REPORT.md`,
`STUDENT_TEST_REPORT.md`, `SECURITY_TEST_REPORT.md` and
`INTEGRATION_TEST_REPORT.md`. Architecture: `SYSTEM_ARCHITECTURE.md`,
`DATABASE_SCHEMA.md`, `API_SPECIFICATION.md`, `SECURITY_SPECIFICATION.md`.
