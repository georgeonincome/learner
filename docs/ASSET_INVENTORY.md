# ASSET_INVENTORY.md — SavvyPro reference assets (Phase 1)

Source: `_reference/site/` (66 MB, read-only). Every file enumerated below is present
on disk; the earlier `CAPTURE-NOTES.md` claim that binaries were not retrievable is
**superseded** — the archive now contains the CSS, JS and image binaries.

## 1. Summary

| Type | Count | Total size |
|---|---:|---:|
| HTML pages | 193 | ~48 MB |
| JS chunks | 322 | ~19 MB |
| CSS files | 10 | ~2.0 MB |
| Images | 8 unique (9 files) | ~2.6 MB |
| Font files | 3 | 60 KB |
| Manifests | 2 `_ssgManifest.js` + 2 `_buildManifest.js` | ~250 KB |

## 2. CSS

| File | Host path | Size | Role | Referenced by |
|---|---|---:|---|---|
| `bba21c04c9008d1b.css` | `www.savvypro.org/_next/static/css/` + `cdn.ezycourse.net/_next/static/css/` | 1,891,499 | **main compiled stylesheet** — Bootstrap 5 + antd + styled-components union + app CSS | 370 references across captured HTML |
| `main.css` | `www.savvypro.org/_next/_static/css/` | 1,891,499 | duplicate of the above (legacy path) | — |
| `41df32c45bee00a1.css` | `cdn.ezycourse.net/_next/static/css/` | 48,469 | secondary app stylesheet | 100 |
| `cd84a991e9b07933.css` | `cdn.ezycourse.net/_next/static/css/` | 36,036 | secondary app stylesheet | 100 |
| `0bdabd3130c875b3.css` | `cdn.ezycourse.net/_next/static/css/` | 16,145 | component stylesheet | — |
| `a5132e95ad64a553.css` | `cdn.ezycourse.net/_next/static/css/` | 8,926 | component stylesheet | — |
| `94ac7b7170505e11.css` | `cdn.ezycourse.net/_next/static/css/` | 8,816 | component stylesheet | — |
| `8d52313b157dcc1a.css` | `cdn.ezycourse.net/_next/static/css/` | 8,490 | component stylesheet | — |
| `964318757174dab6.css` | `cdn.ezycourse.net/_next/static/css/` | 326 | tiny override stylesheet | 44 |

## 3. JavaScript chunks

Host split: `cdn.ezycourse.net` 292 files, `www.savvypro.org` 30 files (142 of the CDN
files are `pages/*` route chunks; the rest are shared/vendor chunks).

### 3.1 Shared / vendor chunks (largest)

| Chunk | Size | Role |
|---|---:|---|
| `pages/_app-9827b16a263d916d.js` | 3,246,971 | **App shell** — all shared app logic (Redux stores, providers, API client) |
| `6b72f694-a75de37583f92b9d.js` | 1,513,055 | vendor (React/Redux/antd) |
| `71501-ed335784ecf891e2.js` | 1,418,846 | vendor |
| `34164-0fc2641fd841e9a2.js` | 407,918 | vendor (video player / media) |
| `84968-13eba36eab303905.js` | 345,231 | vendor |
| `8115-f6e9ca47d574f54b.js` | 311,097 | vendor |
| `6c72ee96-c0b73a310b9bcc16.js` | 308,233 | vendor |
| `543e17d9-0b4369856d8b5532.js` | 273,951 | vendor |
| `framework-aec8014e28437710.js` | 140,952 | Next.js framework |
| `main-c12ada624dc58e51.js` | 113,206 | Next.js main |
| `polyfills-c67a75d1b6f99dc8.js` | 91,460 | polyfills |

### 3.2 Route chunks relevant to the reconstruction

| Route chunk | Size | Relevance |
|---|---:|---|
| `pages/student/courses/[course_id]/watch/[lesson_id]-b1d9c899689dbcfc.js` | 3,962 | **reader / lesson player** |
| `pages/student/courses/[course_id]/watch-7119aadcfa45a9fb.js` | 6,412 | **reader shell / sidebar** |
| `pages/course-detail/[page_slug]/[id]-7a81cf073302ca97.js` | 5,045 | course detail |
| `pages/student/dashboard-f8a0e143342983b0.js` | 22,073 | student dashboard |
| `pages/dashboard-f2403bac09e5f248.js` | 43,619 | admin dashboard |
| `pages/blog/[slug]-50a4756d2ee15f00.js` | 26,950 | blog post |
| `pages/blog/category/[category_slug]/[category_id]-d1b33f1a89814f45.js` | 14,584 | blog category |
| `pages/checkout-69ed1df388129112.js` | 3,286 | checkout |
| `pages/commoncheckout-69df47c6af73a7c8.js` | 8,838 | common checkout |
| `pages/community/[community_id]-02c07603a3a85962.js` | 7,586 | community feed |
| `pages/community-detail/[slug]/[id]-ad283bf28eb5d23e.js` | 22,082 | community detail |
| `pages/certificate/[slug]-563c29df30025bc5.js` | 9,010 | certificate |
| `pages/product-detail/[product_slug]/[id]-8bb18731a768c76e.js` | 21,617 | product detail |
| `pages/audio-details/[slug]/[id]-23b45a68692225bc.js` | 5,891 | audio detail |
| `pages/video-details/[slug]/[id]-59291ab54de3f697.js` | 5,752 | video detail |
| `pages/user/[student_id]-16b79844468550b9.js` | 26,115 | user profile |
| `pages/creator/[creator_slug]-aea1bd03aac14962.js` | 27,369 | creator page |
| `pages/coaching/[program_slug]-f9ec393d14072c57.js` | 296,239 | coaching program |
| `pages/live-details/[page_slug]/[live_id]-df984afeee22c551.js` | 25,423 | live event |
| `pages/event/[slug]/[id]-37f5a16a2c87b3c5.js` | 5,177 | event |
| `pages/messenger/chat-aaf6892c5bfdef6f.js` | 4,479 | private chat |
| `pages/playlist/[id]-46b6e3534162aa77.js` | 4,519 | playlist |
| `pages/invoice-e82d222d3109176d.js` | 7,459 | invoice |
| `pages/notifications-612aa5715ec52928.js` | 12,899 | notifications |
| `pages/gift/[token]-6a885a35505d8b1a.js` | 16,314 | gift |
| `pages/test-matching/exam-00c2e696707cd7af.js` | 3,282 | exam |

