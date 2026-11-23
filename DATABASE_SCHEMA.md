# SavvyPro — Database Schema

**Turso / libSQL is the only datastore.** Identity, content, commerce, learning
and engagement all live in the same relational database. Schema is managed by
`database/migrations/*.sql` via `scripts/migrate.mts` (`schema_migrations` table).

## Migration history

| Version | Purpose |
|---|---|
| `0001_init` | Profiles, orders, enrollments, memberships, progress, bookings, leads |
| `0002_content` | CMS: courses, chapters, lessons, prices, books, blog, pages, media, revisions, audit, coupons, certificates, submissions |
| `0003_commerce` | `access_grants`, order→entity linkage |
| `0004_payment_intent` | `orders.payment_intent_id` for refund reconciliation |
| `0005_certificate_title` | Immutable course-title snapshot |
| `0006_platform` | RBAC, notifications, entitlements, reading state, support |
| `0007_rbac_scope_fix` | `platform.manage` restricted to Super Administrators |
| `0008_account_status` | Suspension/deletion state on profiles |
| `0009_turso_auth` | **First-party auth**: `users`, `sessions`, verification/reset tokens |
| `0010_flutterwave` | `orders.flutterwave_tx_ref`, `flutterwave_transaction_id`, `payment_reference` |
| `0011_legacy_column_names` | Renames leftover gateway-specific column names |

## Identity & access (Turso)

- **`users`** — `id` PK, unique `email` (case-insensitive), `password_hash`
  (`salt:scrypt`), names, `email_verified`, `role`, `account_status`, contact
  fields, timestamps.
- **`sessions`** — `token_hash` PK (SHA-256 of the raw cookie token), `user_id`
  FK, `expires_at`, `remember_me`.
- **`email_verification_tokens`**, **`password_reset_tokens`** — hashed tokens
  with expiry.
- **`profiles`** — extended profile projection keyed by the same `id`, kept in
  sync by `src/lib/auth.ts`.
- **`login_history`** — uid, IP, user agent, success, timestamp.
- **`roles` / `permissions` / `role_permissions` / `user_roles`** — relational
  RBAC. Five system roles; 19 granular permissions; custom roles supported.

## Content & publishing

`courses`, `chapters`, `lessons`, `prices`, `books`, `programs`,
`membership_tiers`, `blog_posts`, `blog_categories`, `pages`, `testimonials`,
`faqs`, `products`, `community_spaces`, `webinars`, `media`, `site_settings`,
`navigation_items`, `revisions`, `audit_log`, `slug_redirects`.

Publishable rows carry `status` (`draft`, `scheduled`, `published`, `archived`),
`publish_at`, SEO fields and soft-delete `deleted_at`.

## Commerce & entitlements

- **`orders`** — id, user, status, total (cents), currency, idempotency key,
  `entity_type`/`entity_id`, `flutterwave_tx_ref` (unique),
  `flutterwave_transaction_id`, `payment_reference`, `coupon_code`.
- **`order_items`**, **`coupons`**, **`cart_items`**, **`processed_events`**
  (webhook idempotency).
- **`enrollments`** (courses), **`access_grants`** (books/products),
  **`memberships`** (subscriptions).
- **`entitlements`** — unified grants with `source` (purchase, membership,
  assignment, promotion, manual), `status`, `starts_at`, `ends_at`.
- **`membership_tier_entitlements`** — resources unlocked by each plan.

## Learning & reading

`lesson_progress`, `book_progress`, `quiz_submissions`,
`assignment_submissions`, `certificates`, `bookmarks`, `highlights`, `notes`,
`reading_preferences`, `reading_sessions`.

Reading positions use a stable chapter-index + character-offset model so
editing content does not erase bookmarks or progress.

## Communication

`notifications`, `notification_templates`, `announcements`, `email_log`,
`support_requests`.

## Integrity & security

- FKs on child→parent relations; unique indexes on emails, slugs, enrollment,
  grants, entitlements, webhook events and tx refs.
- Expired entitlements yield `expired`, never `allowed`.
- All SQL uses bound parameters; CMS dynamic columns are whitelisted.
- Password hashes never contain plaintext; raw session/token values are never
  stored.

## Backup

Development: `cp local.db backups/local-$(date +%F).db`.
Production: `turso db dump <db> > backup.sql`; restore with
`turso db shell <db> < backup.sql` then `npx tsx scripts/migrate.mts`.
