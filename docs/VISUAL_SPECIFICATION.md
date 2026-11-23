# VISUAL_SPECIFICATION.md — SavvyPro reference (Phase 2)

Method: **no screenshots exist** (per the brief, CSS is the source of truth). Values
below are extracted from:
1. the compiled stylesheet `_reference/site/www.savvypro.org/_next/static/css/bba21c04c9008d1b.css`;
2. the per-page block tree in each capture's `__NEXT_DATA__.props.pageProps.initialState.builder.present.currentPage.page_blocks`
   (each block carries `settings.style.{desktop,tablet,mobile}` literal CSS);
3. the captured DOM (class names, structure, `data-label`s).

Extraction scripts: `scratch/extract-css.mjs`, `scratch/extract-blocks.mjs`,
`scratch/extract-sections.mjs`; raw output `scratch/sections.md`, `scratch/blocks-*.md`.

---

## 1. Design tokens

### 1.1 CSS custom properties (`:root`)

Bootstrap 5 defaults plus the EzyCourse theme:

```
--bs-blue:#0d6efd  --bs-indigo:#6610f2  --bs-purple:#6f42c1  --bs-pink:#d63384
--bs-red:#dc3545   --bs-orange:#fd7e14  --bs-yellow:#ffc107  --bs-green:#198754
--bs-teal:#20c997  --bs-cyan:#0dcaf0    --bs-white:#fff       --bs-dark:#212529
--bs-font-sans-serif: system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,...
--bs-font-monospace: SFMono-Regular,Menlo,Monaco,Consolas,...
--bs-gradient: linear-gradient(180deg,hsla(0,0%,100%,.15),hsla(0,0%,100%,0))

/* EzyCourse app tokens */
--primary: var(--ezyPrimary, #6662ff)
--primary-hover: var(--ezyPrimaryHover, #3a34df)
--black: var(--gray-900)
--gray-100:#f8f9fa --gray-200:#f1f1f1 --gray-300:#dee2e6 --gray-400:#ced4da
--gray-500:#adb5bd --gray-600:#6c757d --gray-700:#495057 --gray-800:#343a40 --gray-900:#212529
--green:#3cb733  --light-green:#e5f8ed  --red:#e93136  --yellow:#ffc107  --dark-blue:#036
--boxShadow1: 0px 10px 60px rgba(0,0,0,.16)
--boxShadow2: 0px 10px 30px rgba(0,0,0,.16)
--bcolor1:#e5e5e5
--video-gall-sidebar-width:260px
--video-gall-topbar-height:96px
--ezy-header-height:0px
```

The `siteVariables` runtime theme (from `settingsData`/`siteData`) supplies
`--ezyPrimary` and the `--ezy_variable_*` names. `siteGlobalCss.color_schema` carries the
per-device colour tokens.

### 1.2 Colours observed in block styles (actual rendered palette)

| Token | Hex | Use |
|---|---|---|
| Brand primary | `#6662ff` | primary buttons/links, active nav, progress |
| Primary hover | `#3a34df` | hover |
| Action blue | `#00a3ff` | primary CTA buttons (homepage) |
| Indigo | `#4343e0` | for-businesses band |
| Sky | `#16a7fa` | for-businesses band |
| Navy | `#101b2f` | dark sections/cards |
| Hero bg | `#090e21` | hero background (with image) |
| Hero mobile bg | `#16243e` | hero background on mobile |
| Dark slate | `#122637` | footer band / CTA band |
| Light gray | `#d9d9d9` | placeholder/section backgrounds |
| Off-white text | `#f8f7f7` / `#f7f3f3` | body on dark |
| Gray text | `#94a3b8` / `#5b6475` / `#d1d5db` | secondary text |
| Border | `#64748b` / `#d1d7dc` / `#e5e5e5` | card/list borders |
| Green (success) | `#3cb733` / `#7ed321` | completion ring/check |
| Red (danger) | `#e93136` | errors |
| Badge | `#e6f1fb` | small labels |
| Books CTA | `#355aa5` | books page button |
| Blog bg | `#fafafa` / `#f4f4f4` | blog hero/list |
| Testimonials bg | `#f8f8f8` | testimonials |
| Contact bg | `#ededed` | contact band |
| for-businesses bg | `#f5f7fa` | light band |
| Countdown box | `#f4f3f3` | download box |
| Sidebar top menu | `#00192a` | watch top bar |
| Sidebar chapter head | `#f7f9fa` | chapter header |
| Sidebar divider | `#d1d7dc` | list borders |

