# INTERACTION_SPECIFICATION.md — SavvyPro reference (Phase 2)

For every interactive element: **trigger → result → visual change → data → success →
failure → navigation → state → persistence → auth required.**

Evidence: captured DOM controls (`<button>`, `<a>`, `<form>`, `<input>`), the
`__NEXT_DATA__.props.pageProps.initialState` Redux stores, and the compiled
`courseWatch`/`checkout`/`cart` reducers in `pages/_app-9827b16a263d916d.js`.
Controls rendered client-side are marked **[inferred]**.

Status key: `EVIDENCED` (control + behaviour observed) · `INFERRED` (store/route
evidence only) · `NOT-EVIDENCED`.

---

## 1. Global navigation

| # | Element | Trigger | Result | Visual | Data | Success | Failure | Navigates | State | Persists | Auth |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I-01 | Nav link | click | route change | active link `sys-navbar-text-active font-semibold` | `href` | 200 render | 404 page | yes | — | no | no |
| I-02 | Logo | click | go home | — | `/` | — | — | yes | — | no | no |
| I-03 | STUDENT LOGIN | click | `/signin` | — | `/signin` | login form | — | yes | — | no | no |
| I-04 | Sign up | click | `/signup` | — | `/signup` | signup form | — | yes | — | no | no |
| I-05 | Mobile menu | click hamburger | menu opens/closes | drawer | — | — | — | no | `siteMenu` | no | no |

## 2. Home / path picker

| # | Element | Trigger | Result | Visual | Data | Success | Failure | Navigates | State | Persists | Auth |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I-06 | Path button (Get Started / Start Free / Grow My Business / Build My Brand / Business Solutions) | click | navigate to path landing | — | `href` | landing page | — | yes | — | no | no |
| I-07 | Hero CTA "Start a Free Class" / "Explore CEO Digital Strategies" / "Find My Path" | click | smooth-scroll to UUID section anchor | scroll | section id | scrolled | — | no (anchor) | — | no | no |
| I-08 | "Login Here" | click | `/signin/` | — | `/signin/` | login form | — | yes | — | no | no |
| I-09 | "Chat with us" | click | `/contact-us/` | — | `/contact-us/` | contact page | — | yes | — | no | no |

## 3. Authentication

| # | Element | Trigger | Result | Visual | Data | Success | Failure | Navigates | State | Persists | Auth |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I-10 | Login submit | submit form | session created | button loading | email, password | redirect to `callbackUrl` or `/` | inline error | yes | `user` store | cookie 5 d | no |
| I-11 | Signup submit | submit | account created + verification email | loading | first, last, email, password | redirect `/` | inline error | yes | `user` | cookie | no |
| I-12 | Email verification | open link | email verified | — | oobCode | "verified" | error | yes | `user` | — | no |
| I-13 | Forgot password | submit | reset email sent | — | email | confirmation | error | no | — | — | no |
| I-14 | Set new password | submit | password changed | — | oobCode, new password | redirect login | error | yes | — | — | no |
| I-15 | Logout | click | session cleared | — | — | redirect `/` | — | yes | `user` cleared | cookie removed | yes |

## 4. Catalog / discovery

| # | Element | Trigger | Result | Visual | Data | Success | Failure | Navigates | State | Persists | Auth |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I-16 | Search input | type/submit | filter list | list updates | `q` | results | empty state | no | local | no | no |
| I-17 | Category filter | select | filter list | list updates | category | results | empty | no | local | no | no |
| I-18 | Sort | select | reorder | list updates | sort key | sorted | — | no | local | no | no |
| I-19 | Pagination | click page | next page | list updates | `page` | results | — | no/URL | local | no | no |
| I-20 | Product/course card | click | open detail | — | slug/id | detail page | — | yes | — | no | no |

## 5. Course detail / enrollment

| # | Element | Trigger | Result | Visual | Data | Success | Failure | Navigates | State | Persists | Auth |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I-21 | Curriculum accordion | click chapter | expand/collapse lessons | chevron rotate | chapter id | — | — | no | `courseWatch.lessons[id].open` | no | no |
| I-22 | Enroll / Buy now | click | go to checkout | — | product_id, product_type | checkout page | — | yes | `checkout.product` | no | no |
| I-23 | Free enroll | click | enroll immediately | — | course id | enrolled | — | yes | `enrollment` | DB | yes |
| I-24 | Add to cart | click | cart count +1 | badge | product | cart panel | — | no | `cart.items` | DB | yes |

