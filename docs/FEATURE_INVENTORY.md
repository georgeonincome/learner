# FEATURE_INVENTORY.md — SavvyPro reference features (Phase 1)

Every feature below is tied to reference evidence (capture file, CSS/JS artifact, route
pattern, or `__NEXT_DATA__` shape). "lena status" is re-verified against the current
tree. Evidence roots: `_reference/site/**`, `_reference/sitemap.xml`,
`_reference/SPECIFICATION.md`, `docs/REFERENCE-MODEL.md`.

Status key: `VERIFIED` (observed + implemented + tested) · `IMPLEMENTED` (built, not
end-to-end verified) · `PARTIAL` · `MISSING` · `INTENTIONAL-DIFF`.

## 1. Feature table

| ID | Feature | Reference evidence | Expected behaviour | lena status |
|---|---|---|---|---|
| F-01 | CMS site builder pages | `__NEXT_DATA__.currentPage.page_blocks`, block types Section/Container/Row/Column/Box/Heading/Text/RichText/Button/Img/List/AllBlogs | drag-and-drop blocks, per-device styles, revisions, scheduled publish | PARTIAL — pages render from JSON; no builder UI |
| F-02 | Global header/nav | `index.html` `data-label="main-header"`/`student-menu`, `_stMenu` 75 px sticky | logo, 8 nav links, auth buttons, mobile menu | IMPLEMENTED (structure) |
| F-03 | Global footer | builder `section.cPSjgn` footer copy | 2-column footer + login/contact strip | IMPLEMENTED |
| F-04 | Home + path picker | `index.html`, `homepage_copy.txt` | hero, 5 audience paths, 6 testimonials, service pillars | IMPLEMENTED |
| F-05 | Home/LP variants | `/home`, `/savvypro-home`, `/savvypro-main`, `/savvypro`, `/savvypro-lp1` | 6 home surfaces | IMPLEMENTED |
| F-06 | Path landings | 5 captured landing pages + `/choose-your-path` | audience self-segmentation pages | IMPLEMENTED |
| F-07 | Login | `login.html`, `signin.html` `_login_page_form` | email/password, "Welcome Back", callbackUrl | IMPLEMENTED |
| F-08 | Signup | `signup.html` | first/last/email/password, "Signup to Get Started !" | IMPLEMENTED (names discarded) |
| F-09 | Email verification | `is_auth_require_verified_email=1`, `/verify*` routes | verification required before access | PARTIAL — sent, not enforced |
| F-10 | Password recovery | `/forgot-password`, `/password-reset-link`, `/set-new-password` | request link → set new password | IMPLEMENTED |
| F-11 | Logout | `/api/auth/logout` shape | clear session cookie | IMPLEMENTED |
| F-12 | User profile/account | `/user/[student_id]`, `/student/profile` | profile, change email/password | PARTIAL — `/user` is a landing |
| F-13 | Roles | role-manager, `site_admins`, custom claims | student/teacher/admin | PARTIAL — read-only claim, no assignment UI |
| F-14 | Course catalog | `/courses`, `/all-products` captures; reference search input | list, search, filter, sort, paginate | IMPLEMENTED (data-driven) |
| F-15 | Course detail | 32 captured pages; `all-courses.json` (32 courses) | hero, price box, curriculum accordion, includes/learning, FAQ, reviews, instructor, sticky CTA | IMPLEMENTED |
| F-16 | Curriculum data | 305 chapters / 1106 lessons; 7 lesson types | real chapter/lesson records | IMPLEMENTED (seeded) |
| F-17 | Pricing | `prices[]` USD+ZMW, ONE_TIME/FREE, VOLUME tiers, strike_through, enrollment_days | multi-currency, tiers, access duration | PARTIAL — single price/currency |
| F-18 | Enrollment | `isEnrolmentClosed`, `max_enrollments`, `bundle_courses[]` | enroll/gate/closed/bundle logic | PARTIAL |
| F-19 | **Course watch / lesson player** | `--course-watch-*`, `_course_watch_content`, `_chapter-item*`, `course_watch_sidebar_tabs`; route `/student/courses/[course_id]/watch/[lesson_id]` | 380 px sidebar, chapter accordion, progress ring, video/text/audio/pdf/download/asgmt/quiz players, countdown/download box | **IMPLEMENTED** — reference geometry (56 px top bar, 400 px sidebar) + R-30…R-37 chrome |
| F-20 | Progress / resume | watch progress, `last_position_sec` | per-lesson progress, resume, percent | IMPLEMENTED |
| F-21 | Sequential unlock | `progressive_mode` (CCS=1) | chapter/lesson gating | MISSING |
| F-22 | Certificates | `/certificate/[slug]`, `certificateCard`, `courseCard` | issue on completion, public verify, download | IMPLEMENTED |
| F-23 | Books catalog | `/books` capture; 6 product cards | hero, category tabs, product cards | IMPLEMENTED — 6 reference books |
| F-24 | Book detail | course-detail template for ebooks/audiobooks | cover, description, formats, CTA | IMPLEMENTED |
| F-25 | **Book reader** | watch page renders text/pdf/audio lessons; no epub reader evidenced | read chapters, preview gating, resume | **IMPLEMENTED** — `/student/books/:slug/read` uses the watch layout (sidebar, per-chapter progress, resume, prev/next) |
| F-26 | Library | `/student/digital-products`, `/ongoing-courses`, `/video-library`, `/audio-library` | enrolled products, media library | PARTIAL — `/dashboard/library`, `/video-library`, `/audio-library` |
| F-27 | Search / filter / sort | reference catalog search inputs (client-rendered) | search, category filter, sort, pagination | IMPLEMENTED (catalog) |
| F-28 | Cart | `student/order/add-to-cart`, `getUserCart`, `guest-cart/*` | user + guest cart, add/remove | IMPLEMENTED |
| F-29 | Checkout | `/checkout?product_id=&product_type=`, `commoncheckout`, `webViewRedirecPage` | resolve product, price, pay | IMPLEMENTED (Stripe test) |
| F-30 | Payment gateways | Stripe enabled; KCPay/Xendit/Shurjapay test pages | Stripe primary | IMPLEMENTED (Stripe); KCPay omitted |
| F-31 | Multi-currency | USD/NGN/MWK/UGX/KES/ZMW | currency selector | PARTIAL — USD/ZMW only |
| F-32 | Orders / receipts | `/student/orders`, `/invoice` | order history, invoice | IMPLEMENTED |
| F-33 | Coupons | `productCoupon` store, `dashboard/product-coupons/*` | validate/apply coupon | IMPLEMENTED |
| F-34 | Upsells / downsells / order bumps | `upsellProducts`, `downsellProduct`, `one-click-upsells/*`, `order-bumps/*` | post-purchase offers | MISSING |
| F-35 | Memberships | `/membership`, `dashboard/membership/*` | tiers, purchase, gating, cancel | IMPLEMENTED (tiers hardcoded) |
| F-36 | Access gating | `api/access/*`, `memberships/gate` | gate content by enrollment/membership | IMPLEMENTED |
| F-37 | Community | 5 feeds; `/community/[id]`, `/community-detail/[slug]/[id]`, `/community/checkout` | groups, posts, comments, likes, paid groups | IMPLEMENTED |
| F-38 | Blog | 22 posts, 6 categories; JSON-LD BlogPosting/CollectionPage | list, post, category, search | IMPLEMENTED |
| F-39 | Lead magnets / email capture | `/freebies`, `/free`, `/join-our-mailing-list`, PDF download pages | email capture → delivery | IMPLEMENTED |
| F-40 | Appointments | `/appointment`, `dashboard/appointments/*` | booking form, .ics, manage | IMPLEMENTED |
| F-41 | Webinars / events | `/freelancer-webinar`, `webinar-registration-freelancing`, `event-create/*` | register, .ics, live | IMPLEMENTED |
| F-42 | AI assistant | `/savvybot-ai-agent`, `/chatbot-test-page`, `api/ai/chat` | chat, streaming, limits | IMPLEMENTED |
| F-43 | Notifications | `/notifications`, `notice-modal/*` | notification list/popup | PARTIAL |
| F-44 | Gamification | `gamification_mode=advanced`, badges, coins, leaderboard | badges/coins/ranks | MISSING |
| F-45 | Admin / CMS | 437 `/dashboard/*` + 89 `/seller/*` routes | manage courses, lessons, posts, pages, media, users, orders, memberships, settings, campaigns, automations | PARTIAL — 11 admin routes |
| F-46 | Email campaigns / automation | `campaigns/*`, `email-templates/*`, `automation-workflows/*` | campaigns, templates, workflows | PARTIAL — email outbox only |
| F-47 | Affiliate / B2B | `affiliate-*`, `b2b-users`, `revenue_partner` | affiliate tracking, B2B | MISSING |
| F-48 | Private chat / messenger | `messenger/chat`, `is_private_chat_enabled=1` | student-teacher chat | MISSING |
| F-49 | Help center | `help-article/[slug]`, `help-category/*` | support articles | MISSING |
| F-50 | Mobile apps | `/savvypro-mobile-apps`, `has_app=1` | app promotion | IMPLEMENTED |
| F-51 | SEO | per-page `seo_meta_data`, canonical, OG, Twitter, JSON-LD, `sitemap.xml`, `robots.txt` | metadata per route | PARTIAL |
| F-52 | Tracking | GTM-PH89WSX4, Hotjar 645767, Cloudflare beacon | analytics | INTENTIONAL-DIFF (omitted) |
| F-53 | Copy protection | `killCopy`/`reEnable` inline JS | disable selection | INTENTIONAL-DIFF (omitted) |
| F-54 | Media gallery | `gallery_store`, `teacher/gallery/uploadFile` | upload/manage media | IMPLEMENTED (Cloudinary) |
| F-55 | Video hosting | BunnyCDN fields, `video_gallery_view`, `video_page` | video streaming | PARTIAL — sample fixtures only |

