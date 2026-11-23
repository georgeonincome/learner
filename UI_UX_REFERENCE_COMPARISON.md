# UI/UX reference comparison

Date: 2026-11-23. Authority: `_reference/site/www.savvypro.org/*` captured HTML/CSS,
`SPECIFICATION.md`, `ASSETS.md`, captured JS chunks in `_reference/site/cdn.ezycourse.net`.
No authenticated SavvyPro reference was available (hosted EzyCourse SaaS), so authenticated
areas are compared against the captured component CSS/JS and the product's own requirements.

| Area | Reference evidence | Before | Change made | Match |
|---|---|---|---|---|
| Global content width | `.container` ladder 576/768/992/1200/1400, `padding:0 22px` (`bba21c04c9008d1b.css`) | Chrome capped at 1200px | `CONTAINER` now uses the captured `.container` | YES |
| Header height | `._stMenu_inr{height:72px}` | 60px | 72px; dependent page min-heights updated | YES |
| Nav idle / active colours | `--ezy_variable_WDV7i_LNXDu=#000000`, `...LNXDv=#3a34df` (`index.html:331-332`) | idle `#212529`, two permanent purple items (`Private Lessons`, `STUDENT LOGIN`), active `#6662ff` (CTA colour) | idle `#212529`, active `#3a34df` + semibold, exactly one active item by longest href match, hover `#6662ff` | YES (idle is capture's near-black `#212529`; active exact) |
| Logged-out navbar | public menu, STUDENT LOGIN, Sign up, Login | messages/notifications/profile/cart all visible; no Sign up/Login | authenticated rail not rendered when signed out; Sign up/Login added | YES |
| Logged-in navbar | dashboard/account destinations | client-fetched session caused logged-out flash; badge used cart count | server-seeded `SiteHeaderServer`; rail rendered only for real session; badge uses `unread` only | YES |
| Dashboard cards | three summary tiles | static divs, fixed `Group: 0` | links with hover/focus/pointer; DB counts; destinations Courses/Community/Group | FUNCTIONAL (reference dashboard inaccessible) |
| Reader top bar | `._criClmMnu`: 56px `#00192a`, padding 12px 25px; logo 170×33; divider `#6d6969`; 35px ring; close 30px | 56px `#0e1320`, 25×37 fragment logo, 31px ring, 28px close | rebuilt with captured values and full local logo | YES |
| Reader sidebar | `._left_sidebar_crse{width:400px}`; light chapter header `#f7f9fa`/16px/border `#d1d7dc`; lesson rows `12px 7px 12px 53px`; green 20px checks; progress ring; antd tabs; search select | 380px, purple chapter banners, purple checks, no tabs/search | rebuilt to captured geometry, tabs (Course content + functional Notes for books) and working lesson search | YES (formatting/geometry) |
| Reader content offsets | `margin-left:400px`, top 72px (student 110px), bottom 74px | `ml-380`, top 134px, bottom 64px | `xl:ml-400`, top 72px, bottom 74px | YES |
| Reader lesson title | `._lesson_title{border-bottom:1px solid #d4d4d4}` | grey chip | bordered heading | YES |
| Reader bottom action | chunk `33834…`: "Complete & Continue" / "Complete Course" | always "Complete & Continue", plus non-reference Hide Bar | final action label switches; Hide Bar removed | YES |
| Typography | Figtree body; Verdana hero; 50/40/28px hero | Figtree loaded in previous session; inline hero styles from capture | retained; added `.reader-prose` typography and fixed `.lena-prose` light-surface text colour | YES |
| Public pages | 114 captured block trees | homepage bypassed tree in earlier session; restored before this task | unchanged here except container/clipping fixes | STRUCTURAL |
| Blog | light reference "Our Blog / Digital Growth, Simplified." | restyled light in earlier session | unchanged here | STRUCTURAL |

## Limitations

* No authenticated reference screenshots exist in `_reference/`, `.shots/`, `.current-shots/`
  or `public/screenshots/` (the one reader screenshot in `public/screenshots/` is a clone
  capture). Reader fidelity is verified against the captured compiled CSS/JS rules above,
  not against a vendor screenshot, so "YES" means rule-level parity, not pixel equality.
* Reference nav mapping has "Courses → /" on the homepage while the clone maps
  "Home → /"; the active item is correct for the clone's IA and exactly one item is purple.
* Non-reference reader extensions retained because the product requires them: ReaderTools
  font/width/spacing/theme controls, bookmarks, highlights, notes.
