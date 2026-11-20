# REQUIREMENTS_TRACEABILITY.md — SavvyPro reconstruction (Phase 3)

Maps every discovered requirement to its implementation location and verification
method. Status: `VERIFIED` · `IMPLEMENTED` · `PARTIAL` · `MISSING` · `BLOCKED`.
Sources: `REFERENCE_INVENTORY.md`, `FEATURE_INVENTORY.md`, `ASSET_INVENTORY.md`,
`VISUAL_SPECIFICATION.md`, `INTERACTION_SPECIFICATION.md`, `READER_ENGINE_SPECIFICATION.md`.

---

## 1. Page requirements (181 sitemap URLs)

Handler kinds: `template:<slug>` = data-driven Tailwind template (111); `functional` =
hand-written route (63); `unavailable` = reproduces the reference's live 404 /
under-construction state (3); `stub` = placeholder (1); `template` = template without a
slug prop (5).

| Requirement ID | Reference URL | Implementation location | Handler kind |
|---|---|---|---|
| REQ-P001 | `/all-products` | `all-products/page.tsx` | template:all-products |
| REQ-P002 | `/blog` | `blog/page.tsx` | functional |
| REQ-P003 | `/login` | `login/page.tsx` | template:login |
| REQ-P004 | `/signup` | `signup/page.tsx` | template:signup |
| REQ-P005 | `/video-details` | `video-details/page.tsx` | unavailable |
| REQ-P006 | `/community-detail` | `community-detail/page.tsx` | template:community-detail |
| REQ-P007 | `/signup-for-free-email-tips` | `signup-for-free-email-tips/page.tsx` | template:signup-for-free-email-tips |
| REQ-P008 | `/susan-mwenda-mulongoti-consultant` | `susan-mwenda-mulongoti-consultant/page.tsx` | template:susan-mwenda-mulongoti-consultant |
| REQ-P009 | `/enroll-in-digital-ntreprenuership-academy` | `enroll-in-digital-ntreprenuership-academy/page.tsx` | template:enroll-in-digital-ntreprenuership-academy |
| REQ-P010 | `/about-us` | `about-us/page.tsx` | template:about-us |
| REQ-P011 | `/testimonials` | `testimonials/page.tsx` | template:testimonials |
| REQ-P012 | `/contact-us` | `contact-us/page.tsx` | template:contact-us |
| REQ-P013 | `/digital-entreprenuership-program` | `digital-entreprenuership-program/page.tsx` | template:digital-entreprenuership-program |
| REQ-P014 | `/audio-details` | `audio-details/page.tsx` | template:audio-details |
| REQ-P015 | `/video-library` | `video-library/page.tsx` | template:video-library |
| REQ-P016 | `/audio-library` | `audio-library/page.tsx` | template:audio-library |
| REQ-P017 | `/savvypro-terms-and-conditions` | `savvypro-terms-and-conditions/page.tsx` | template:savvypro-terms-and-conditions |
| REQ-P018 | `/savvypro-privacy-policy` | `savvypro-privacy-policy/page.tsx` | template:savvypro-privacy-policy |
| REQ-P019 | `/for-businesses` | `for-businesses/page.tsx` | template:for-businesses |
| REQ-P020 | `/inner-circle` | `inner-circle/page.tsx` | template:inner-circle |
| REQ-P021 | `/private-1-on-1-consultation` | `private-1-on-1-consultation/page.tsx` | template:private-1-on-1-consultation |
| REQ-P022 | `/offers` | `offers/page.tsx` | template:offers |
| REQ-P023 | `/7-daily-sales-and-marketing-actions-for-your-sales-team` | `7-daily-sales-and-marketing-actions-for-your-sales-team/page.tsx` | template:7-daily-sales-and-marketing-actions-for-your-sales-team |
| REQ-P024 | `/mini-courses` | `mini-courses/page.tsx` | template:mini-courses |
| REQ-P025 | `/payments` | `payments/page.tsx` | template:payments |
| REQ-P026 | `/books` | `books/page.tsx` | template:books |
| REQ-P027 | `/content-creation-school` | `content-creation-school/page.tsx` | template:content-creation-school |
| REQ-P028 | `/ccs-vsl1` | `ccs-vsl1/page.tsx` | template:ccs-vsl1 |
| REQ-P029 | `/freebies` | `freebies/page.tsx` | template:freebies |
| REQ-P030 | `/savvypro-mobile-apps` | `savvypro-mobile-apps/page.tsx` | template:savvypro-mobile-apps |
| REQ-P031 | `/freelancers` | `freelancers/page.tsx` | template:freelancers |
| REQ-P032 | `/testkcpayment` | `testkcpayment/page.tsx` | template:testkcpayment |
| REQ-P033 | `/pabbly-form-test` | `pabbly-form-test/page.tsx` | template:pabbly-form-test |
| REQ-P034 | `/vacostcalculator` | `vacostcalculator/page.tsx` | template:vacostcalculator |
| REQ-P035 | `/kcpay--redirect` | `kcpay--redirect/page.tsx` | template:kcpay--redirect |
| REQ-P036 | `/kinsumo-test` | `kinsumo-test/page.tsx` | template:kinsumo-test |
| REQ-P037 | `/5-types-of-expert-businesses-you-can-launch` | `5-types-of-expert-businesses-you-can-launch/page.tsx` | template:5-types-of-expert-businesses-you-can-launch |
| REQ-P038 | `/join-our-mailing-list` | `join-our-mailing-list/page.tsx` | template:join-our-mailing-list |
| REQ-P039 | `/launch-your-expert-business-bootcamp` | `launch-your-expert-business-bootcamp/page.tsx` | template:launch-your-expert-business-bootcamp |
| REQ-P040 | `/testing-social-media-sharing-buttons-for-pages` | `testing-social-media-sharing-buttons-for-pages/page.tsx` | template:testing-social-media-sharing-buttons-for-pages |
| REQ-P041 | `/you-have-paid` | `you-have-paid/page.tsx` | functional |
| REQ-P042 | `/botpenguin-images` | `botpenguin-images/page.tsx` | template:botpenguin-images |
| REQ-P043 | `/books-stripe-payment` | `books-stripe-payment/page.tsx` | template:books-stripe-payment |
| REQ-P044 | `/zero-to-hero-social-media-manager-book` | `zero-to-hero-social-media-manager-book/page.tsx` | template:zero-to-hero-social-media-manager-book |
| REQ-P045 | `/social-media-content-creation-book` | `social-media-content-creation-book/page.tsx` | template:social-media-content-creation-book |
| REQ-P046 | `/kcpay-registration-success` | `kcpay-registration-success/page.tsx` | template:kcpay-registration-success |
| REQ-P047 | `/marketing-software` | `marketing-software/page.tsx` | template:marketing-software |
| REQ-P048 | `/free` | `free/page.tsx` | template:free |
| REQ-P049 | `/user` | `user/page.tsx` | functional |
| REQ-P050 | `/payforcontentcreationschool` | `payforcontentcreationschool/page.tsx` | template:payforcontentcreationschool |
| REQ-P051 | `/freelancer-bundle` | `freelancer-bundle/page.tsx` | template:freelancer-bundle |
| REQ-P052 | `/groups` | `groups/page.tsx` | template:groups |
| REQ-P053 | `/savvybot-ai-agent` | `savvybot-ai-agent/page.tsx` | template:savvybot-ai-agent |
| REQ-P054 | `/win-a-book` | `win-a-book/page.tsx` | template:win-a-book |
| REQ-P055 | `/chatbot-test-page` | `chatbot-test-page/page.tsx` | template:chatbot-test-page |
| REQ-P056 | `/ccs-testimonials` | `ccs-testimonials/page.tsx` | template:ccs-testimonials |
| REQ-P057 | `/ccs-program-outline-download` | `ccs-program-outline-download/page.tsx` | template:ccs-program-outline-download |
| REQ-P058 | `/ccp-pdf-program` | `ccp-pdf-program/page.tsx` | template:ccp-pdf-program |
| REQ-P059 | `/savvypro-lp1` | `savvypro-lp1/page.tsx` | template:savvypro-lp1 |
| REQ-P060 | `/infopreneur-roadmap-book` | `infopreneur-roadmap-book/page.tsx` | template:infopreneur-roadmap-book |
| REQ-P061 | `/digital-skills-class` | `digital-skills-class/page.tsx` | template:digital-skills-class |
| REQ-P062 | `/3keys-to-getting-more-customers` | `3keys-to-getting-more-customers/page.tsx` | template:3keys-to-getting-more-customers |
| REQ-P063 | `/digital-skills-and-tools-to-build-your-business-signup` | `digital-skills-and-tools-to-build-your-business-signup/page.tsx` | template:digital-skills-and-tools-to-build-your-business-signup |
| REQ-P064 | `/choose-your-path` | `choose-your-path/page.tsx` | template:choose-your-path |
| REQ-P065 | `/savvypro-digital-skills-class` | `savvypro-digital-skills-class/page.tsx` | template:savvypro-digital-skills-class |
| REQ-P066 | `/freelancer-fasttrack-bundle` | `freelancer-fasttrack-bundle/page.tsx` | template:freelancer-fasttrack-bundle |
| REQ-P067 | `/freelancer-connect` | `freelancer-connect/page.tsx` | template:freelancer-connect |
| REQ-P068 | `/microgigs` | `microgigs/page.tsx` | template:microgigs |
| REQ-P069 | `/freelancer-webinar` | `freelancer-webinar/page.tsx` | template:freelancer-webinar |
| REQ-P070 | `/webinar-registration-freelancing` | `webinar-registration-freelancing/page.tsx` | template:webinar-registration-freelancing |
| REQ-P071 | `/101-digital-skills-pdf-download` | `101-digital-skills-pdf-download/page.tsx` | template:101-digital-skills-pdf-download |
| REQ-P072 | `/susan-mwenda-mulongoti` | `susan-mwenda-mulongoti/page.tsx` | template:susan-mwenda-mulongoti |
| REQ-P073 | `/savvypro-digital-skills-club` | `savvypro-digital-skills-club/page.tsx` | template:savvypro-digital-skills-club |
| REQ-P074 | `/pdf-file-101-digital-skills` | `pdf-file-101-digital-skills/page.tsx` | template:pdf-file-101-digital-skills |
| REQ-P075 | `/content-creation-school-main` | `content-creation-school-main/page.tsx` | template:content-creation-school-main |
| REQ-P076 | `/digital-savvypro` | `digital-savvypro/page.tsx` | template:digital-savvypro |
| REQ-P077 | `/ebooks` | `ebooks/page.tsx` | template:ebooks |
| REQ-P078 | `/freelancing-free-tips` | `freelancing-free-tips/page.tsx` | template:freelancing-free-tips |
| REQ-P079 | `/freelancing-tips-signup` | `freelancing-tips-signup/page.tsx` | template:freelancing-tips-signup |
| REQ-P080 | `/words-that-sell-copywriting-secrets-that-make-customers-buy` | `words-that-sell-copywriting-secrets-that-make-customers-buy/page.tsx` | template:words-that-sell-copywriting-secrets-that-make-customers-buy |
| REQ-P081 | `/savvypro-main` | `savvypro-main/page.tsx` | template:savvypro-main |
| REQ-P082 | `/visibility-tips-signup` | `visibility-tips-signup/page.tsx` | template:visibility-tips-signup |
| REQ-P083 | `/signin` | `signin/page.tsx` | template:login |
| REQ-P084 | `/7-sytem-whatsapp-automation-setup` | `7-sytem-whatsapp-automation-setup/page.tsx` | template:7-sytem-whatsapp-automation-setup |
| REQ-P085 | `/courses` | `courses/page.tsx` | template:courses |
| REQ-P086 | `/learning-hub` | `learning-hub/page.tsx` | unavailable |
| REQ-P087 | `/magnetic-personal-branding` | `magnetic-personal-branding/page.tsx` | template:magnetic-personal-branding |
| REQ-P088 | `/contest` | `contest/page.tsx` | template:contest |
| REQ-P089 | `/ceo-digital-strategy` | `ceo-digital-strategy/page.tsx` | template:ceo-digital-strategy |
| REQ-P090 | `/7-step-whatspp-automation-system-setup` | `7-step-whatspp-automation-system-setup/page.tsx` | template:7-step-whatspp-automation-system-setup |
| REQ-P091 | `/pdf-download-file-7-step-whatsapp-automation` | `pdf-download-file-7-step-whatsapp-automation/page.tsx` | template:pdf-download-file-7-step-whatsapp-automation |
| REQ-P092 | `/whatsapp-automation-toolkit` | `whatsapp-automation-toolkit/page.tsx` | template:whatsapp-automation-toolkit |
| REQ-P093 | `/7-steps-to-better-sales-book` | `7-steps-to-better-sales-book/page.tsx` | template:7-steps-to-better-sales-book |
| REQ-P094 | `/whatsapp-marketing-for-smes` | `whatsapp-marketing-for-smes/page.tsx` | template:whatsapp-marketing-for-smes |
| REQ-P095 | `/social-media-strategy-book` | `social-media-strategy-book/page.tsx` | template:social-media-strategy-book |
| REQ-P096 | `/start-where-you-are-book` | `start-where-you-are-book/page.tsx` | template:start-where-you-are-book |
| REQ-P097 | `/savvypro` | `savvypro/page.tsx` | template:savvypro |
| REQ-P098 | `/digital-skills-classes` | `digital-skills-classes/page.tsx` | template:digital-skills-classes |
| REQ-P099 | `/savvypro-digital-skills-certification` | `savvypro-digital-skills-certification/page.tsx` | template:savvypro-digital-skills-certification |
| REQ-P100 | `/pay-for-savvypro-digital-skills-certification` | `pay-for-savvypro-digital-skills-certification/page.tsx` | template:pay-for-savvypro-digital-skills-certification |
| REQ-P101 | `/savvypro-refund-policy` | `savvypro-refund-policy/page.tsx` | template:savvypro-refund-policy |
| REQ-P102 | `/refund-policy` | `refund-policy/page.tsx` | template:refund-policy |
| REQ-P103 | `/privacy-policy` | `privacy-policy/page.tsx` | template:privacy-policy |
| REQ-P104 | `/appointment` | `appointment/page.tsx` | template:appointment |
| REQ-P105 | `/membership` | `membership/page.tsx` | stub |
| REQ-P106 | `/coaching-program-detail` | `coaching-program-detail/page.tsx` | template:coaching-program-detail |
| REQ-P107 | `/savvypro-home` | `savvypro-home/page.tsx` | template:savvypro-home |
| REQ-P108 | `/` | `page.tsx` | template:home |
| REQ-P109 | `/getting-started-page` | `getting-started-page/page.tsx` | template:getting-started-page |
| REQ-P110 | `/learn-digital-skills` | `learn-digital-skills/page.tsx` | template:learn-digital-skills |
| REQ-P111 | `/grow-my-business` | `grow-my-business/page.tsx` | template:grow-my-business |
| REQ-P112 | `/build-your-expert-business` | `build-your-expert-business/page.tsx` | template:build-your-expert-business |
| REQ-P113 | `/business-solutions` | `business-solutions/page.tsx` | template:business-solutions |
| REQ-P114 | `/terms-and-conditions` | `terms-and-conditions/page.tsx` | template:terms-and-conditions |
| REQ-P115 | `/learn-with-expert-guidance` | `learn-with-expert-guidance/page.tsx` | unavailable |
| REQ-P116 | `/learning-with-a-coach` | `learning-with-a-coach/page.tsx` | template:learning-with-a-coach |
| REQ-P117 | `/blog/making-your-own-salary-stay-home-mums` | `blog/[slug]/page.tsx` | functional |
| REQ-P118 | `/blog/how-to-make-your-own-salary-part-2` | `blog/[slug]/page.tsx` | functional |
| REQ-P119 | `/blog/how-to-make-your-own-salary-part-3` | `blog/[slug]/page.tsx` | functional |
| REQ-P120 | `/blog/7-ways-to-find-mentorship` | `blog/[slug]/page.tsx` | functional |
| REQ-P121 | `/blog/learn-content-creation-skills` | `blog/[slug]/page.tsx` | functional |
| REQ-P122 | `/blog/learn-digital-marketing` | `blog/[slug]/page.tsx` | functional |
| REQ-P123 | `/blog/5-types-of-expert-businesses-you-can-start` | `blog/[slug]/page.tsx` | functional |
| REQ-P124 | `/blog/1-page-sales-and-marketing-strategy` | `blog/[slug]/page.tsx` | functional |
| REQ-P125 | `/blog/ceo-mistakes-in-digital-growth-and-how-to-avoid-them` | `blog/[slug]/page.tsx` | functional |
| REQ-P126 | `/blog/17-proven-ways-to-make-your-brand-unmissable-online-even-on-a-tiny-budget` | `blog/[slug]/page.tsx` | functional |
| REQ-P127 | `/blog/11-reasons-customers-dont-buy-and-how-to-fix-them-fast` | `blog/[slug]/page.tsx` | functional |
| REQ-P128 | `/blog/99-online-gigs-you-can-start-right-now-african-edition` | `blog/[slug]/page.tsx` | functional |
| REQ-P129 | `/blog/14-types-of-clients-you-can-work-with-as-a-content-creator` | `blog/[slug]/page.tsx` | functional |
| REQ-P130 | `/blog/12-savvy-ways-to-use-whatsapp-for-marketing` | `blog/[slug]/page.tsx` | functional |
| REQ-P131 | `/blog/why-you-avoid-creating-content` | `blog/[slug]/page.tsx` | functional |
| REQ-P132 | `/blog/marketing-budget-recommendations-zambia-edition` | `blog/[slug]/page.tsx` | functional |
| REQ-P133 | `/blog/marketing-budget-recommendations-global-edition` | `blog/[slug]/page.tsx` | functional |
| REQ-P134 | `/blog/susan-lumba-mwenda` | `blog/[slug]/page.tsx` | functional |
| REQ-P135 | `/blog/the-11-elements-behind-a-high-value-expert-brand` | `blog/[slug]/page.tsx` | functional |
| REQ-P136 | `/blog/are-linkedin-ads-really-the-cure-for-your-broke-ass-lead-problem` | `blog/[slug]/page.tsx` | functional |
| REQ-P137 | `/blog/17-ways-african-businesses-use-whatsapp-to-get-customers-with-real-examples` | `blog/[slug]/page.tsx` | functional |
| REQ-P138 | `/blog/stop-losing-sales-to-unanswered-whatsapp-messages` | `blog/[slug]/page.tsx` | functional |
| REQ-P139 | `/blog/category/ceo-digital-strategies/766` | `blog/category/[cat]/[id]/page.tsx` | functional |
| REQ-P140 | `/blog/category/digital-biz-ideas/1147` | `blog/category/[cat]/[id]/page.tsx` | functional |
| REQ-P141 | `/blog/category/growth-marketing/1149` | `blog/category/[cat]/[id]/page.tsx` | functional |
| REQ-P142 | `/blog/category/freelancer-listings/2817` | `blog/category/[cat]/[id]/page.tsx` | functional |
| REQ-P143 | `/blog/category/personal-branding/3821` | `blog/category/[cat]/[id]/page.tsx` | functional |
| REQ-P144 | `/blog/category/susan-lumba-mwenda/3870` | `blog/category/[cat]/[id]/page.tsx` | functional |
| REQ-P145 | `/course-detail/infoprenuer-roadmap-ebook/3982` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P146 | `/course-detail/infopreneur-audiobook/3986` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P147 | `/course-detail/social-media-content-creation-ebook/3995` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P148 | `/course-detail/infoprenuer-how-to-make-money-from-your-passion-knowledge-and-experience/4885` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P149 | `/course-detail/content-creation-school/7107` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P150 | `/course-detail/audiobook-zero-to-hero-social-media-manager/10199` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P151 | `/course-detail/ebook-zero-to-hero-social-media-manager/10317` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P152 | `/course-detail/audiobook-social-media-content-creation/12514` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P153 | `/course-detail/digital-tools/17996` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P154 | `/course-detail/digital-marketing-conversion-mastery/18127` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P155 | `/course-detail/copywriting-crash-course/23197` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P156 | `/course-detail/digital-skills-fasttrack/24115` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P157 | `/course-detail/content-creation-school-2026/36467` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P158 | `/course-detail/visbility-course-why-you-are-invible-and-how-to-change-it/40331` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P159 | `/course-detail/1-year-content-plan-in-3-days/41281` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P160 | `/course-detail/content-creation-school-2026-copy-1776429703034/41634` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P161 | `/course-detail/manage-and-grow-your-business/42538` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P162 | `/course-detail/content-creation-school-2026-copy-1790672869460/49068` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P163 | `/course-detail/content-creation-school-2026-tutor-1790673216325/49070` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P164 | `/course-detail/start-smallthink-big/49186` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P165 | `/course-detail/start-where-you-are-audiobook/49791` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P166 | `/course-detail/ebook-zero-to-hero-social-media-manager-copy-1792212437299/49792` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P167 | `/course-detail/audiobook-zero-to-hero-social-media-manager-copy-1792212460894/49793` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P168 | `/course-detail/infopreneur-audiobook-copy-1792213073560/49794` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P169 | `/course-detail/infoprenuer-roadmap-ebook-copy-1792213119365/49795` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P170 | `/course-detail/social-media-content-creation-ebook-copy-1792214265244/49796` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P171 | `/course-detail/audiobook-social-media-content-creation-copy-1792214327806/49797` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P172 | `/course-detail/free-audiobook-social-media-paid-ads/49801` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P173 | `/course-detail/how-to-create-and-sell-your-first-online-course/49870` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P174 | `/course-detail/free-audiobook-how-to-create-and-sell-your-first-online-course/49906` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P175 | `/course-detail/free-audiobook-autopilot-sales-system/49908` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P176 | `/course-detail/start-where-you-are-audiobook-copy-1792925319820/50151` | `course-detail/[slug]/[id]/page.tsx` | functional |
| REQ-P177 | `/community/650` | `community/[id]/page.tsx` | template |
| REQ-P178 | `/community/834` | `community/[id]/page.tsx` | template |
| REQ-P179 | `/community/853` | `community/[id]/page.tsx` | template |
| REQ-P180 | `/community/4943` | `community/[id]/page.tsx` | template |
| REQ-P181 | `/community/4944` | `community/[id]/page.tsx` | template |

