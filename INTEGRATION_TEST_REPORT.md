# Integration & Journey Test Report

**Date:** 2026-11-22

## Automated integration evidence (33 tests pass)

1. **Registration → verification → login**: `users` row created with scrypt
   hash, verification token issued, login creates a Turso session and cookie.
2. **Password recovery**: reset token replaces the password and revokes sessions.
3. **Flutterwave purchase → access**: signed webhook re-verifies the charge with
   the Flutterwave API, checks amount/reference, fulfils the order and writes
   an entitlement; duplicate webhook delivery is a no-op.
4. **Payment tampering**: amount mismatch and invalid webhook hash are rejected.
5. **RBAC → permission decision**: role assignment/removal changes server-side
   permissions immediately.
6. **Notifications**: templated messages persist to the inbox with unread state.
7. **Reading state**: preferences, bookmarks and notes round-trip through Turso.
8. **Analytics**: inserting real profile/order rows changes dashboard aggregates.
9. **Cart end-to-end**: add → enriched list → quantity/subtotal update → removal → isolation between guest carts; free-cart checkout grants entitlements and empties the cart; paid carts create one Flutterwave order for all items.

## Journeys

| # | Journey | Status |
|---|---|---|
| 1 | Register → verify → dashboard | Implemented (dev token flow) |
| 2 | Course purchase via Flutterwave → enrolment | Server path tested |
| 3 | Book purchase → library → reader | Server path implemented |
| 4 | Membership → automatic entitlements | Implemented in fulfilment |
| 5–8 | Admin publishes book/course/membership/blog | CMS CRUD + scheduling implemented |
| 9 | Course completion → certificate | Server-verified issue path implemented |
| 10 | Book resume at saved position | Persistence implemented |

## Honest statement

All ten journeys have server-side implementations and the critical backend
paths are covered by automated tests. Full browser execution requires real
Flutterwave test credentials and a running stack; the Playwright journey spec
is skipped unless those are supplied, so this report does not claim 100%
browser-level verification.
