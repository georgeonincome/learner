# UI squeeze diagnosis and fix

Date: 2026-11-23. Method: source audit (no markdown reports used as evidence) plus
before/after screenshots at 1440/1024/768/390/360px.

## Root causes found

| # | Cause | Evidence | Effect |
|---|---|---|---|
| 1 | Two competing width systems | `src/lib/layout.ts:6` capped chrome at `max-w-[1200px] px-4 sm:px-6`; `globals.css` `.container` used the captured 576/768/992/1200/1400 ladder | At 1440px captured pages were 1400px wide while header/footer/dashboard were 1200px — chrome looked inset/squeezed |
| 2 | Dark body behind transparent captured sections | root layout set `bg-[var(--color-bg-hero)] text-[var(--color-text-primary)]` on `<body>`; two conflicting `body` rules in `globals.css` | Light content read as a narrow bright island on dark navy |
| 3 | Nested `.container` nodes in captured builder trees | `PageBlocks.tsx:174` gave every `Container` node the `container` class; `home.json`, `business-solutions.json`, `learn-with-expert-guidance.json` contain 3-deep chains | Each level re-applied max-width + 24px padding; at 360px text collapsed to ~200px |
| 4 | `overflow-x:hidden` injected from captured section styles | `inline.ts` passed it through; ~96 captured pages affected | Wide tables/headings were clipped instead of wrapping/scrolling |
| 5 | Duplicate horizontal padding | `cart/page.tsx` outer `px-4` + `CONTAINER`; `community/page.tsx` outer `px-2 sm:px-2` + `CONTAINER` | 32–40px per side lost on mobile |
| 6 | Fixed checkout column | `CheckoutPanel.tsx` `lg:grid-cols-[564px_minmax(0,1fr)]` | At 1024px order summary got ~367px |
| 7 | Reader sidebar engaged at `md` (768px) with 380px width | `WatchSidebar.tsx`, three reader pages, `ReaderChrome.tsx` | At 768px content column was only ~344px |
| 8 | Dashboard sidebar engaged at `md` with 274px | `DashboardShell.tsx:86-87` | At 768px cards got ~422px |
| 9 | Stale 75px header-height constants | cart/checkout/AuthShell | Vertical misalignment after header changed height |
| 10 | Reader text hard-capped at 760px | `ReaderTools.tsx` inline `maxWidth` | Content stayed narrow even on wide screens; on mobile it overflowed |

## Fixes implemented

1. `src/lib/layout.ts` — `CONTAINER = 'container mx-auto'` so chrome uses the same
   captured geometry as page content.
2. `src/app/layout.tsx` — removed dark utilities from `<body>`; `globals.css` has one
   authoritative body rule; `TemplatePage.tsx` main is explicitly `bg-white`.
3. `PageBlocks.tsx` — threads `insideContainer` through recursion; only the outermost
   captured `Container` keeps the `container` class.
4. `src/lib/pageblocks/inline.ts` — drops `overflow-x:hidden` from replayed styles.
5. Removed duplicate padding in cart/community; fluid checkout grid at `xl`.
6. Reader sidebar moved to `xl` at 400px with matching content offsets; bottom bar updated.
7. Dashboard sidebar moved to `lg`; page min-heights updated for the 72px reference header.
8. ReaderTools `maxWidth: min(<setting>px, 100%)`; defaults aligned to backend
   (18px / 1.7 line-height).

## Before / after observations

* Before: at 1440px the header content ended ~224px earlier than the page content;
  at 360px captured pages had 3 nested containers and heavy inset.
* After: header/footer/cards/content share the same left/right edges at all widths.
  Automated check at 1440/1280/1024/768/390/360 across `/`, `/courses`, `/books`,
  `/blog`, `/dashboard`, `/admin` found **0 horizontal-overflow pages** (see
  `UI_UX_TEST_RESULTS.md`).
* Screenshots: `/tmp/opencode/before-*-d.png` vs `/tmp/opencode/after-*-d.png`
  (also `-t` 768 and `-m` 390 variants).

## Deliberate non-changes

Captured pages keep the reference 1400px maximum; public pages are *not* forced full
bleed. The admin 3/9 column split, dashboard 274px sidebar and 400px reader sidebar are
retained at appropriate breakpoints because the reference/product requires them.