## Handler-kind counts

- `functional`: 63
- `template`: 5
- `unavailable`: 3
- `template:login`: 2
- `template:all-products`: 1
- `template:signup`: 1
- `template:community-detail`: 1
- `template:signup-for-free-email-tips`: 1
- `template:susan-mwenda-mulongoti-consultant`: 1
- `template:enroll-in-digital-ntreprenuership-academy`: 1
- `template:about-us`: 1
- `template:testimonials`: 1
- `template:contact-us`: 1
- `template:digital-entreprenuership-program`: 1
- `template:audio-details`: 1
- `template:video-library`: 1
- `template:audio-library`: 1
- `template:savvypro-terms-and-conditions`: 1
- `template:savvypro-privacy-policy`: 1
- `template:for-businesses`: 1
- `template:inner-circle`: 1
- `template:private-1-on-1-consultation`: 1
- `template:offers`: 1
- `template:7-daily-sales-and-marketing-actions-for-your-sales-team`: 1
- `template:mini-courses`: 1
- `template:payments`: 1
- `template:books`: 1
- `template:content-creation-school`: 1
- `template:ccs-vsl1`: 1
- `template:freebies`: 1
- `template:savvypro-mobile-apps`: 1
- `template:freelancers`: 1
- `template:testkcpayment`: 1
- `template:pabbly-form-test`: 1
- `template:vacostcalculator`: 1
- `template:kcpay--redirect`: 1
- `template:kinsumo-test`: 1
- `template:5-types-of-expert-businesses-you-can-launch`: 1
- `template:join-our-mailing-list`: 1
- `template:launch-your-expert-business-bootcamp`: 1
- `template:testing-social-media-sharing-buttons-for-pages`: 1
- `template:botpenguin-images`: 1
- `template:books-stripe-payment`: 1
- `template:zero-to-hero-social-media-manager-book`: 1
- `template:social-media-content-creation-book`: 1
- `template:kcpay-registration-success`: 1
- `template:marketing-software`: 1
- `template:free`: 1
- `template:payforcontentcreationschool`: 1
- `template:freelancer-bundle`: 1
- `template:groups`: 1
- `template:savvybot-ai-agent`: 1
- `template:win-a-book`: 1
- `template:chatbot-test-page`: 1
- `template:ccs-testimonials`: 1
- `template:ccs-program-outline-download`: 1
- `template:ccp-pdf-program`: 1
- `template:savvypro-lp1`: 1
- `template:infopreneur-roadmap-book`: 1
- `template:digital-skills-class`: 1
- `template:3keys-to-getting-more-customers`: 1
- `template:digital-skills-and-tools-to-build-your-business-signup`: 1
- `template:choose-your-path`: 1
- `template:savvypro-digital-skills-class`: 1
- `template:freelancer-fasttrack-bundle`: 1
- `template:freelancer-connect`: 1
- `template:microgigs`: 1
- `template:freelancer-webinar`: 1
- `template:webinar-registration-freelancing`: 1
- `template:101-digital-skills-pdf-download`: 1
- `template:susan-mwenda-mulongoti`: 1
- `template:savvypro-digital-skills-club`: 1
- `template:pdf-file-101-digital-skills`: 1
- `template:content-creation-school-main`: 1
- `template:digital-savvypro`: 1
- `template:ebooks`: 1
- `template:freelancing-free-tips`: 1
- `template:freelancing-tips-signup`: 1
- `template:words-that-sell-copywriting-secrets-that-make-customers-buy`: 1
- `template:savvypro-main`: 1
- `template:visibility-tips-signup`: 1
- `template:7-sytem-whatsapp-automation-setup`: 1
- `template:courses`: 1
- `template:magnetic-personal-branding`: 1
- `template:contest`: 1
- `template:ceo-digital-strategy`: 1
- `template:7-step-whatspp-automation-system-setup`: 1
- `template:pdf-download-file-7-step-whatsapp-automation`: 1
- `template:whatsapp-automation-toolkit`: 1
- `template:7-steps-to-better-sales-book`: 1
- `template:whatsapp-marketing-for-smes`: 1
- `template:social-media-strategy-book`: 1
- `template:start-where-you-are-book`: 1
- `template:savvypro`: 1
- `template:digital-skills-classes`: 1
- `template:savvypro-digital-skills-certification`: 1
- `template:pay-for-savvypro-digital-skills-certification`: 1
- `template:savvypro-refund-policy`: 1
- `template:refund-policy`: 1
- `template:privacy-policy`: 1
- `template:appointment`: 1
- `stub`: 1
- `template:coaching-program-detail`: 1
- `template:savvypro-home`: 1
- `template:home`: 1
- `template:getting-started-page`: 1
- `template:learn-digital-skills`: 1
- `template:grow-my-business`: 1
- `template:build-your-expert-business`: 1
- `template:business-solutions`: 1
- `template:terms-and-conditions`: 1
- `template:learning-with-a-coach`: 1
## 2. Feature requirements