## 2. Critical subsystem detail

### 2.1 Course watch / lesson player (F-19) — reference behaviour from CSS

- Layout: `.course_watch_content` — `margin-left: 23.75rem` (380 px sidebar),
  `background: var(--white)`, `padding: 56px 0 94px`; a second rule sets
  `padding-top: 90px !important; padding-bottom: 94px !important`.
- Top bar: `--course-watch-topbar-height`; sidebar width `--course-watch-sidebar-width`.
- Sidebar: `.course_watch_sidebar_tabs` (antd tabs; ink bar `--ezyPrimary`),
  `_student_watch_left_menu_btn_wrap`, `_criClmMnu_watch_close_span`.
- Chapter list: `_chapter-item__toggle_d57kmg`, `_chapter-item__progress_d57kmg`,
  `_chapter-item__progress-ring_d57kmg` (1.5 rem ring), `_chapter-item__completion_d57kmg`.
- Completion: `_chemark_done` (20 px green circle, white check), `_chemark_done_lesson`.
- Content: `_course_watch_multi` (flex column, 24 px gap), `_course_watch_pdf`,
  `_quiz_course_area`, `_lesson_title` (bottom border `#d4d4d4`), `_video_watch_actn_inr`.
- Countdown/download: `_couse_watch_countdown_inner` (white card, shadow, max-width 60%,
  radius 8 px), `_couse_watch_countdown_timer_item` (70×70, `--primary`, radius 8 px),
  `_couse_watch_countdown_inner_download_area_box` (190×70, `#f4f3f3`).
