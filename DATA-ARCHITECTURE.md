# DATA ARCHITECTURE

**Decision: Turso (libSQL/SQLite) is the single source of truth for everything —
identity, content, commerce, learning and engagement.**

## Why

- Orders, sessions, entitlements and progress need ACID guarantees, unique
  constraints and relational reporting.
- Keeping identity in the same database removes cross-store joins and makes
  access checks atomic.
- A single relational store keeps deployment simple (modular monolith).

## Core tables

- **Identity:** `users`, `sessions`, `email_verification_tokens`,
  `password_reset_tokens`, `profiles`, `login_history`.
- **Access:** `roles`, `permissions`, `role_permissions`, `user_roles`.
- **Content:** `courses`, `chapters`, `lessons`, `books`, `blog_posts`, `pages`,
  `membership_tiers`, `media`, `site_settings`, `revisions`, `audit_log`.
- **Commerce:** `orders`, `order_items`, `prices`, `coupons`, `cart_items`,
  `processed_events`, `enrollments`, `access_grants`, `memberships`,
  `entitlements`, `membership_tier_entitlements`.
- **Learning/reading:** `lesson_progress`, `book_progress`, `quiz_submissions`,
  `assignment_submissions`, `certificates`, `bookmarks`, `highlights`, `notes`,
  `reading_preferences`, `reading_sessions`.
- **Communication:** `notifications`, `notification_templates`,
  `announcements`, `email_log`, `support_requests`.

See `DATABASE_SCHEMA.md` for the full migration history and integrity rules.

## ID linking

- `users.id` is the canonical user id. `profiles.auth_user_id` and every other
  user-owned table (`orders.auth_user_id`, `sessions.user_id`,
  `entitlements.auth_user_id`, …) reference it directly — no mapping table.
- Course/lesson ids are denormalized strings matching CMS slugs and numeric ids.
- Flutterwave links by `orders.flutterwave_tx_ref` (unique) and
  `flutterwave_transaction_id`.

## Migrations

Applied with:

```bash
npx tsx scripts/migrate.mts
```

`schema_migrations` tracks applied versions; migrations are idempotent and
order-independent with respect to duplicate columns.