---

## 2. Typography

| Property | Value | Evidence |
|---|---|---|
| Body font | Figtree (Google Fonts, 300–900) | `fonts.googleapis.com` CSS; `font-family:Figtree` in app CSS |
| Heading font | Poppins (35 rules) / Verdana on hero | `font-family:Poppins,sans-serif` |
| Fallbacks | Lucida Sans Unicode, Arial, `anthropic-sans`, `Twemoji Country Flags` | SPECIFICATION §4 |
| Base size | 14 px (body), 14–19 px copy | `body { font-size:14px }` (lena); reference uses 14–16 px |
| Hero H1 | 50 px desktop / 40 px tablet / 28 px mobile | homepage H1 block |
| Section H1 | 53 px desktop / 40 px mobile | homepage path-picker H1 |
| Hero sub | 25 px, `#d1d5db`, line-height 48 px, margin-bottom 35 px (desktop); 16 px / 29 px / 28 px mobile | homepage P block |
| Countdown digit | 50 px; label 16 px | `--fcc-*` |
| Sidebar lesson meta | 12 px, weight 600 | `_criClmSdbr_lsn_btm_li` |
| Nav link | `text-base` (16 px), weight 500/600 | `_stMenu_mdl_txt` |

---

## 3. Breakpoints

Compiled CSS declares media queries at (px): **360, 420, 480, 575, 576, 600, 757, 758,
767, 768, 980, 991, 992, 1024, 1025, 1199, 1200, 1201, 1280, 1299, 1399, 1400, 1440,
1499, 1500, 1505, 1520, 1536, 1550, 1560, 1599, 1600, 1660, 1699, 1700, 1730.**

Primary (Bootstrap 5): `576 / 768 / 992 / 1200 / 1400`.
Audit viewports and their mapping:

| Viewport | Layout |
|---|---|
| 375 px | mobile (single column, hero bg `#16243e`, H1 28 px) |
| 768 px | tablet boundary (Bootstrap `min-width:768px`) |
| 1024 px | desktop (`≥992`, container 960/992) |
| 1280 px | desktop (container 1200) |
| 1536 px | desktop (container 1400 / xxl 1320) |

Per-device overrides are first-class in the block tree: every Section/Container/Div
carries independent `desktop`, `tablet`, `mobile` style objects.

---

## 4. Grid and containers

```
.container         width:100%; auto margins; padding .75rem; max-width 576/768/992/1200/1400 at 576/768/992/1200/1400
.container-sm      max-width 540 / 720 / 960 at 576/768/992
.container-xl      max-width 1140
.container-xxl     max-width 1320
.container-fluid   width 90% → 100%
.row / .col-*      Bootstrap 12-column, gutter 1.5rem (24 px)
```

Builder blocks use `.container`, `.row`, `.col-sm-6.col-6.col-md-6.col-lg-6`
(half-width columns), `.col-sm-4`, etc.

---

## 5. Header

| Property | Value |
|---|---|
| Wrapper | `<header data-label="main-header" class="sticky left-0 top-0 z-20 w-full">` |
| Nav bar | `<div data-label="student-menu" class="_stMenu … sticky left-0 top-0 z-[1000] w-full border-b border-gray-100 shadow-sm shadow-gray-50 backdrop-blur-sm backdrop-saturate-150">` |
| Inner | `_stMenu_inr d-flex h-[75px] w-full items-center justify-between gap-x-4 py-2` |
| Container | `.container mx-auto px-2.5 sm:px-5` |
| Logo | `_stMenu_logo` → `_stMenu_logo_lnk flex h-full max-w-24 … sm:max-w-40` → `_stMenu_logo_img img-fluid`; image `https://letcheck.b-cdn.net/1887/clnizq4lo015wgq9nh2425qsy.jpg`, `alt="Logo"` |
| Nav list | `_stMenu_mdl_ul d-flex mx-auto`, items `_stMenu_mdl_li1`, links `_stMenu_mdl_txt text-base font-medium text-ezy-gray-400` |
| Active link | `sys-navbar-text-active font-semibold` |
| Height var | `--ezy-header-height:0px` (inline) |

