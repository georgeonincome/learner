# Database audit

Date: 2026-11-22. Store: Turso/libSQL (`TURSO_DATABASE_URL=file:local.db` in development).

## Schema and migrations

* Versioned migrations `0001_init.sql` … `0013_featured_book_price.sql` applied in filename
  order by `scripts/migrate.mts`, tracked in `schema_migrations`.
* `local.db` had all migrations through `0012` applied; `0013` was applied in this session
  (verified: one FREE price row for book `50150`).
* `database/schema.sql` is **incomplete**: it creates only 9 tables while the app depends on
  the migration set (reading, certificates, notifications, quizzes, assignments, commerce).
  A fresh deploy running only `schema.sql` would break those features. Documented; the seed
  CLI (`scripts/seed.ts`) applies migrations first.
* `book_progress` is created at runtime (`src/lib/books.ts:18-33`) instead of by a migration.
  Needs a migration for schema completeness.

## Integrity findings

| Finding | Status |
|---|---|
| Foreign keys: most relations declared in app logic; SQLite foreign_keys not globally enforced | PARTIAL |
| Unique constraints: `access_grants(user,type,id)`, `book_progress(user,book,chapter)`, `processed_events(event_id)`, `cart_items(user_key,product_type,product_id)` | VERIFIED |
| Membership subscriptions could be duplicated on webhook retry | FIXED (conditional insert on active tier) |
| Deterministic idempotency keys for pending orders | FIXED (`chk_<uid>:<type>:<id>`, `cart_<uid>`) |
| `50150` book had no price row | FIXED (migration 0013, data preserved) |
| `access_grants.status` queried but column absent | FIXED (select `id`) |
| Missing price treated as free | FIXED (entity `access` rule is authoritative) |
| Destructive reset | Never performed; all work applied additively to `local.db` |

## Data snapshot (read-only checks in this session)

`local.db`: 36 courses, 305 chapters, 1,106 lessons, 96 lesson-progress rows, 12
certificates, 2 users, 0 book_progress/bookmarks/highlights/notes rows. Only 4 lessons
contain real media; the rest are `pending` placeholders inherited from the reference capture.

## Rollback/recovery

* Migrations are additive `CREATE TABLE IF NOT EXISTS` / `ALTER TABLE ... ADD COLUMN`
  statements; runner tolerates duplicate-column errors. No destructive down-migrations.
* Backup strategy: copy `local.db` before schema changes. Migration 0013 adds one row and
  updates one book flag (`access='free'`), reversible with a targeted DELETE/UPDATE.

## Documentation inconsistencies

* `docs/DATABASE_SCHEMA.md`, `DATA-ARCHITECTURE.md` predate several migrations; this audit
  and `COMPLETE_PARITY_AUDIT.md` supersede them where they conflict.