## 6. Checkout / payments

| # | Element | Trigger | Result | Visual | Data | Success | Failure | Navigates | State | Persists | Auth |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I-25 | Checkout submit | click | Stripe session | button loading | product, currency, coupon | Stripe redirect | error | yes | `checkout` | order row | yes |
| I-26 | Coupon apply | submit | discount applied | price updates | code | discounted total | invalid code | no | `productCoupon` | no | no |
| I-27 | Stripe webhook | server | order paid → enrollment | — | session id | receipt | — | no | order/enrollment | DB | n/a |
| I-28 | Cart remove | click | item removed | list updates | item id | updated | — | no | `cart` | DB | yes |
| I-29 | Membership purchase | click | subscription active | — | plan | enrolled | — | yes | membership | DB | yes |
| I-30 | Membership cancel | click | subscription cancelled | — | membership | cancelled | — | no | membership | DB | yes |

## 7. Course watch / reader

| # | Element | Trigger | Result | Visual | Data | Success | Failure | Navigates | State | Persists | Auth |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I-31 | Chapter toggle | click chapter head | accordion open/close | background, chevron | `chapterID` | — | — | no | `courseWatch.lessons[chapterID].open` | no | yes |
| I-32 | Lesson select | click lesson | load lesson | active highlight `#d1d7dc` | lesson id | content renders | locked/404 | yes (URL) | `currentLesson` | progress row | yes |
| I-33 | Multi-lesson expand | click `is_lesson_multiple` | show `multi_lessons` | list | `multi_lessons` | — | — | no | `multiLessons` | no | yes |
| I-34 | Video play | click play | video starts | player | `file_link`/Bunny `videoID` | playing | error | no | `currentVideLessonProgress` | progress | yes |
| I-35 | Video progress | playback | percent ring updates | `_criClmSdbr_prcntgCrcl` | percent | — | — | no | `currentVideLessonProgress` | DB | yes |
| I-36 | Subtitle select | select track | subtitles change | captions | `textTrack` | — | — | no | `currVideo.textTrack` | no | yes |
| I-37 | Mark complete / next lesson | click | advance lesson | check `_chemark_done` | next lesson id | next lesson loads | — | yes | `nextLessonUrl` | progress | yes |
| I-38 | Download lesson file | click download box | file download | — | `file_link` | download | — | no | — | no | yes |
| I-39 | Countdown timer | load / expire | countdown display | timer digits | `enrollment_days` | — | — | no | — | no | yes |
| I-40 | Quiz submit | submit answers | results | quiz area | answers | results | validation | no | `courseWatch.quiz` | submission | yes |
| I-41 | Motivation popup | trigger | popup show/close | modal | badge/coin | — | — | no | `motivationPopup` | no | yes |
| I-42 | Prerequisite gate | open locked lesson | lock message | `_criClmSdbr_lsn_lock` | `prerequisite_lesson` | — | blocked | no | — | no | yes |
| I-43 | Sidebar collapse | click `_criClmSdbr_close` | sidebar hides | close icon | — | — | — | no | `sidebar_hidden_list` | no | yes |
| I-44 | Bookmark icon | — | — | SVG icon (18×20) | — | — | — | — | — | — | **NOT-EVIDENCED** (icon definition only) |

## 8. Books / reader

| # | Element | Trigger | Result | Visual | Data | Success | Failure | Navigates | State | Persists | Auth |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I-45 | Book card | click | open book detail | — | slug | detail | — | yes | — | no | no |
| I-46 | Book chapter | click/scroll | read chapter | chapter list | chapter | — | — | no | — | no | no |
| I-47 | Purchase gate | click CTA | checkout | gate panel | book id | checkout | — | yes | — | no | no |
| I-48 | Free claim | click | library add | — | book id | added | — | yes | access grant | DB | yes |
| I-49 | Download book file | click | protected download | — | mediaId | file | 403 | no | — | no | yes |

## 9. Community / blog / engagement

