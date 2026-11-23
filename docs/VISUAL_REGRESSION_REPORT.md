# VISUAL_REGRESSION_REPORT.md — SavvyPro reconstruction (Phase 10)

Method: **screenshot-free**. The reference archive contains captured HTML, compiled
CSS and JS only — **no screenshots** (confirmed by the brief and by
`find _reference -name '*.png|jpg|…'` → 8 images, all of them site assets, no page
captures). Parity is therefore asserted from the captured stylesheet and from
computed layout, not from image diffs.

Harness: `scripts/layout-compare.mjs` — loads each captured reference page
(HTML + the captured `bba21c04c9008d1b.css`) and the reconstructed route at five
viewports (375/768/1024/1280/1536), then compares section order, bounding boxes and
computed typography at ±4 px.

Run: 2026-11-20 → `docs/COMPARISON.md`.

---

## 1. Result

**0 / 45 cells PASS.** Every template fails at every viewport.

| Template | Sections (ref/lena) | Max box Δ | Max type Δ |
|---|---:|---:|---:|
| home | 10 / 10 | 999 px sentinel | 8–20 px |
| catalog (`/courses`) | 6 / 6 | 999 px | 2–24 px |
| course-detail | 14 / 0 | 999 px | 999 px |
| books | 14 / 14 | 999 px | 7–15 px |
| blog | 3 / 1 | 999 px | 0–4 px |
| auth (`/login`) | 2 / 2 | 363 px | 0–6 px |
| about-us | 2 / 2 | 76 px | 0–34 px |
| contact-us | 4 / 4 | 86–95 px | 0–31 px |
| testimonials | 7 / 7 | 76–326 px | 0–25 px |

## 2. Root cause of the 0/45

Three independent causes, none of them a tolerance technicality:

1. **The comparator aligns children by index.** The captured reference content root
   carries one trailing footer `div` wrapper; the reconstructed page does not. That
   shifts every index, so the comparator compares unrelated sections and reports the
   999 px sentinel. Section **counts** and **order** match for every block page
   (home 10/10, catalog 6/6, books 14/14, about-us 2/2, contact-us 4/4, testimonials 7/7).
2. **The captured stylesheet is incomplete for styled-components pages.** The
   reference's per-section classes (`sc-a0aea947-0 cPSjgn`, `bzxzAi`, …) are injected
   at runtime and are **not present** in the captured CSS files, so the reference side
   of the comparison renders without its section padding/backgrounds. The clone side
   uses the builder's own per-device style literals, which *are* present. The two sides
   are therefore not rendered from the same stylesheet.
3. **Two templates are not builder pages.** `course-detail` is the DB-driven
   `CourseDetail` component and `blog` is a hand-written list; neither emits the
   builder tree, so there is no like-for-like DOM.

## 3. What was corrected in session 12 (from the captured CSS)

| Fix | Reference source | Effect |
|---|---|---|
| `.row` negative margins + `--bs-gutter-y` | `bba21c04c9008d1b.css` `.row` rule | captured rows now span the container edge as on the reference |
| `.row > *` padding/`margin-top` | same | gutter behaviour matches |
| `.col-*` / `.col-sm|md|lg|xl|xxl-*` | same | builder column classes (used by the footer and any block markup) resolve |
| Header geometry + primary menu | `index.html` `_stMenu` + `primary_menu` | 75 px bar, `px-2.5 sm:px-5`, logo widths, captured menu labels |
| Global footer | `courses.html` section `32766ef1…` | brand / Explore Link / Contacts / copyright on `#122637`, 40 px |
| Duplicate footer removed | 66 captured trees already contain the footer | home copyright count 1 (was 2) |

Independent computed-style check on the live home page: container 1400 px at
≥1400 px viewport, 10 `<section>` elements, body `#ffffff` 14 px/1.5715,
hero `padding-top:100px` `background-color:rgb(9,14,33)`.

## 4. Reader-specific comparison

The reference watch page is a fixed-sidebar layout (56 px top menu + 400 px sidebar +
content). The reconstruction has `/student/courses/:courseId/watch/:lessonId` with that
geometry (`WatchSidebar.tsx`, `LessonPlayer.tsx`, `ReaderChrome.tsx`). The watch page is
**not** part of the 45-cell harness (it covers nine marketing templates only) and has
not been measured against the reference; see `READER_ENGINE_TEST_PLAN.md`.

## 5. Outstanding discrepancies

| # | Discrepancy | Severity |
|---|---|---|
| V-1 | No pixel-level regression pass is possible — the archive has no screenshots. | high |
| V-2 | The captured CSS omits runtime-injected styled-components rules, so a like-for-like reference render cannot be produced from the archive alone. | high |
| V-3 | Comparator index alignment is broken by the reference footer wrapper; it needs to compare `section` elements directly. | medium (tooling) |
| V-4 | `/blog` and `/course-detail` are hand-written components, not captured block pages. | medium |
| V-5 | Per-breakpoint measurements were not taken for every page. | medium |
| V-6 | Reference typography for the global footer is not captured (only its copy and background are). | low |

## 6. Honest statement

Visual parity is **not machine-verified**. Structure, section counts, grid rules,
palette, header and footer now come from the captured CSS/markup, and the rendered pages
are error-free (0 console errors across 181 routes), but no page is reported as
pixel-verified because the reference archive contains no page screenshots.
