# VISUAL_REGRESSION_REPORT.md — SavvyPro reconstruction (Phase 10)

Method: screenshot-free layout comparison. `scripts/layout-compare.mjs` loads each
captured reference page (HTML + compiled CSS) in Playwright and the reconstructed route
at the same viewport, then compares top-level section order, bounding boxes and computed
typography. Tolerance ±4 px. Brand colour/copy/image differences are expected and not
scored. No screenshots exist in the reference archive (per the brief).

Run: 2026-11-20, `node scripts/layout-compare.mjs` → `docs/COMPARISON.md`.

---

## 1. Result

**0 / 45 cells PASS.** Every template fails at every viewport.

| Template | Viewports | Sections (ref/lena) | Max box Δ | Max type Δ |
|---|---:|---|---:|---:|
| home | 375/768/1024/1280/1536 | 11 / 5 | 999–2352 px | 8–20 px |
| catalog (`/courses`) | 375–1536 | 7 / 2 | 999 px | 2–24 px |
| course-detail | 375–1536 | 14 / 0 | 999 px | 999 px |
| books | 375–1536 | 14 / 2 | 999–1164 px | 7–15 px |
| blog | 375–1536 | 3 / 1 | 999–2645 px | 0–4 px |
| auth (`/login`) | 375–1536 | 2 / 1 | 999–1088 px | 2–6 px |
| about-us | 375–1536 | 3 / 2 | 999 px | 12–34 px |
| contact-us | 375–1536 | 5 / 2 | 999 px | 9–31 px |
| testimonials | 375–1536 | 8 / 2 | 999 px | 2–10 px |

## 2. Root cause

The comparison measures **top-level section counts and geometry**. The reconstructed
pages are original Tailwind templates (`src/components/templates/TemplatePage.tsx`,
`CourseDetail.tsx`, `BlogGrid.tsx`) with far fewer top-level sections than the
reference's builder block trees (home 11 vs 5; testimonials 8 vs 2; course-detail 14 vs
0). This is the S1 decision (`3dff0aa`) that retired the captured-DOM/CSS replay layer
in favour of original templates. The delta is structural, not a pixel tweak.

## 3. Severity of discrepancies

| Severity | Discrepancy | Impact |
|---|---|---|
| **critical** | Reference section structure absent (home hero/path-picker/testimonials/pillars; course-detail 14 sections; books 14; testimonials 8) | page geometry cannot match |
| **critical** | Palette is Lena teal/gold, not `#6662ff`/`#00a3ff`/`#ff007a`/`#101b2f`/`#d9d9d9` | brand mismatch |
| **critical** | Reader/watch layout not reproduced (sidebar/top menu/chapter accordion) | Phase 7 gap (partially addressed this pass) |
| high | Hero typography (50 px, 100 px padding, bg image) | visual |
| high | Card radius/min-height, section band backgrounds | visual |
| medium | Header 75 px sticky blur | visual |
| medium | Container widths / breakpoints | visual |

## 4. Reader-specific comparison

The reference watch page is a fixed-sidebar layout (56 px top menu + 400 px sidebar +
content). The reconstruction now has `/student/courses/:c/watch/:l` with that geometry
(`WatchSidebar.tsx`). A dedicated visual comparison of the watch page is **not** part of
the 45-cell harness (it only covers the 9 marketing templates) and remains to be run
manually. See `READER_ENGINE_TEST_PLAN.md` §1.

## 5. Outstanding discrepancies

1. Rebuild the 9 templates from the reference block trees (section count, padding,
   backgrounds, typography) — the only way to move off 0/45.
2. Switch `tokens.css` to the reference palette (or obtain George's decision to keep the
   Lena brand).
3. Complete the reader (countdown, multi-lesson, subtitles, motivation popup, sidebar
   tabs, video poster) — `READER_ENGINE_SPECIFICATION.md` §13.
4. Re-run the harness after each template rebuild.

## 6. Honest statement

Visual parity is **not achieved**. 0/45 cells pass; the harness is not failing on a
tolerance technicality but on missing structure. No page is reported as visually
verified.