Nav items observed: Home, Courses, Learn Digital Skills, Private Lessons, Books,
CMO Services, Contact Us, STUDENT LOGIN, Sign up, Login.

---

## 6. Footer

No `<footer>` element. The footer is a builder `<section
class="sc-a0aea947-0 cPSjgn section-class">` with `.container > .row >
.col-sm-6.col-6.col-md-6.col-lg-6`. Copy observed: "Learn. Get Guidance. Get Hands-On
Help. Courses, coaching and expert support for people building what's next." and
"Learn · Get Guidance · Get Hands-On Help". A companion section carries "Already have an
account? … Login Here" (`/signin/`) and "Something else … Chat with us"
(`/contact-us/`). The dark band `#122637` (40 px padding) closes most builder pages.

---

## 7. Components

### 7.1 Buttons

| Variant | Style |
|---|---|
| Primary (homepage) | `display:inline-flex; background:#00a3ff; font-size:18px; font-weight:500; color:#151515; border-radius:5px; margin-top:50px; align-items:center; justify-content:center` (mobile 17 px) |
| Icon button | `display:flex; padding:10px; background:#16243e; font-size:18px; color:#fff; gap:5px; border-radius:5px; margin-top:50px; margin-bottom:5px; flex-direction:row-reverse` |
| Big CTA | `#ff007a`, `border-radius:50px`, `42px` (SPECIFICATION §4) |
| Books CTA | `background:#355aa5; padding:10px; margin:10px` |
| Card CTA | `background:#00a3ff; color:#000; margin-bottom:20px` |

### 7.2 Cards

| Variant | Style |
|---|---|
| White card | `background:#ffffff; border-radius:10px; margin-top:10px` (min-height 430 px per SPECIFICATION) |
| Testimonial card | `padding:20px; background:#ffffff; border-radius:5px` + nested `background:#16243e; border-radius:5px; margin-top:20px` |
| Dark card | `background:#101b2f` / `#16243e` |
| Near-black card | `#11001d` |
| Assignment card | `padding:20px; background:#f2f3f5` |

### 7.3 Forms / inputs

- Login/signup use **antd** `ant-form ant-form-horizontal _login_page_form`.
- antd defaults dominate: `ant-input`, `ant-select`, `ant-tabs`, `ant-progress`,
  `ant-menu`, `ant-dropdown`, `ant-empty`.
- Watch sidebar select: `border:1px solid #caccd6`, `font-size:16px`, selection item
  `color:rgba(0,0,0,.85); font-weight:500`.

### 7.4 Modals / dropdowns / tabs

- antd `ant-modal`, `ant-dropdown-menu` (radius 2 px, shadow
  `0 3px 6px -4px rgba(0,0,0,.12), 0 6px 16px 0 rgba(0,0,0,.08)`), `ant-tabs` (ink bar
  `--ezyPrimary`).
- Motivation popup (`motivationPopup`) and popup (`popup.visible/status/message`) in the
  `courseWatch` store.

---

## 8. Per-template section geometry (desktop / tablet / mobile)

From the block tree (Section-level, desktop values; `t`/`m` where present):

### 8.1 Home (`index.html`, 10 sections, 207 nodes)

| # | Section | Desktop | Tablet | Mobile |
|---|---|---|---|---|
| 1 | Hero | `padding:100px 0; background:#090e21; background-image:url(hero.png); background-size:cover` | `padding:80px 0` | `padding:60px 0; background:#16243e` |
| 2 | (path picker) | `background:#d9d9d9` | — | — |
| 3 | (cards) | `padding-bottom:50px; background:#d9d9d9` | — | — |
| 4 | (strip) | `padding:20px 0; background:#d9d9d9` | — | — |
| 5 | (white cards) | `padding:20px 0 30px; background:#ffffff` | — | — |
| 6 | (dark) | `padding:30px 0; background:#101b2f` | — | — |
| 7 | (testimonials) | `padding:100px 0; background:#d9d9d9` | — | — |
| 8–10 | (dark) | `background:#101b2f` | — | — |