| # | Element | Trigger | Result | Visual | Data | Success | Failure | Navigates | State | Persists | Auth |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I-50 | Community post | submit | post created | feed updates | text, group | posted | validation | no | `community.feeds` | DB | yes |
| I-51 | Comment | submit | comment added | list | postId, text | added | — | no | `community.comments` | DB | yes |
| I-52 | Like | click | like toggle | count | postId | toggled | — | no | `community.likes` | DB | yes |
| I-53 | Blog post link | click | open post | — | slug | post | — | yes | — | no | no |
| I-54 | Category link | click | filtered list | — | category id | list | — | yes | — | no | no |
| I-55 | Lead magnet form | submit | email captured | — | email, page | success | error | no | form row | DB | no |
| I-56 | Appointment booking | submit | booking + .ics | — | slot, email | confirmation | conflict | no | appointment | DB | no |
| I-57 | Webinar registration | submit | registered + .ics | — | event, email | confirmation | sold out | no | registration | DB | no |
| I-58 | AI chat | send | streamed reply | bubbles | message | reply | error | no | chat | no | yes |
| I-59 | Notification list | click | notifications | — | — | — | — | yes | `notifications` | no | yes |

## 10. Admin / CMS

| # | Element | Trigger | Result | Visual | Data | Success | Failure | Navigates | State | Persists | Auth |
|---|---|---|---|---|---|---|---|---|---|---|---|
| I-60 | Page builder | drag/save | page updated | blocks | block tree | saved | — | no | `builder` (redux-undo) | DB | admin |
| I-61 | Course CRUD | submit | course saved | list | course | saved | validation | no | — | DB | admin |
| I-62 | Lesson CRUD | submit | lesson saved | curriculum | lesson | saved | — | no | — | DB | admin |
| I-63 | Media upload | upload | file stored | gallery | file | stored | error | no | `gallery_store` | Cloudinary | admin |
| I-64 | Order view | click | order detail | — | order id | — | — | yes | — | no | admin |
| I-65 | Role assign | submit | claim set | user row | uid, role | updated | — | no | — | Firebase claims | admin |

---

## 11. Not-evidenced interactions (do NOT invent)

The following are commonly assumed but **not** present in the reference evidence:

| Interaction | Evidence status |
|---|---|
| Reader font-size adjustment | only countdown/typography `fontSize` tokens; no reader control |
| Reader reading themes / dark mode | no theme state in `courseWatch` |
| Bookmarks | `bookmark` appears once, as an SVG icon definition only |
| Highlighting / notes | `highlight` count = 0 in the app chunk |
| Search-within-book | no reader search state |
| Keyboard shortcuts / page-turn | none observed |
| Highlighting in books | none |
| Wishlist / save-for-later | none |
| Product comparison | none |

These must not be implemented unless a later reference artifact evidences them
(Rule 3: no invented functionality).

---

## 12. Captured controls with no link — label-derived actions **[inferred]**

The captured builder trees contain **132 controls** (68 distinct labels) whose
`settings.general.link` is empty (`{}` or `{type:""}`). On the source site these
are wired by minified JS handlers that are not part of the archive, so the
original destination is **not recoverable**. Rule 5 (“no inert controls”) still
requires an action, so `src/components/pageblocks/PageBlocks.tsx` maps each
captured label to a **discovered route** by ordered rules. Every target is a route
that exists in `REFERENCE_INVENTORY.md`; nothing new is invented.

| Rule (ordered) | Example captured labels | Target |
|---|---|---|
| back to the top | Back to the top | `#top` |
| whatsapp | Chat With Our Team on WhatsApp, INQUIRE ON WHATSAPP, Chat On Whatsapp Now | `https://wa.me/260777228827` |
| sign in / login / member | Already a Member? SIGN IN | `/signin` |
| pricing / membership | Pricing | `/membership` |
| payment options | See other payment options | `/books-stripe-payment` |
| freelancer | Find a Freelancer | `/freelancers` |
| contact / inquire | Get in Touch | `/contact-us` |
| video | CLICK ON THE VIDEO TO PLAY, Video Number 2/3 | `/video-library` |
| community | 12,000+ Community Members | `/community` |
| book / download / selar / app | Get This Book, Download App and Buy from It, By on Selar, Download the Magnetic Brand Checklist | `/books` |
| enrol / join / get started / buy / price | Enroll with Stripe - $21, ENROLL NOW, Enrol Now - ZMW 550, Join CCS — K1,500, 🔑 GET THE K250 KIT NOW → | `/courses` |
| default (topics, stats, placeholders) | Email Marketing, SEO, Content Creation, 3,000+ People Trained, Button Name, Link text | `/courses` |

Known limitation: these destinations are **inferred** from the label, not
recovered from the reference. They are documented here rather than presented as
original behaviour.