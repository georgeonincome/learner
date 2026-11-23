# UI/UX standardisation report

Date: 2026-11-23.

## Design system changes

* `src/styles/tokens.css` — added `--color-text-on-light` (`#212529`) and
  `--color-text-secondary-on-light` (`#5b6475`). `--color-text-primary` remains the
  dark-surface token so admin/dashboard light-on-dark text is unchanged.
* `src/app/globals.css` — one authoritative `body` rule; added spacing tokens
  (`--space-1…8`), `--radius-sm/md`, `--nav-active` (`#3a34df`), `--nav-idle`, and
  reusable `.ui-focus`, `.ui-card`, `.ui-input`, `.ui-btn` primitives (Tailwind CSS only;
  no Material UI introduced). Added `.reader-prose` and corrected `.lena-prose` text
  colour on light pages.
* `src/lib/layout.ts` — one shared `CONTAINER` using the captured `.container` ladder.
* Header — single idle/active class pair, one active item by longest matching href,
  reference active purple, `aria-current` desktop + mobile, consistent auth states.

## Component standardisation

| Concern | Before | After |
|---|---|---|
| Navbar active state | label-based `ALWAYS_PURPLE`, multiple purple items, hover same as active | href-based single active, `#3a34df`, `#212529` idle, `#6662ff` hover only |
| Auth-dependent nav | client-only fetch, flash, anonymous rail visible | server-seeded session, correct rail per state |
| Dashboard tiles | non-interactive `<div>` | single accessible `Link` pattern with hover/focus/pointer |
| Sidebar (reader/dashboard/admin) | mixed breakpoints/widths | `xl` 400px reader, `lg` 274px dashboard, `lg` 3/9 admin |
| Rich text | `.lena-prose` used dark-surface text token on light pages | explicit light-surface colours; shared `.reader-prose` for reader/markdown |
| Wide content | fixed 760px reader, fixed 564px checkout column | `min(760px,100%)`, fluid `xl` checkout grid |

## Pages covered

Public: homepage, courses, books, blog, cart, checkout, community, login/signin/signup.
Student: dashboard, courses, community, library, reader, profile, notifications, orders.
Admin: overview, books (with Markdown upload), courses, memberships, users, orders, media,
settings, audit, roles, support, testimonials. Routes that did not exist were not invented.

## Non-goals / preserved behaviour

* No checkout, cart, payment, webhook, entitlement, auth or migration logic was rewritten.
  Changes to the header touched only rendering; the existing `/api/cart`, guest cart,
  `savvypro:cart-updated` event and `safeCallbackUrl` behaviour remain intact (the cart
  drawer now also emits the event after mutations).
* Public captured pages still render through `PageBlocks`; only container nesting and
  clipping behaviour changed.
* No new accent colours beyond the captured palette were introduced.