Hero internals: H1 50/40/28 px; sub 25 px `#d1d5db` lh 48 px mb 35 px (mobile 16/29/28);
primary button `#00a3ff` 18 px radius 5 px mt 50 px; icon button `#16243e`.

### 8.2 Books (`books.html`, 14 sections, 148 nodes)

`80px 0` hero; three `#d9d9d9` bands `padding-bottom:50px`; product cards; CTA band
`padding:10px; background:#355aa5; margin:10px`.

### 8.3 Courses (`courses.html`, 6 sections, 58 nodes)

Mostly transparent; closing band `padding:40px 0; background:#122637`.

### 8.4 Login (`login.html`, 1 section, 7 nodes)

`padding:100px 0; background:#fff; height:calc(100vh - 75px); display:flex; flex-direction:column; align-items:center; justify-content:center`.

### 8.5 Signup (`signup.html`, 1 section, 9 nodes)

`padding:100px 0 0; background:#ffffff; height:100vh; flex column centered`.

### 8.6 Blog (`blog.html`, 2 sections, 15 nodes)

Hero `padding:100px 0; background:#fafafa`; list `padding:30px 0 50px; background:#f4f4f4`.
`seo_meta_data` present (title/description/og:title/og:description/og:image).

### 8.7 Other templates (closing band pattern)

| Template | Hero | Closing band |
|---|---|---|
| about-us | transparent | `40px 0; #122637` |
| contact-us | `50px 0; #ededed` (×2) | `40px 0; #122637` |
| testimonials | `100px 0; #f8f8f8` | `40px 0; #122637` |
| inner-circle | transparent | `40px 0; #122637` |
| for-businesses | `100px 0; #f5f7fa`; `50px 0; #4343e0`; `100px 0; #f5f7fa`; `100px 0; #16a7fa` | `40px 0; #122637` |

---

## 9. Reader / watch geometry (course watch page)

| Element | Rule |
|---|---|
| Top menu `_criClmMnu` | `position:fixed; left:0; top:0; z-index:5; width:100%; height:56px; background:#00192a; padding:12px 25px; justify-content:space-between; align-items:center` |
| Top logo `_criClmMnu_inr_logo_img` | `width:170px; height:33px; object-fit:contain` |
| Top progress `_criClmMnu_progress .ant-progress` | `35px × 35px`; text 10 px white |
| Top close `_criClmMnu_watch_close_span svg` | 30×30, fill white, hover `#c7c7c7` |
| Sidebar `_criClmSdbr` | `top:56px; height:calc(100vh - 56px); overflow:auto; padding-bottom:0` |
| Content `_criClm_content` | `margin-left:400px; background:#fff; height:100%; overflow:auto; padding-bottom:74px; margin-top:72px` |
| Student content `_criClm_content_stdnt` | `margin-top:110px; height:calc(100vh - 130px)` |
| Legacy content `_course_watch_content` | `margin-left:23.75rem (380px); background:#fff; padding:56px 0 94px` (also `90px/94px` variant) |
| Chapter head `_criClmSdbr_itm_top` | `justify-content:space-between; cursor:pointer; background:#f7f9fa; padding:16px` |
| Chapter item `_criClmSdbr_itm` | `border-bottom:1px solid #d1d7dc` |
| Lesson item `_criClmSdbr_lsn_lst` | `position:relative; border-radius:6px; padding:12px 7px 12px 53px; margin-bottom:3px; transition:all .3s` |
| Lesson connector | `before: width:2px; height:72%; background:#94959b; left:29px; top:30px` |
| Active lesson | `after: background:#d1d7dc; left:0; top:7px; width:100%; height:100%` |
| Hover lesson | `after: background:hsla(0,3%,70%,.15)` |
| Progress ring `_criClmSdbr_prcntgCrcl` | `1.5rem × 1.5rem; border-radius:50%; position:absolute; left:0`; `_one` `#7ed321` rotate 23.4°; `_two` 1.25rem |
| Check `_chemark_done` | `20×20; border-radius:50%; background:green; position:absolute; left:0; top:0`; svg 13×13 fill white |
| Sidebar search `.ant-select` | `border:1px solid #caccd6; font-size:16px` |
| Sidebar tabs `.course_watch_sidebar_tabs` | antd tabs; ink bar `--ezyPrimary`; tab `font-size:1rem; line-height:1.5rem` |
| Video `_criClm_vdo` | `width:100%; height:100%; display:flex; flex-direction:column` |
| Video poster `_criClm_box1_vdo` | `height:380px; border-radius:6px; background:url(...); after overlay #21111d opacity .8` |
| Play button `_criClm_box1_vdo_icon` | `48×48; border-radius:50%; background:var(--primary); centered` |
| Lesson title `_lesson_title` | `margin:0 0 10px; border-bottom:1px solid #d4d4d4` |
| Assignment `_criClm_box1_asgmnt_titl_crd` | `padding:20px; background:#f2f3f5`; text 15 px |
| Download box `_criClm_box1_asgmnt_dwlndBox` | `border:1px solid #e5e5e5; padding:15px` |
| PDF `_course_watch_pdf` | `padding:16px; margin:0 auto` |
| Countdown `_couse_watch_countdown_inner` | `background:#fff; box-shadow:0 1px 4px rgba(0,0,0,.16); padding:20px; max-width:60%; border-radius:8px` |
| Countdown item | `70×70; background:var(--primary); border-radius:8px`; title 20 px/600 white; para 14 px `#efefef` |
| Download area box | `190×70; background:#f4f3f3; box-shadow:0 1px 3px 0 rgb(0 0 0/2%),0 0 0 1px rgba(27,31,35,.15)` |
| Lock `_course_watch_lock` | `opacity:.5` |
| Sidebar close `_criClmSdbr_close` | `display:none`; shown when `_crtCrse_sidebr_open` / `_stdntPrfl_lft_show` |