| Req | Feature | Implementation location | Test case | Status |
|---|---|---|---|---|
| F-01 | CMS builder pages | `src/components/templates/TemplatePage.tsx`, `src/lib/content.ts` | render each template | IMPLEMENTED |
| F-02 | Header/nav | `src/components/layout/Header.tsx`, `SiteHeader.tsx` | crawl + visual compare | IMPLEMENTED |
| F-03 | Footer | `src/components/layout/Footer.tsx` | crawl + visual compare | IMPLEMENTED |
| F-04 | Home + path picker | `TemplatePage slug="home"`, `src/content/home.json` | crawl `/` | IMPLEMENTED |
| F-05 | Home variants | 5 routes | crawl | IMPLEMENTED |
| F-06 | Path landings | 6 routes | crawl | IMPLEMENTED |
| F-07 | Login | `src/components/auth/LoginForm.tsx`, `RefAuthForm.tsx` | auth journey | PARTIAL (no live Firebase) |
| F-08 | Signup | `SignupForm.tsx` | auth journey | PARTIAL |
| F-09 | Email verification | `(auth)/verify`, `api/auth/session` | verify journey | PARTIAL |
| F-10 | Password recovery | `(auth)/reset-password` | reset journey | IMPLEMENTED |
| F-11 | Logout | `api/auth/logout` | logout journey | IMPLEMENTED |
| F-12 | Profile/account | `AccountSettings.tsx`, `/user` | account journey | PARTIAL |
| F-13 | Roles | `admin-guard.ts` | admin journey | PARTIAL |
| F-14 | Catalog | `src/lib/catalog.ts`, `/courses`, `/all-products` | catalog journey | IMPLEMENTED |
| F-15 | Course detail | `CourseDetail.tsx` | crawl + detail journey | IMPLEMENTED |
| F-16 | Curriculum | `src/content/courses.json`, `src/lib/content.ts` | curriculum render | IMPLEMENTED |
| F-17 | Pricing | `src/lib/commerce.ts`, `getPrices` | price render | PARTIAL |
| F-18 | Enrollment | `api/enrollments`, `learning.ts` | enroll journey | PARTIAL |
| F-19 | Watch / lesson player | `LessonPlayer.tsx`, `/dashboard/course/.../lesson/...` | reader test plan | **PARTIAL** |
| F-20 | Progress / resume | `api/progress`, `learning.ts` | progress test | IMPLEMENTED |
| F-21 | Sequential unlock | — | — | **MISSING** |
| F-22 | Certificates | `api/certificates`, `/certificate/[slug]` | cert journey | IMPLEMENTED |
| F-23 | Books catalog | `/books`, `books.json` | crawl | PARTIAL |
| F-24 | Book detail | `/book/[slug]` | crawl | IMPLEMENTED |
| F-25 | Book reader | `/read/[slug]` | reader test plan | **PARTIAL** |
| F-26 | Library | `/dashboard/library`, `/video-library`, `/audio-library` | crawl | PARTIAL |
| F-27 | Search/filter/sort | `src/lib/catalog.ts` | catalog journey | IMPLEMENTED |
| F-28 | Cart | `api/cart`, `CartPanel.tsx` | cart journey | IMPLEMENTED |
| F-29 | Checkout | `api/checkout/session`, `/checkout` | checkout journey | PARTIAL (placeholder keys) |
| F-30 | Payment gateways | `src/lib/stripe.ts`, `api/webhooks/stripe` | webhook test | IMPLEMENTED (Stripe) |
| F-31 | Multi-currency | `src/lib/commerce.ts` | — | PARTIAL |
| F-32 | Orders / receipts | `api/orders`, `/dashboard/orders` | order journey | IMPLEMENTED |
| F-33 | Coupons | `api/coupons/validate` | coupon test | IMPLEMENTED |
| F-34 | Upsells/downsells | — | — | **MISSING** |
| F-35 | Memberships | `api/memberships/*`, `/membership` | membership journey | PARTIAL |
| F-36 | Access gating | `src/lib/access.ts`, `api/access/*` | gate test | IMPLEMENTED |
| F-37 | Community | `api/community/*`, `GroupFeed.tsx` | community journey | IMPLEMENTED |
| F-38 | Blog | `src/content/blog.json`, `BlogGrid.tsx` | crawl | IMPLEMENTED |
| F-39 | Lead magnets | `LeadCaptureForm.tsx`, `api/forms/submit` | form test | IMPLEMENTED |
| F-40 | Appointments | `api/appointments`, `BookingForm.tsx` | booking test | IMPLEMENTED |
| F-41 | Webinars | `api/webinars`, `WebinarRegistrationForm.tsx` | webinar test | IMPLEMENTED |
| F-42 | AI assistant | `api/ai/chat`, `ChatPanel.tsx` | ai-provider test | IMPLEMENTED |
| F-43 | Notifications | `/dashboard` (partial) | — | PARTIAL |
| F-44 | Gamification | — | — | **MISSING** |
| F-45 | Admin / CMS | `src/components/admin/*`, `/admin/*` | admin journey | PARTIAL |
| F-46 | Campaigns / automation | `src/lib/email.ts` (outbox) | — | PARTIAL |
| F-47 | Affiliate / B2B | — | — | **MISSING** |
| F-48 | Private chat | — | — | **MISSING** |
| F-49 | Help center | — | — | **MISSING** |
| F-50 | Mobile apps page | route | crawl | IMPLEMENTED |
| F-51 | SEO | `src/lib/seo.ts`, `page-metadata.ts` | SEO audit | PARTIAL |
| F-52 | Tracking | — | — | INTENTIONAL-DIFF |
| F-53 | Copy protection | — | — | INTENTIONAL-DIFF |
| F-54 | Media gallery | `src/lib/media.ts`, `api/media` | upload test | IMPLEMENTED |
| F-55 | Video hosting | `src/styles/media-player.css` | — | PARTIAL |