The full 322-file list is on disk under `_reference/site/**/_next/static/chunks/`.

## 4. Images

| URL / path | Local file | Dimensions | Purpose | Used in |
|---|---|---:|---|---|
| `ezycourse.b-cdn.net/1887/cmudt09dn0z9001z70criap71.png` | present | 1600×640 | **hero background** (with `#090e21`) | `index.html`, `home.html` |
| `ezycourse.b-cdn.net/1887/cmln6uavtvz63jd8z9s629hyl.jpeg` | present (also `www.savvypro.org/images/`) | 703×703 | testimonial — Ken Gunsalu | homepage testimonial card |
| `ezycourse.b-cdn.net/1887/cmln98pv7yfq6l58z5yvd9hqu.jpeg` | present | 600×600 | testimonial — Wyonna Jean Britten | homepage testimonial card |
| `ezycourse.b-cdn.net/1887/cmln8azh3wjukjd8z63eja0ks.jpg` | present | 1536×1541 | testimonial — Timothy Choongo | homepage testimonial card |
| `ezycourse.b-cdn.net/1887/cmln8uhglwreqjd8zfpy529ai.jpg` | present | 1600×1066 | testimonial — Marian K. Shevtsov | homepage testimonial card |
| `ezycourse.b-cdn.net/1887/cmln8kdwc0ixk4b9n8tvcd2e4.png` | present | 800×800 | testimonial — Chisanga Simwenwa | homepage testimonial card |
| `f.ezycourse.net/1886/cm3qshamt05lluk8z4ls51ebt.png` | present | 1080×1080 | site/logo image | header/logo |
| `letcheck.b-cdn.net/1887/clnizq4lo015wgq9nh2425qsy.jpg` | **NOT present** | — | favicon + logo (`favico_icon`, `logo`, `dark_logo`) | every page |
| `ezycourse.b-cdn.net/1887/cmuqqmeoej8tr01xs8rwu1dp4.png` | **NOT present** | — | testimonial — Suwilanji Phiri | homepage testimonial card |

## 5. Fonts

| Family | Files | Notes |
|---|---|---|
| Figtree | 3 `.woff` in `fonts.gstatic.com/s/figtree/v9/` | Google Fonts, weights 300–900 (primary body font) |
| Poppins | (CSS `font-family:Poppins,sans-serif` ×35) | declared in compiled CSS; binaries not in archive |
| Verdana | system | headings on hero |
| Font Awesome 6 | CSS + icon classes (`fa-book-open-reader`, `fa-stopwatch`, …) | icon font binaries not in archive |
| KaTeX | CSS families | math rendering |

## 6. Manifests

| File | Build ID | Content |
|---|---|---|
| `www.savvypro.org/_next/static/6d3b62336dc78e146fa209e0bc87305a3d24e1da/_buildManifest.js` | `6d3b6233…` | 668 route patterns → chunk mappings |
| `cdn.ezycourse.net/_next/static/fb86cadcd0f7c0d9f113a46c4e063c128f49de49/_buildManifest.js` | `fb86cadc…` | identical 668-route manifest |
| both `_ssgManifest.js` | — | 77 B |

## 7. Assets the rebuild must reproduce

| Asset class | Rebuild requirement |
|---|---|
| Main stylesheet behaviour | reproduce layout/typography/component rules in Tailwind (Phase 2/4) |
| Figtree font | self-host or Google Fonts (lena uses Figtree) |
| Hero background | use captured PNG or an original equivalent |
| Testimonial photos | use captured JPEG/PNG (6 of 7 present) |
| Logo / favicon | captured logo PNG present; favicon JPEG missing |
| Icon set | replace Font Awesome 6 with Lucide (already used) |
| Reader/watch chunks | behaviour source for `READER_ENGINE_SPECIFICATION.md` |
| Course/product covers | not in archive (referenced only as BunnyCDN URLs) — use original placeholders |

## 8. Missing / unretrievable

| Item | Status |
|---|---|
| `_reference/capture/` | absent |
| `_reference/pages/*.md` | absent (HTML captures used instead) |
| Favicon `clnizq4lo015wgq9nh2425qsy.jpg` | not downloaded |
| Testimonial `cmuqqmeoej8tr01xs8rwu1dp4.png` | not downloaded |
| Course/product cover images | not downloaded (URLs only) |
| Font Awesome 6 binary | not downloaded |
| Poppins binary | not downloaded |
| Backend server source / DB schema | not capturable (EzyCourse SaaS) |