---

## 10. Imagery

| Asset | Size | Use |
|---|---|
| `cmudt09dn0z9001z70criap71.png` | 1600×640 | hero background |
| `cmln6uavtvz63jd8z9s629hyl.jpeg` | 703×703 | testimonial |
| `cmln98pv7yfq6l58z5yvd9hqu.jpeg` | 600×600 | testimonial |
| `cmln8azh3wjukjd8z63eja0ks.jpg` | 1536×1541 | testimonial |
| `cmln8uhglwreqjd8zfpy529ai.jpg` | 1600×1066 | testimonial |
| `cmln8kdwc0ixk4b9n8tvcd2e4.png` | 800×800 | testimonial |
| `cm3qshamt05lluk8z4ls51ebt.png` | 1080×1080 | logo |
| `_criClm_box1_vdo` poster | — | `https://letcheck.b-cdn.net/1/cln5pachz04ulsm8z9jz19tnd.png` |

---

## 11. Deviations in the lena build — status

Phase-2 snapshot of the gaps, with the session-12 disposition:

| Area | Reference | lena now | Status |
|---|---|---|---|
| Palette | `#6662ff` / `#00a3ff` / `#ff007a` / `#101b2f` / `#d9d9d9` | `tokens.css` reference values | **corrected** |
| Hero | 100 px padding, bg image `#090e21`, H1 50 px | captured block tree (HomeTemplate fallback 100 px) | **corrected** |
| Cards | 10 px radius, white, `#16243e` panels | captured style literals | **corrected** |
| Header | 75 px sticky `_stMenu`, backdrop blur | `Header.tsx` (captured menu + geometry) | **corrected** |
| Footer | builder section `#122637`, 40 px | `Footer.tsx` + captured footer blocks; duplicate removed | **corrected** |
| Reader | watch layout (above) | `WatchSidebar.tsx` + watch route + book engine | **implemented** (not pixel-diffed) |
| Typography | Figtree/Poppins, hero 50 px | tokens + captured literals | **implemented** |
| Grid | `.container` / `.row` / `.col-*` | copied from `bba21c04c9008d1b.css` | **corrected** |
| Pixel diff | — | no reference screenshots exist in the archive | **blocked** |