## 3. Interaction requirements

All 65 interactions from `INTERACTION_SPECIFICATION.md` (I-01 … I-65) map to the
features above. The reader interactions I-31 … I-44 map to F-19/F-25 and are verified by
`READER_ENGINE_TEST_PLAN.md` (Phase 7). I-44 (bookmark) is **NOT-EVIDENCED** and has no
requirement. Checkout I-25 … I-30 map to F-28/F-29/F-30/F-35.

## 4. Asset requirements

| Req | Asset | Location | Status |
|---|---|---|---|
| A-01 | Main stylesheet behaviour | `VISUAL_SPECIFICATION.md` §1–§9 | PARTIAL (Tailwind equivalents) |
| A-02 | Figtree font | `src/app/globals.css` / public fonts | IMPLEMENTED |
| A-03 | Hero background | `_reference/.../cmudt09dn0z9001z70criap71.png` | NOT USED |
| A-04 | Testimonial photos (6) | `_reference/.../cmln*.{jpeg,jpg,png}` | NOT USED |
| A-05 | Logo | `_reference/.../cm3qshamt05lluk8z4ls51ebt.png` | NOT USED |
| A-06 | Favicon | missing from archive | BLOCKED |
| A-07 | Icon set | Lucide (replaces Font Awesome 6) | IMPLEMENTED |
| A-08 | Watch/reader chunks | behaviour source | PARTIAL |
| A-09 | Course/product covers | not in archive | BLOCKED |

