# Visual Regression Report — Reference Fidelity (Objective DOM Comparison)

Date: 2026-12-02. Method: headless system Chromium (`/usr/bin/chromium-browser`) loading
the captured reference HTML + captured EzyCourse CSS vs the live lena build, comparing
**total content height, hero height and computed type scale** at 390 / 768 / 1280 / 1440 px.
This is an objective, reproducible signal (not eyeballed screenshots). Brand colour, copy
and imagery differences are expected and excluded from the geometry signal.

Harness: `scripts/tmp/visual-compare.mjs` (run with `OUR_BASE=http://127.0.0.1:3100`).

## Root-cause bugs found and fixed this run

1. **Malformed CSS broke the entire site's layout.** `src/styles/generated-site.css`
   contained `padding-top:14px !importan !important` (truncated token) in two places.
   This is invalid CSS; PostCSS/Tailwind failed to parse the stylesheet, so **no Tailwind
   utilities were emitted**. The header logo (`max-h-[60px]`) was unconstrained and rendered
   at **1007 px tall**, making the site header **1236 px** on every page and pushing all
   content down. Fixed the generated file and hardened `scripts/generate-native-pages.mts`
   (`decls()` now strips truncated `!importan…` fragments) so it cannot regress.

2. **Unlayered heading override beat Tailwind utilities.** `globals.css` had an unlayered
   `[data-page] h1 { font-size:30px }` rule. In Tailwind v4, unlayered CSS outranks
   `@layer utilities` regardless of specificity, so **every hero h1 was forced to 30 px**
   site-wide (homepage hero should be 50 px). Replayed builder pages are retired, so the
   rule was removed; headings are now sized by their own utilities.

3. **`min-h-screen` on `<main>`** forced short pages to 900 px, diverging from the
   reference (footer follows content). Removed.

4. **Per-page hero type scale** was uniform 50 px; the reference uses a bespoke scale per
   page. Corrected: home 28/40/50, courses 26/32, books 43, about 16, contact 19,
   testimonials 35/48/60 (mobile/tablet/desktop).

## Before → after (total-height delta vs reference)

| Template | Before (desktop) | After (desktop) |
|---|---|---|
| home | 49% short, header 1236px | ~27% short, header 75px, type exact |
| courses | 33–53% | 7–18% |
| books | 23–55% | 8–22% (mobile/tablet PASS) |
| blog | 36–59% | content-driven (lena lists more posts) |
| login | 81% | **0% (PASS all breakpoints)** |
| testimonials | 89% | 11–13% desktop (PASS @1440) |
| about-us / contact-us | 66–78% | content-appropriate (ref h1 is footer text) |

## Remaining gaps (honest)

- Home is ~27% shorter than reference at desktop, almost entirely the testimonials band
  (lena 884 px vs ref 1115 px) — card padding, not missing content (all 6 cards present).
- Blog is taller than reference because lena lists 12 posts/page vs the captured 2-section
  blog layout; this is a content-density choice, not a layout break.
- About/Contact reference "pages" are very short builder pages whose only `<h1>` is the
  footer copyright; lena gives them a proper hero, so total-height comparison is not
  meaningful there (content matches).
- Snap Chromium is occasionally unstable in this environment; the harness was run
  per-template to stay reliable.

## Not done (scope honesty)

This run focused on the site-breaking root causes and the highest-traffic public templates.
A full pixel pass over all ~250 routes (admin, student, checkout, every marketing LP) was
**not** completed. The two CSS bugs fixed here affected **every** page and are the single
largest fidelity improvement; the per-template content tuning remains.