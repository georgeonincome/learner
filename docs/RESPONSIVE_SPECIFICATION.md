# RESPONSIVE_SPECIFICATION.md — SavvyPro reference (Phase 2)

No screenshots exist; responsive behaviour is derived from the per-device
`settings.style.{desktop,tablet,mobile}` objects in every captured page's block tree
and from the media queries in `bba21c04c9008d1b.css`.

---

## 1. Breakpoints

Compiled CSS media widths (px): 360, 420, 480, 575, 576, 600, 757, 758, 767, 768, 980,
991, 992, 1024, 1025, 1199, 1200, 1201, 1280, 1299, 1399, 1400, 1440, 1499, 1500,
1505, 1520, 1536, 1550, 1560, 1599, 1600, 1660, 1699, 1700, 1730.

| Family | Width | Source |
|---|---|---|
| Bootstrap containers | 576 / 768 / 992 / 1200 / 1400 | `.container` max-width 576/768/992/1200/1400 |
| Bootstrap grid | 576 / 768 / 992 / 1200 | `.col-*` breakpoints |
| max-width overrides | 575 / 767 / 991 / 1199 / 1399 | component CSS |
| device-specific | 480 / 600 / 1024 / 1280 / 1440 / 1500 / 1536 / 1600 | app/component CSS |
| audit viewports | 375 / 768 / 1024 / 1280 / 1536 | `scripts/layout-compare.mjs` |

## 2. Containers and grids per breakpoint

| Breakpoint | `.container` max-width | `.container-sm` | Notes |
|---|---|---|---|
| <576 | 100% (fluid) | 540 | mobile single column |
| ≥576 | 576 | 540 | |
| ≥768 | 768 | 720 | tablet |
| ≥992 | 992 | 960 | desktop |
| ≥1200 | 1200 | — | |
| ≥1400 | 1400 | — | xxl 1320 |

Gutters: 1.5 rem (24 px) `.row`; builder columns `.col-sm-6.col-6.col-md-6.col-lg-6`
collapse to full width below their breakpoint.

## 3. Per-device values (block tree)

### 3.1 Home hero

| Property | Desktop | Tablet | Mobile |
|---|---|---|---|
| Section padding | 100 px top/bottom | 80 px | 60 px |
| Background | `#090e21` + hero image, `background-size:cover` | — | `#16243e`, no image |
| H1 | 50 px | 40 px | 28 px |
| Sub copy | 25 px, `#d1d5db`, line-height 48 px, margin-bottom 35 px | — | 16 px, line-height 29 px, margin-bottom 28 px |
| Primary button | 18 px, `#00a3ff`, radius 5 px, margin-top 50 px | — | 17 px |

### 3.2 Home sections (desktop backgrounds)

| Section | Desktop | Tablet | Mobile |
|---|---|---|---|
| Hero | `#090e21` + image, 100 px | 80 px | `#16243e`, 60 px |
| Path picker | `#d9d9d9` | — | — |
| Cards band | `#d9d9d9`, padding-bottom 50 px | — | — |
| Strip | `#d9d9d9`, 20 px | — | — |
| White cards | `#ffffff`, 20 px / 30 px | — | — |
| Dark band | `#101b2f`, 30 px | — | — |
| Testimonials | `#d9d9d9`, 100 px | — | — |
| Closing dark | `#101b2f` | — | — |

### 3.3 Other templates

| Template | Desktop hero | Closing band |
|---|---|---|
| books | 80 px | `#355aa5` CTA band 10 px |
| courses | transparent | `#122637` 40 px |
| login | `#fff`, `height:calc(100vh - 75px)`, centered | — |
| signup | `#ffffff`, `height:100vh`, centered | — |
| blog | `#fafafa` 100 px; list `#f4f4f4` 30/50 px | — |
| about-us | transparent | `#122637` 40 px |
| contact-us | `#ededed` 50 px (×2) | `#122637` 40 px |
| testimonials | `#f8f8f8` 100 px | `#122637` 40 px |
| inner-circle | transparent | `#122637` 40 px |
| for-businesses | `#f5f7fa` 100 px; `#4343e0` 50 px; `#f5f7fa` 100 px; `#16a7fa` 100 px | `#122637` 40 px |

## 4. Header / navigation

- Header height 75 px (`_stMenu_inr h-[75px]`), sticky, `z-[1000]`, backdrop blur.
- `--ezy-header-height: 0px` inline (login section uses `calc(100vh - 75px)`).
- Container padding `px-2.5 sm:px-5`; logo `max-w-24 … sm:max-w-40`.
- Mobile: nav collapses to a menu (`siteMenu` store); no dedicated mobile header
  template captured.

## 5. Reader / watch

- Default: fixed sidebar (`top:56px`, `height:calc(100vh - 56px)`) + content
  `margin-left:400px`.
- Collapse: `_criClmSdbr_close` is `display:none` until `_crtCrse_sidebr_open` /
  `_stdntPrfl_lft_show` → off-canvas drawer.
- Content padding/margins collapse at the responsive breakpoints.
- Video poster `_criClm_box1_vdo` fixed 380 px height (scales with width).

## 6. Cards / grids

- Testimonial cards: white card (radius 10 px) + nested dark card `#16243e`
  (radius 5 px, margin-top 20 px), padding 20 px.
- Builder rows use `.col-sm-6.col-6.col-md-6.col-lg-6` → 2 columns ≥576, 1 column below.
- Product cards: white, radius 10 px, margin-top 10 px, min-height 430 px.

## 7. Responsive gaps in lena

| Item | Reference | lena | Severity |
|---|---|---|---|
| Hero mobile | bg `#16243e`, 60 px padding, H1 28 px | Tailwind template | high |
| Section backgrounds | `#d9d9d9` / `#101b2f` bands | Tailwind palette | high |
| Container | 576/768/992/1200/1400 | Tailwind `max-w-*` | medium |
| Watch sidebar | fixed 400 px + drawer | none | **critical** |
| Header | 75 px sticky blur | `Header.tsx` | medium |
| Cards | 10 px radius, 430 px min-height | Tailwind cards | medium |

## 8. Verification method (Phase 9)

1. Render each reconstructed page at 375 / 768 / 1024 / 1280 / 1536 px.
2. Compare section geometry against the values in §3 (padding, background, font-size).
3. Confirm container max-widths at each breakpoint (§2).
4. Confirm the watch sidebar collapses to a drawer below 992 px.
5. Record deltas in `VISUAL_REGRESSION_REPORT.md`.