## 5. Visual requirements

| Req | Element | Reference | lena | Status |
|---|---|---|---|---|
| V-01 | Palette | `#6662ff`/`#00a3ff`/`#ff007a`/`#101b2f` | Lena teal | **MISSING** |
| V-02 | Hero geometry | 100 px, bg image, H1 50 px | Tailwind | **MISSING** |
| V-03 | Section bands | `#d9d9d9`/`#101b2f`/`#122637` | Tailwind | **MISSING** |
| V-04 | Cards | radius 10 px, white, `#16243e` panel | Tailwind | PARTIAL |
| V-05 | Header | 75 px sticky blur | `Header.tsx` | PARTIAL |
| V-06 | Footer | builder section copy | `Footer.tsx` | PARTIAL |
| V-07 | Buttons | `#00a3ff` radius 5 px; `#ff007a` pill | Tailwind | PARTIAL |
| V-08 | Reader layout | watch sidebar/top menu | none | **MISSING** |
| V-09 | Typography | Figtree/Poppins, hero 50 px | Tailwind | PARTIAL |

## 6. Implementation roadmap (dependency order)

| # | Workstream | Depends on | Deliverable |
|---|---|---|---|
| 1 | Application foundation | — | Next.js shell, TS, Tailwind, routing (DONE) |
| 2 | Global design system | 1 | tokens.css from reference palette, typography, components (TODO) |
| 3 | Shared components | 2 | Header, Footer, Button, Card, Form, Modal, Tabs, Accordion |
| 4 | Navigation and routing | 3 | header/footer, redirects, breadcrumbs |
| 5 | Public pages | 3,4 | home, landings, catalog, legal, lead magnets |
| 6 | Authentication | 3,4 | login/signup/verify/reset, session |
| 7 | User dashboard | 6 | dashboard, profile, settings |
| 8 | Library / discovery | 5 | books, catalog, search |
| 9 | Book detail pages | 8 | `/book/[slug]` |
| 10 | **Reading engine** | 6,8 | watch layout, players, progress |
| 11 | Account / settings | 6 | profile, password, email |
| 12 | Payments / subscriptions | 6 | checkout, Stripe, memberships |
| 13 | Supporting features | 5 | community, appointments, webinars, AI, blog |
| 14 | Responsive behaviour | 3,5,10 | breakpoints per template |
| 15 | SEO and metadata | 5 | per-route meta, JSON-LD, sitemap, robots |
| 16 | Accessibility | 3,5 | axe, keyboard, focus, labels |
| 17 | Testing and optimisation | all | unit, integration, e2e, visual regression |

## 7. Verification method summary

| Requirement class | Method | Report |
|---|---|---|
| Pages | crawl 181 URLs, status + title + description | `FUNCTIONAL_TEST_REPORT.md` |
| Features | unit/integration + journey tests | `FUNCTIONAL_TEST_REPORT.md` |
| Interactions | journey tests + manual click-through | `FUNCTIONAL_TEST_REPORT.md` |
| Reader | dedicated acceptance tests | `READER_ENGINE_TEST_PLAN.md` |
| Visual | layout-compare at 5 breakpoints vs reference | `VISUAL_REGRESSION_REPORT.md` |
| SEO | rendered HTML head inspection | `SEO_AUDIT.md` |
| Quality | axe + Lighthouse + tsc/build | `QUALITY_AUDIT.md` |
