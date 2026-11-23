# Phase 4 — Deployment readiness

Date: 2026-11-23. No live environment was modified or deployed.

## Current configuration

* `package.json` scripts: `dev`, `build` (with `prebuild` no-reference guard), `start`, `lint`,
  `type-check`, `test`. **No migration or backup script in `package.json`**; migrations are run
  manually via `scripts/migrate.mts` in `scripts/dev-local.sh`.
* No Dockerfile, Procfile, `vercel.json`, CI workflow or scheduler config.
* `.env.example` documents Turso, Flutterwave, media, email, AI, `CRON_SECRET`, and now
  `TRUST_PROXY_HEADERS`. `.env.local` here uses placeholder Flutterwave keys, local file DB and
  local media/email drivers — suitable for development only.
* `next.config.js` sets HSTS (production only), CSP with `unsafe-inline`/`unsafe-eval` and a
  permanent `connect-src http://127.0.0.1:*`, frame/img/font host allow-lists.
* Sessions use httpOnly/SameSite=Lax cookies with `secure` derived from `NODE_ENV=production`.

## Blockers (must be resolved before deployment)

| # | Blocker | Status |
|---|---|---|
| D1 | No production migration step; a fresh DB would have no tables | **Critical blocker** — add `db:migrate` script + deploy hook |
| D2 | `database/schema.sql` is a stale 10-table snapshot while 69 tables exist via migrations; `PRODUCTION-CHECKLIST.md` tells operators to apply it | **Critical blocker** — point checklist to migrations |
| D3 | Local file DB default (`file:local.db`), no replication/failover | **Requires configuration** — provision Turso remote URL/token |
| D4 | `MEDIA_DRIVER=local` writes to `public/media` at runtime | **Critical blocker** on serverless/immutable/rolling deploys — use Cloudinary |
| D5 | No startup env validation; `ALLOW_DEV_MAIL_TOKENS` must be unset in prod | **Requires configuration** |
| D6 | No real Flutterwave keys/webhook hash; live settlement unverified | **Requires external service** |
| D7 | No SMTP/email service configured; mail is logged to `email_log` | **Requires external service** |
| D8 | Cron publisher has no scheduler caller | **Incomplete** — configure external cron with `CRON_SECRET` |
| D9 | No backup/restore scripts and no tested restoration | **Critical blocker** — do not claim backups work |
| D10 | No structured logging/error boundaries/alerting; raw error messages in some APIs | **Incomplete** |
| D11 | CSP includes localhost exception and unsafe-inline scripts in production | **Requires configuration** (nonce/Trusted Types migration needed) |

## Persistence of uploaded media

`src/lib/media.ts` local driver writes files into `public/media` and stores metadata in the DB.
These files are **not** in the repository (except seed samples) and will be lost on container
replacement or when deploying a read-only filesystem. Cloudinary support exists in code but is
not configured. Covers, assignment attachments and PDFs must be migrated to Cloudinary before
a real deployment.

## URL/HTTPS assumptions

`NEXT_PUBLIC_BASE_URL` must be the public HTTPS origin. Several auth routes still use
`process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'` directly instead of `getBaseUrl()`,
so a misconfigured production hostname produces broken verification/reset links. The webhook
callback base also falls back to the request origin. `secure` cookie flags depend on
`NODE_ENV=production` rather than the request protocol.

## Recovery

No backup or restore automation exists. The only safe procedure today is a manual copy of
`local.db` (or `turso db dump` for remote) and a documented restoration test — neither is
scripted or verified. Migration 0017 was applied to a copy first during Phase 4, which is the
recommended pattern.

## Verdict

**Not production-ready.** The application builds and passes tests, but deployment requires
remote database provisioning, deploy-time migrations, object storage, real payment/email
credentials, scheduler configuration, secret hygiene, error handling and a tested backup.