- Locking: `_course_watch_lock { opacity: .5 }`.
- Lesson types (census 1106 lessons): video 324, asgmt 443, text 185, audio 135,
  download 11, pdf 2, quiz 6.

### 2.2 Checkout / payments (F-29)

- Reference: `/checkout?product_id=<courseId>&product_type=course`; Stripe enabled;
  multi-currency USD/NGN/MWK/UGX/KES/ZMW; guest + user cart; upsells/downsells;
  success pages `/you-have-paid`, `/kcpay-registration-success`; `/invoice`.
- lena: `/checkout?course=|book=`, Stripe test session, webhook → order → enrollment,
  `/you-have-paid`. No upsells, no KCPay, no multi-currency selector.

### 2.3 Book reader (F-25)

- Reference: no separate epub reader; books are courses delivered through the watch
  page (text/pdf/audio lessons). `/books` products are free (`$0`) lead magnets.
- lena: `/read/[slug]` is the public preview; the reading engine is
  `/student/books/:slug/read`, which reproduces the reference watch layout (chapter
  sidebar, per-chapter progress, resume-at-next-incomplete, prev/next, mark complete).
  `/books` links to it.

## 3. Feature gaps and parity status

| Gap | Impact |
|---|---|
| Reference watch layout (F-19/F-25) | **resolved** — geometry + chrome implemented; not pixel-diffed (no screenshots) |
| No upsells/downsells/order bumps (F-34) | checkout AOV features absent |
| No gamification (F-44) | engagement features absent |
| No affiliate/B2B/help center/chat (F-47/F-48/F-49) | platform completeness |
| Multi-currency selector (F-31) | checkout parity |
| Sequential unlock / drip (F-21) | learning parity |
| Admin CMS is a floor, not the 668-route surface (F-45) | management parity |
