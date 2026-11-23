# REFERENCE_INVENTORY.md — SavvyPro reference discovery (Phase 1)

Source of truth: `_reference/` (read-only). Method: parsed `_reference/sitemap.xml`
(181 URLs), parsed all 193 captured HTML pages in
`_reference/site/www.savvypro.org/*.html` (title, meta description, canonical, OG,
Twitter, JSON-LD, robots, H1–H3, forms, buttons, inputs, selects, iframes, links,
images), and extracted the full route-pattern list from
`_next/static/6d3b62336dc78e146fa209e0bc87305a3d24e1da/_buildManifest.js` (668 patterns).

Extraction script: `scratch/extract-reference.mjs`; mapping script:
`scratch/gen-inventory.mjs`; raw data: `scratch/reference-pages.json`.

> Note on capture filenames: captures are flattened and sometimes shortened or
> variant (`course-detail-audiobook-zero-to-hero-10199.html` for the sitemap slug
> `audiobook-zero-to-hero-social-media-manager/10199`). Mapping below is exact where
> possible, otherwise fuzzy by path prefix or course id. Five sitemap URLs have **no**
> capture at all (see Table B).

## 0. Summary

| Metric | Count |
|---|---:|
| Sitemap URLs | 181 |
| Captured HTML pages | 193 |
| Captures with `<title>` | 193 |
| Captures with meta description | 70 |
| Captures with canonical | 22 |
| Captures with JSON-LD | 28 |
| Captures with `<form>` | 3 (login, signin, signup) |
| Captures with `<button>` | 184 |
| Captures with `<input>` | 9 |
| Reference route patterns (full platform) | 668 |
| Sitemap URLs mapped exactly | 159 |
| Sitemap URLs mapped fuzzily (variant slug) | 17 |
| Sitemap URLs with no capture | 5 |
| Captures not in the sitemap (variants/duplicates) | 18 |

### A. Captured-page inventory (193 files)

| ID | Reference route | Source file | Title | Meta desc | Canonical | JSON-LD | Interactions |
|---|---|---|---|---|---|---|---|
| C001 | `/101-digital-skills-pdf-download` | `101-digital-skills-pdf-download.html` | 101 Digital Skills PDF Download | no | no | no | buttons:1 |
| C002 | `/3keys-to-getting-more-customers` | `3keys-to-getting-more-customers.html` | 3 Keys to Getting More Customers Signup | no | no | no | buttons:1 |
| C003 | `/5-types-of-expert-businesses-you-can-launch` | `5-types-of-expert-businesses-you-can-launch.html` | 5 Types of Expert Businesses You Can Launch | no | no | no | buttons:5 iframes:1 · CLICK ON THE VIDEO TO PLAY / Enroll Now |
| C004 | `/7-step-whatspp-automation-system-setup` | `7-step-whatspp-automation-system-setup.html` | 7-Step Whatspp Automation System Setup | no | no | no | buttons:2 · YES, SEND ME THE GUIDE → |
| C005 | `/7-steps-to-better-sales-book` | `7-steps-to-better-sales-book.html` | 7 Steps to Better Sales Book | no | no | no | buttons:7 · K95 — Selar (all African countries) / $3.99 — Stripe (card/international) |
| C006 | `/7-sytem-whatsapp-automation-setup` | `7-sytem-whatsapp-automation-setup.html` | 7-Step WhatsApp Automation System Setup | no | no | no | buttons:3 · Send Me The Free Guide / Send Me The Free Guide → |
| C007 | `/blog/how-to-make-your-own-salary-part-2` | `7-ways-to-find-mentorship.html` | How to Make Your Own Salary PART 2 | yes | yes | yes | buttons:1 |
| C008 | `/about-us` | `about-us.html` | About Us | no | no | no | buttons:1 |
| C009 | `/all-products` | `all-products.html` | All products | no | no | no | buttons:1 inputs:1 |
| C010 | `/appointment` | `appointment.html` | Book an Appointment – Schedule Your Session Online | yes | no | no | iframes:1 |
| C011 | `/audio-details` | `audio-details.html` | Default audio watch page | no | no | no |  |
| C012 | `/audio-library` | `audio-library.html` | Default audio page | no | no | no |  |
| C013 | `/blog/1-page-sales-and-marketing-strategy` | `blog-1-page-sales-and-marketing-strategy.html` | 1 Page Sales and Marketing Strategy | yes | yes | yes | buttons:1 |
| C014 | `/blog/the-11-elements-behind-a-high-value-expert-brand` | `blog-11-elements-high-value-expert-brand.html` | The 11 Elements Behind a High-Value Expert Brand | yes | yes | yes | buttons:1 |
| C015 | `/blog/11-reasons-customers-dont-buy-and-how-to-fix-them-fast` | `blog-11-reasons-customers-dont-buy.html` | 11 Reasons Customers Don’t Buy & How to Fix Them Fast | yes | yes | yes | buttons:1 |
| C016 | `/blog/12-savvy-ways-to-use-whatsapp-for-marketing` | `blog-12-savvy-ways-whatsapp.html` | 💬 12 Savvy Ways to Use WhatsApp for Marketing | yes | yes | yes | buttons:1 |
| C017 | `/blog/14-types-of-clients-you-can-work-with-as-a-content-creator` | `blog-14-types-of-clients-content-creator.html` | 🎯 14 Types of Clients You Can Work With as a Content Creator | yes | yes | yes | buttons:1 |
| C018 | `/blog/17-proven-ways-to-make-your-brand-unmissable-online-even-on-a-tiny-budget` | `blog-17-proven-ways-brand-unmissable.html` | 17 Proven Ways to Make Your Brand Unmissable Online (Even on a Tiny Budget) | yes | yes | yes | buttons:1 |
| C019 | `/blog/17-ways-african-businesses-use-whatsapp-to-get-customers-with-real-examples` | `blog-17-ways-whatsapp.html` | 📱 17 Ways African Businesses Use WhatsApp to Get Customers (With Real Examples) | yes | yes | yes | buttons:1 |
| C020 | `/blog/5-types-of-expert-businesses-you-can-start` | `blog-5-types-of-expert-businesses.html` | 5 Types of Expert Businesses You Can Start | yes | yes | yes | buttons:1 |
| C021 | `/blog/7-daily-sales-and-marketing-actions` | `blog-7-daily-sales-and-marketing-actions.html` | 7 Daily Sales and Marketing Actions for Your Sales Team | no | no | no | buttons:5 · Eatting cookbook / Receipes cookbook |
| C022 | `/blog/99-online-gigs-you-can-start-right-now-african-edition` | `blog-99-online-gigs-african-edition.html` | 💼 99+ Online Gigs You Can Start Right Now (African Edition) | yes | yes | yes | buttons:1 |
| C023 | `/blog/are-linkedin-ads-really-the-cure-for-your-broke-ass-lead-problem` | `blog-are-linkedin-ads-lead-problem.html` | ARE LINKEDIN ADS REALLY THE CURE FOR YOUR BROKE-ASS LEAD PROBLEM? | yes | yes | yes | buttons:1 |
| C024 | `/blog/category/ceo-digital-strategies` | `blog-category-ceo-digital-strategies.html` | CEO Digital Strategies | yes | no | yes | buttons:1 |
| C025 | `/blog/category/digital-biz-ideas` | `blog-category-digital-biz-ideas.html` | Digital Biz Ideas | yes | no | yes | buttons:2 · Load More |
| C026 | `/blog/category/freelancer-listings` | `blog-category-freelancer-listings.html` | Freelancer Listings | yes | no | yes | buttons:1 |
| C027 | `/blog/category/growth-marketing` | `blog-category-growth-marketing.html` | Growth Marketing | yes | no | yes | buttons:1 |
| C028 | `/blog/category/personal-branding` | `blog-category-personal-branding.html` | Personal Branding | yes | no | yes | buttons:1 |
| C029 | `/blog/ceo-mistakes-in-digital-growth-and-how-to-avoid-them` | `blog-ceo-mistakes.html` | CEO Mistakes in Digital Growth (and How to Avoid Them) | yes | yes | yes | buttons:1 |
| C030 | `/blog/freebies` | `blog-freebies.html` | Freebies | no | no | no | buttons:10 · Enroll Now / Enroll Now |
| C031 | `/blog/learn-content-creation-skills` | `blog-learn-content-creation-skills.html` | Learn Content Creation Skills | yes | yes | yes | buttons:1 |
| C032 | `/blog/learn-digital-marketing` | `blog-learn-digital-marketing.html` | Learn Digital Marketing | yes | yes | yes | buttons:1 |
| C033 | `/blog/marketing-budget-recommendations-global-edition` | `blog-marketing-budget-global-edition.html` | Marketing Budget Recommendations (Global Edition) | yes | yes | yes | buttons:1 |
| C034 | `/blog/marketing-budget-recommendations-zambia-edition` | `blog-marketing-budget-zambia.html` | Marketing Budget Recommendations (Zambia Edition) | yes | yes | yes | buttons:1 |
| C035 | `/blog/savvypro-mobile-apps` | `blog-savvypro-mobile-apps.html` | savvypro mobile apps | no | no | no | buttons:1 |
| C036 | `/blog/stop-losing-sales-to-unanswered-whatsapp-messages` | `blog-stop-losing-sales-whatsapp.html` | Stop Losing Sales to Unanswered WhatsApp Messages | yes | yes | yes | buttons:1 |
| C037 | `/blog/susan-lumba-mwenda` | `blog-susan-lumba-mwenda.html` | Susan Lumba Mwenda | yes | yes | yes | buttons:1 |
| C038 | `/blog/testkcpayment` | `blog-testkcpayment.html` | TestKCPayment | no | no | no | buttons:1 |
| C039 | `/blog/why-you-avoid-creating-content` | `blog-why-you-avoid-creating-content.html` | 👀 WHY YOU AVOID CREATING CONTENT | yes | yes | yes | buttons:1 |
| C040 | `/blog` | `blog.html` | Tips & Strategies for Online Course Creators | yes | no | no | buttons:2 inputs:1 |
| C041 | `/books-stripe-payment` | `books-stripe-payment.html` | Books Stripe Payment | no | no | no | buttons:1 |
| C042 | `/books` | `books.html` | Books | no | no | no | buttons:22 · Read Online Free / Listen Online Free |
| C043 | `/botpenguin-images` | `botpenguin-images.html` | Botpenguin Images | no | no | no | buttons:1 |
| C044 | `/build-your-expert-business` | `build-your-expert-business.html` | Build Your Expert Business | no | no | no | buttons:17 · Read a Free Expert Book / Start a Free Expert Course |
| C045 | `/business-solutions` | `business-solutions.html` | Business Solutions | no | no | no | buttons:13 · Book a Diagnosis - K7,500 [$370] / Read the Free CEO Guide |
| C046 | `/ccp-pdf-program` | `ccp-pdf-program.html` | CCP PDF PROGRAM | no | no | no | buttons:1 |
| C047 | `/ccs-program-outline-download` | `ccs-program-outline-download.html` | CCS Program Signup to Download | no | no | no | buttons:1 |
| C048 | `/ccs-testimonials` | `ccs-testimonials.html` | CCS Testimonials | no | no | no | buttons:1 |
| C049 | `/ccs-vsl1` | `ccs-vsl1.html` | Content Creation School | no | no | no | buttons:9 · ENROLL HERE / ENROLL HERE |
| C050 | `/ceo-digital-strategy` | `ceo-digital-strategy.html` | CEO Digital Strategy | no | no | no | buttons:2 · Start With The CEO Digital Strategy Checklist |
| C051 | `/chatbot-test-page` | `chatbot-test-page.html` | Chatbot Test Page | no | no | no | buttons:1 |
| C052 | `/choose-your-path` | `choose-your-path.html` | Choose Your Path | no | no | no | buttons:4 · More Info / More Info |
| C053 | `/coaching-program-detail` | `coaching-program-detail.html` | Default coaching program detail page | no | no | no | buttons:1 |
| C054 | `/community/4943` | `community-4943.html` | Digital Skills Bundle Forum | no | no | no | buttons:3 inputs:1 |
| C055 | `/community/4944` | `community-4944.html` | Digital Skills Bundle Forum | no | no | no | buttons:3 inputs:1 |
| C056 | `/community/650` | `community-650.html` | VIP | yes | no | no | buttons:1 |
| C057 | `/community/834` | `community-834.html` | Savvypro Starter Chatgroup | no | no | no | buttons:5 inputs:1 |
| C058 | `/community/853` | `community-853.html` | Content Creation School Chatgroup | yes | no | no | buttons:1 |
| C059 | `/community-detail` | `community-detail.html` | Community detail | no | no | no | buttons:1 |
| C060 | `/contact-us` | `contact-us.html` | Contact Us | no | no | no | buttons:2 · Chat on WhatsApp |
| C061 | `/content-creation-school-main` | `content-creation-school-main.html` | Savvypro Digital Skills Class | no | no | no | buttons:12 · Join March 2026 Intake / Join The March 2026 Intake |
| C062 | `/content-creation-school` | `content-creation-school.html` | Home | no | no | no | buttons:10 · Join The Next Intake / Inquire on WhatsApp |
| C063 | `/contest` | `contest.html` | Contest | no | no | no | buttons:1 |
| C064 | `/course-detail/1-year-content-plan-3-days/41281` | `course-detail-1-year-content-plan-3-days-41281.html` | 1 Year Content Plan in 3 Days | yes | no | no | buttons:3 · Share / Enroll now |
| C065 | `/course-detail/audiobook-infopreneur-copy-1792213073560/49794` | `course-detail-audiobook-infopreneur-copy-1792213073560-49794.html` | Infopreneur - Free Audiobook | no | no | no | buttons:3 · Share / Enroll now |
| C066 | `/course-detail/audiobook-social-media-content-creation/12514` | `course-detail-audiobook-social-media-content-creation-12514.html` | Audiobook - Social Media Content Creation | yes | no | no | buttons:3 · Share / Enroll now |
| C067 | `/course-detail/audiobook-social-media-content-creation-copy-1792214327806/49797` | `course-detail-audiobook-social-media-content-creation-copy-1792214327806-49797.html` | Free Audiobook - Social Media Content Creation | yes | no | no | buttons:3 · Share / Enroll now |
| C068 | `/course-detail/audiobook-zero-to-hero/10199` | `course-detail-audiobook-zero-to-hero-10199.html` | Audiobook - Zero to Hero Social Media Manager | yes | no | no | buttons:3 · Share / Enroll now |
| C069 | `/course-detail/audiobook-zero-to-hero-copy-1792212437299/49792` | `course-detail-audiobook-zero-to-hero-copy-1792212437299-49792.html` | Free Ebook - Zero to Hero Social Media Manager | yes | no | no | buttons:3 · Share / Enroll now |
| C070 | `/course-detail/content-creation-school-2026/36467` | `course-detail-content-creation-school-2026-36467.html` | Content Creation School 2026 | yes | no | no | buttons:3 · Share / Enroll now |
| C071 | `/course-detail/content-creation-school-2026-copy-1776429703034/41634` | `course-detail-content-creation-school-2026-copy-1776429703034-41634.html` | Savvypro Digital Skills Certification 2026 | yes | no | no | buttons:3 · Share / Enroll now |
| C072 | `/course-detail/content-creation-school-2026-copy-1790672869460/49068` | `course-detail-content-creation-school-2026-copy-1790672869460-49068.html` | CCS Free Program | yes | no | no | buttons:3 · Share / Enroll now |
| C073 | `/course-detail/content-creation-school-2026-copy-1790673216325/49070` | `course-detail-content-creation-school-2026-copy-1790673216325-49070.html` | Content Creation School | yes | no | no | buttons:3 · Share / Enroll now |
| C074 | `/course-detail/content-creation-school-2026-tutor-1790673216325/49070` | `course-detail-content-creation-school-2026-tutor-1790673216325-49070.html` | Content Creation School | yes | no | no | buttons:3 · Share / Enroll now |
| C075 | `/course-detail/content-creation-school/2026` | `course-detail-content-creation-school-2026.html` | Content Creation School 2026 | yes | no | no | buttons:3 · Share / Enroll now |
| C076 | `/course-detail/content-creation-school/7107` | `course-detail-content-creation-school-7107.html` | Content Creation Strategy | yes | no | no | buttons:3 · Share / Enroll now |
| C077 | `/course-detail/content-creation-school` | `course-detail-content-creation-school.html` | Content Creation Strategy | yes | no | no | buttons:3 · Share / Enroll now |
| C078 | `/course-detail/copywriting-crash-course/23197` | `course-detail-copywriting-crash-course-23197.html` | Words That Sell | yes | no | no | buttons:3 · Share / Enroll now |
| C079 | `/course-detail/copywriting-crash-course` | `course-detail-copywriting-crash-course.html` | Words That Sell | yes | no | no | buttons:3 · Share / Enroll now |
| C080 | `/course-detail/digital-marketing-conversion-mastery/18127` | `course-detail-digital-marketing-conversion-mastery-18127.html` | Digital Marketing - Conversion Mastery | no | no | no | buttons:3 · Share / Enroll now |
| C081 | `/course-detail/digital-marketing-conversion-mastery` | `course-detail-digital-marketing-conversion-mastery.html` | Digital Marketing - Conversion Mastery | no | no | no | buttons:3 · Share / Enroll now |
| C082 | `/course-detail/digital-skills-fasttrack/24115` | `course-detail-digital-skills-fasttrack-24115.html` | Digital Skills FastTrack | no | no | no | buttons:3 · Share / Enroll now |
| C083 | `/course-detail/digital-skills-fasttrack` | `course-detail-digital-skills-fasttrack.html` | Digital Skills FastTrack | no | no | no | buttons:3 · Share / Enroll now |
| C084 | `/course-detail/digital-tools/17996` | `course-detail-digital-tools-17996.html` | Digital Tools | no | no | no | buttons:3 · Share / Enroll now |
| C085 | `/course-detail/ebook-infoprenuer-roadmap-copy-1792213119365/49795` | `course-detail-ebook-infoprenuer-roadmap-copy-1792213119365-49795.html` | Free Ebook - Infoprenuer Roadmap | no | no | no | buttons:3 · Share / Enroll now |
| C086 | `/course-detail/ebook-social-media-content-creation-copy-1792214265244/49796` | `course-detail-ebook-social-media-content-creation-copy-1792214265244-49796.html` | Free Ebook - Social Media Content Creation | yes | no | no | buttons:3 · Share / Enroll now |
| C087 | `/course-detail/ebook-zero-to-hero/10317` | `course-detail-ebook-zero-to-hero-10317.html` | Ebook - Zero to Hero Social Media Manager | yes | no | no | buttons:3 · Share / Enroll now |
| C088 | `/course-detail/ebook-zero-to-hero-copy-1792212437299/49792` | `course-detail-ebook-zero-to-hero-copy-1792212437299-49792.html` | Free Ebook - Zero to Hero Social Media Manager | yes | no | no | buttons:3 · Share / Enroll now |
| C089 | `/course-detail/free-audiobook-autopilot-sales-system/49908` | `course-detail-free-audiobook-autopilot-sales-system-49908.html` | Free Audiobook - Autopilot Sales System | yes | no | no | buttons:3 · Share / Enroll now |
| C090 | `/course-detail/free-audiobook-how-to-create-sell-first-course/49906` | `course-detail-free-audiobook-how-to-create-sell-first-course-49906.html` | Free Audiobook - How to Create and Sell Your First Online Course | yes | no | no | buttons:3 · Share / Enroll now |
| C091 | `/course-detail/free-audiobook-social-media-paid-ads/49801` | `course-detail-free-audiobook-social-media-paid-ads-49801.html` | Free Audiobook - Social Media Paid Ads | yes | no | no | buttons:3 · Share / Enroll now |
| C092 | `/course-detail/free-audiobook-zero-to-hero/49793` | `course-detail-free-audiobook-zero-to-hero-49793.html` | Free Audiobook - Zero to Hero Social Media Manager | yes | no | no | buttons:3 · Share / Enroll now |
| C093 | `/course-detail/how-to-create-sell-first-course/49870` | `course-detail-how-to-create-sell-first-course-49870.html` | Free Ebook - How to Create and Sell Your First Online Course | yes | no | no | buttons:3 · Share / Enroll now |
| C094 | `/course-detail/infopreneur-audiobook/3986` | `course-detail-infopreneur-audiobook-3986.html` | Infopreneur - Audiobook | no | no | no | buttons:3 · Share / Enroll now |
| C095 | `/course-detail/infopreneur-audiobook-copy-1792213073560/49794` | `course-detail-infopreneur-audiobook-copy-1792213073560-49794.html` | Infopreneur - Free Audiobook | no | no | no | buttons:3 · Share / Enroll now |
| C096 | `/course-detail/infopreneur-roadmap-ebook` | `course-detail-infopreneur-roadmap-ebook.html` | Ebook - Infoprenuer Roadmap | no | no | no | buttons:3 · Share / Enroll now |
| C097 | `/course-detail/infoprenuer-how-to-make-money/4885` | `course-detail-infoprenuer-how-to-make-money-4885.html` | Create and Sell Courses Infoprenuer:- How to Make Money from Your Passion, Knowledge and Experience | no | no | no | buttons:3 · Share / Enroll now |
| C098 | `/course-detail/infoprenuer-roadmap-ebook/3982` | `course-detail-infoprenuer-roadmap-ebook-3982.html` | Ebook - Infoprenuer Roadmap | no | no | no | buttons:3 · Share / Enroll now |
| C099 | `/course-detail/infoprenuer-roadmap-ebook-copy-1792213119365/49795` | `course-detail-infoprenuer-roadmap-ebook-copy-1792213119365-49795.html` | Free Ebook - Infoprenuer Roadmap | no | no | no | buttons:3 · Share / Enroll now |
| C100 | `/course-detail/manage-and-grow-your-business/42538` | `course-detail-manage-and-grow-your-business-42538.html` | Manage and Grow Your Business | yes | no | no | buttons:3 · Share / Enroll now |
| C101 | `/course-detail/manage-and-grow-your-business` | `course-detail-manage-and-grow-your-business.html` | Manage and Grow Your Business | yes | no | no | buttons:3 · Share / Enroll now |
| C102 | `/course-detail/social-media-content-creation-ebook/3995` | `course-detail-social-media-content-creation-ebook-3995.html` | Ebook - Social Media Content Creation | yes | no | no | buttons:3 · Share / Enroll now |
| C103 | `/course-detail/social-media-content-creation-ebook-copy-1792214265244/49796` | `course-detail-social-media-content-creation-ebook-copy-1792214265244-49796.html` | Free Ebook - Social Media Content Creation | yes | no | no | buttons:3 · Share / Enroll now |
| C104 | `/course-detail/start-small-think-big/49186` | `course-detail-start-small-think-big-49186.html` | Start Small.Think Big | yes | no | no | buttons:3 · Share / Enroll now |
| C105 | `/course-detail/start-where-you-are-audiobook/49791` | `course-detail-start-where-you-are-audiobook-49791.html` | Start Where You Are - Audiobook | yes | no | no | buttons:3 · Share / Enroll now |
| C106 | `/course-detail/start-where-you-are-audiobook-copy-1792925319820/50151` | `course-detail-start-where-you-are-audiobook-copy-1792925319820-50151.html` | Start Where You Are - Free Audiobook | yes | no | no | buttons:3 · Share / Enroll now |
| C107 | `/course-detail/visibility-course/40331` | `course-detail-visibility-course-40331.html` | Visbility Course: Why You Are Invisible and How to Change It | no | no | no | buttons:3 · Share / Enroll now |
| C108 | `/courses` | `courses.html` | Courses | no | no | no | buttons:5 inputs:8 |
| C109 | `/digital-entreprenuership-program` | `digital-entreprenuership-program.html` | Digital Entreprenuership PROGRAM | no | no | no |  |
| C110 | `/digital-savvypro` | `digital-savvypro.html` | Content Creation School Zambia \| Learn Digital Skills, Freelancing & Online Marketing in 30 Days | yes | no | no | buttons:12 · Join April 2026 Intake / Join The April 2026 Intake |
| C111 | `/digital-skills-and-tools-to-build-your-business-signup` | `digital-skills-and-tools-to-build-your-business-signup.html` | Digital Skills and Tools to Build Your Business Signup | no | no | no | buttons:1 |
| C112 | `/digital-skills-class` | `digital-skills-class.html` | Savvypro LP1 | no | no | no | buttons:15 · Already a Member? SIGN IN / 12,000+ Community Members |
| C113 | `/digital-skills-classes` | `digital-skills-classes.html` | Content Creation School Zambia | no | no | no | buttons:12 · Choose Your Access Mode / Student Login |
| C114 | `/ebooks` | `ebooks.html` | Ebooks | no | no | no | buttons:1 |
| C115 | `/enroll-in-digital-ntreprenuership-academy` | `enroll-in-digital-ntreprenuership-academy.html` | Enroll in Digital Entrepreneurship ACADEMY | no | no | no | buttons:5 · ENROLL NOW / JOIN NOW |
| C116 | `/for-businesses` | `for-businesses.html` | For Businesses | no | no | no | buttons:17 · Get Started / Digital Marketing Strategy Creation |
| C117 | `/free` | `free.html` | Free | no | no | no | buttons:1 |
| C118 | `/freelancer-bundle` | `freelancer-bundle.html` | Freelancer Bundle | no | no | no | buttons:10 · BUY HERE / BUY HERE |
| C119 | `/freelancer-connect` | `freelancer-connect.html` | Freelancer Connect | yes | no | no | buttons:6 iframes:1 · Get the Ticket / Watch the treaser / Learn More |
| C120 | `/freelancer-fasttrack-bundle` | `freelancer-fasttrack-bundle.html` | Freelancer FastTrack Bundle | yes | no | no | buttons:1 iframes:1 · Learn More |
| C121 | `/freelancer-webinar` | `freelancer-webinar.html` | Freelancer Webinar | no | no | no | buttons:2 iframes:1 · Start Here |
| C122 | `/freelancers` | `freelancers.html` | Freelancers | no | no | no | buttons:3 · Find a Freelancer / Apply for Freelancing Jobs |
| C123 | `/freelancing-free-tips` | `freelancing-free-tips.html` | Freelancing FREE TIPS | yes | no | no | iframes:1 |
| C124 | `/freelancing-tips-signup` | `freelancing-tips-signup.html` | Freelancing Tips Signup | no | no | no | buttons:1 |
| C125 | `/getting-started-page` | `getting-started-page.html` | Getting Started Page | no | no | no | buttons:17 · Read a Free Beginner Book / Start a Free Beginner Course |
| C126 | `/groups` | `groups.html` | Savvypro Business Academy | no | no | no | buttons:38 · What is included? / Digital Marketing Strategy Creation |
| C127 | `/grow-my-business` | `grow-my-business.html` | Grow My Business | no | no | no | buttons:17 · Read a Free Growth Book / Start a Free Growth Course |
| C128 | `/home` | `home.html` | Savvypro | no | no | no | buttons:9 · Start a Free Class / Explore CEO Digital Strategies |
| C129 | `/how-to-make-your-own-salary-part-2` | `how-to-make-your-own-salary-part-2.html` | Susan Lumba Mwenda | yes | no | yes | buttons:1 |
| C130 | `/blog/7-ways-to-find-mentorship` | `how-to-make-your-own-salary-part-3.html` | 7 Ways to Find Mentorship | yes | yes | yes | buttons:1 |
| C131 | `/` | `index.html` | Savvypro | no | no | no | buttons:9 · Start a Free Class / Explore CEO Digital Strategies |
| C132 | `/infopreneur-roadmap-book` | `infopreneur-roadmap-book.html` | Infopreneur Roadmap Book | no | no | no | buttons:17 · Buy Now / Buy Now |
| C133 | `/inner-circle` | `inner-circle.html` | Inner Circle | no | no | no | buttons:1 |
| C134 | `/join-our-mailing-list` | `join-our-mailing-list.html` | Join Our Mailing List | no | no | no | buttons:1 |
| C135 | `/kcpay-redirect` | `kcpay-redirect.html` | KCPAY - Redirect URL | no | no | no |  |
| C136 | `/kcpay-registration-success` | `kcpay-registration-success.html` | KCPAY Registration Success | no | no | no | buttons:3 · Login / Chat on Whatsapp |
| C137 | `/kinsumo-test` | `kinsumo-test.html` | Kinsumo Test | no | no | no | buttons:1 |
| C138 | `/launch-your-expert-business-bootcamp` | `launch-your-expert-business-bootcamp.html` | Launch Your Expert Business Bootcamp | no | no | no | buttons:6 · ENROLL NOW / APPLY FOR THE EXECUTIVE RETAINER → |
| C139 | `/learn-digital-skills` | `learn-digital-skills.html` | Learn Digital Skills | no | no | no | buttons:17 · Read a Free Skills Book / Start a Free Skills Course |
| C140 | `/learn-with-expert-guidance` | `learn-with-expert-guidance.html` | Learn With Expert Guidance | no | no | no | buttons:7 · Explore Guided Offers / Enroll |
| C141 | `/learning-hub` | `learning-hub.html` | Learning Hub | no | no | no | buttons:13 · Create Free Account / See All The Courses |
| C142 | `/learning-with-a-coach` | `learning-with-a-coach.html` | Learning With a Coach | no | no | no | buttons:7 · Explore Guided Offers / Enroll |
| C143 | `/login` | `login.html` | Login | no | no | no | buttons:2 forms:1 inputs:2 · Signin |
| C144 | `/magnetic-personal-branding` | `magnetic-personal-branding.html` | Magnetic Personal Branding | no | no | no | buttons:3 · Download the Magnetic Brand Checklist / Button Name |
| C145 | `/blog/how-to-make-your-own-salary-part-3` | `making-your-own-salary-stay-home-mums.html` | How to Make Your Own Salary Part 3 | yes | yes | yes | buttons:1 |
| C146 | `/marketing-software` | `marketing-software.html` | Marketing Software | no | no | no | buttons:1 |
| C147 | `/membership` | `membership.html` | Membership Plans & Features – Join & Become a Member | yes | no | no | buttons:8 iframes:1 · Choose plan / Choose plan / Choose plan |
| C148 | `/microgigs` | `microgigs.html` | Microgigs | no | no | no | buttons:3 · Find a Freelancer / Apply for Freelancing Jobs |
| C149 | `/mini-courses` | `mini-courses.html` | Mini Courses | no | no | no | buttons:40 · Enroll Now - ZMW 550 / Enroll with Stripe - $21 |
| C150 | `/offers` | `offers.html` | Payments | no | no | no | buttons:10 · Airtel Money / MTN Mobile Money / WorldRemit |
| C151 | `/pabbly-form-test` | `pabbly-form-test.html` | Pabbly Form Test | no | no | no | buttons:1 |
| C152 | `/pay-for-savvypro-digital-skills-certification` | `pay-for-savvypro-digital-skills-certification.html` | Pay for Savvypro Digital Skills Certification | no | no | no | buttons:4 · Pay K500 — via Selar / Pay $25 Using Stripe |
| C153 | `/payforcontentcreationschool` | `payforcontentcreationschool.html` | Pay for Content Creation School | no | no | no | buttons:4 · Pay K1,500 Online Via Selar / Pay $75 Using Stripe |
| C154 | `/payments` | `payments.html` | Join Our Mailing List | no | no | no | buttons:1 |
| C155 | `/pdf-download-file-7-step-whatsapp-automation` | `pdf-download-file-7-step-whatsapp-automation.html` | PDF Download FILE - 7 STEP WHATSAPP AUTOMATION | no | no | no | buttons:1 |
| C156 | `/pdf-file-101-digital-skills` | `pdf-file-101-digital-skills.html` | PDF File - 101 Digital Skills | no | no | no | buttons:1 iframes:1 |
| C157 | `/privacy-policy` | `privacy-policy.html` | Privacy Policy | yes | no | no | iframes:1 |
| C158 | `/private-1-on-1-consultation` | `private-1-on-1-consultation.html` | Private 1-on-1 Consultation | no | no | no | buttons:1 |
| C159 | `/refund-policy` | `refund-policy.html` | Refund Policy | no | no | no | buttons:1 |
| C160 | `/savvybot-ai-agent` | `savvybot-ai-agent.html` | Savvybot AI AGENT | no | no | no | buttons:1 |
| C161 | `/savvypro-digital-skills-certification` | `savvypro-digital-skills-certification.html` | Content Creation School Zambia | no | no | no | buttons:9 · Enroll now / Student Login |
| C162 | `/savvypro-digital-skills-class` | `savvypro-digital-skills-class.html` | Digital Skills Class | no | no | no | buttons:9 · ENROLL HERE / ENROLL HERE |
| C163 | `/savvypro-digital-skills-club` | `savvypro-digital-skills-club.html` | Savvypro Digital Skills Club | no | no | no | buttons:1 |
| C164 | `/savvypro-home` | `savvypro-home.html` | Savvypro Home | no | no | no | buttons:21 · Show Me Classes / See The Books |
| C165 | `/savvypro-lp1` | `savvypro-lp1.html` | CCS VSL1 | no | no | no | buttons:20 iframes:3 · ENROLL HERE / Video Number 1 |
| C166 | `/savvypro-main` | `savvypro-main.html` | Content Creation School Zambia | no | no | no | buttons:12 · Join July 2026 Intake / Join The July 2026 Intake |
| C167 | `/savvypro-privacy-policy` | `savvypro-privacy-policy.html` | Savvypro Privacy Policy | no | no | no | buttons:1 |
| C168 | `/savvypro-refund-policy` | `savvypro-refund-policy.html` | Savvypro Refund Policy | yes | no | no | iframes:1 |
| C169 | `/savvypro-terms-and-conditions` | `savvypro-terms-and-conditions.html` | Savvypro Terms and Conditions | no | no | no | buttons:1 |
| C170 | `/savvypro` | `savvypro.html` | Digital Savvypro Home | no | no | no | buttons:21 · Show Me Classes / See The Books |
| C171 | `/signin` | `signin.html` | Signin | no | no | no | buttons:2 forms:1 inputs:2 · Signin |
| C172 | `/signup-for-free-email-tips` | `signup-for-free-email-tips.html` | Beginner Free Tips Signup | no | no | no | buttons:1 |
| C173 | `/signup` | `signup.html` | Signup | no | no | no | buttons:2 forms:1 inputs:4 · Signup |
| C174 | `/social-media-content-creation-book` | `social-media-content-creation-book.html` | Social Media Content Creation BOOK | no | no | no | buttons:7 · BUY NOW / K95 — MTN/Airtel Mobile Money |
| C175 | `/social-media-strategy-book` | `social-media-strategy-book.html` | Social Media Strategy Book | no | no | no | buttons:7 · K95 — Selar (all African countries) / $3.99 — Stripe (card/international) |
| C176 | `/start-where-you-are-book` | `start-where-you-are-book.html` | Start Where You Are Book | no | no | no | buttons:7 · K95 — Selar (all African countries) / $3.99 — Stripe (card/international) |
| C177 | `/blog/making-your-own-salary-stay-home-mums` | `susan-lumba-mwenda-category-3870.html` | Making Your Own Salary - Stay Home Mums | yes | yes | yes | buttons:1 |
| C178 | `/susan-mwenda-mulongoti-consultant` | `susan-mwenda-mulongoti-consultant.html` | Susan MM | no | no | no | buttons:2 · Learn More |
| C179 | `/susan-mwenda-mulongoti` | `susan-mwenda-mulongoti.html` | Susan Mwenda Mulongoti | no | no | no | buttons:1 |
| C180 | `/terms-and-conditions` | `terms-and-conditions.html` | Terms & Conditions | yes | no | no | iframes:1 |
| C181 | `/testimonials` | `testimonials.html` | Testimonials | no | no | no | buttons:1 |
| C182 | `/testing-social-media-sharing-buttons-for-pages` | `testing-social-media-sharing-buttons-for-pages.html` | You Have Paid | no | no | no | buttons:1 |
| C183 | `/user` | `user.html` | User public profile page | no | no | no | buttons:1 |
| C184 | `/vacostcalculator` | `vacostcalculator.html` | VACostCalculator | no | no | no | buttons:1 |
| C185 | `/video-library` | `video-library.html` | Unpublished | no | no | no | buttons:1 · Go to home |
| C186 | `/visibility-tips-signup` | `visibility-tips-signup.html` | Visibility Tips Signup | no | no | no | buttons:1 |
| C187 | `/webinar-registration-freelancing` | `webinar-registration-freelancing.html` | Webinar Registration - Freelancing | no | no | no | buttons:1 |
| C188 | `/whatsapp-automation-toolkit` | `whatsapp-automation-toolkit.html` | WhatsApp Automation Toolkit | no | no | no | buttons:5 · 🔑 GET THE K250 KIT NOW → / 🔑 GET THE K250 KIT NOW → |
| C189 | `/whatsapp-marketing-for-smes` | `whatsapp-marketing-for-smes.html` | WhatsApp Marketing for SMEs | no | no | no | buttons:10 · Buy Now / K95 — Selar (all African countries) |
| C190 | `/win-a-book` | `win-a-book.html` | Win a Book | no | no | no | buttons:1 |
| C191 | `/words-that-sell-copywriting-secrets-that-make-customers-buy` | `words-that-sell-copywriting-secrets-that-make-customers-buy.html` | Words That Sell: Copywriting Secrets That Make Customers Buy | no | no | no | buttons:13 · Get Started Now / ENROLL NOW |
| C192 | `/you-have-paid` | `you-have-paid.html` | Testing social media sharing buttons for pages | no | no | no | buttons:1 |
| C193 | `/zero-to-hero-social-media-manager-book` | `zero-to-hero-social-media-manager-book.html` | Zero to Hero Social Media Manager BOOK | no | no | no | buttons:13 · BUY NOW / Buy Now / Buy Now |

### B. Sitemap URL → capture mapping (181 URLs)

| # | Sitemap URL | Mapped capture | Match quality |
|---|---|---|---|
| 1 | `https://www.savvypro.org/all-products/` | `all-products.html` | exact |
| 2 | `https://www.savvypro.org/blog/` | `blog.html` | exact |
| 3 | `https://www.savvypro.org/login/` | `login.html` | exact |
| 4 | `https://www.savvypro.org/signup/` | `signup.html` | exact |
| 5 | `https://www.savvypro.org/video-details/` | — | NONE |
| 6 | `https://www.savvypro.org/community-detail/` | `community-detail.html` | exact |
| 7 | `https://www.savvypro.org/signup-for-free-email-tips/` | `signup-for-free-email-tips.html` | exact |
| 8 | `https://www.savvypro.org/susan-mwenda-mulongoti-consultant/` | `susan-mwenda-mulongoti-consultant.html` | exact |
| 9 | `https://www.savvypro.org/enroll-in-digital-ntreprenuership-academy/` | `enroll-in-digital-ntreprenuership-academy.html` | exact |
| 10 | `https://www.savvypro.org/about-us/` | `about-us.html` | exact |
| 11 | `https://www.savvypro.org/testimonials/` | `testimonials.html` | exact |
| 12 | `https://www.savvypro.org/contact-us/` | `contact-us.html` | exact |
| 13 | `https://www.savvypro.org/digital-entreprenuership-program/` | `digital-entreprenuership-program.html` | exact |
| 14 | `https://www.savvypro.org/audio-details/` | `audio-details.html` | exact |
| 15 | `https://www.savvypro.org/video-library/` | `video-library.html` | exact |
| 16 | `https://www.savvypro.org/audio-library/` | `audio-library.html` | exact |
| 17 | `https://www.savvypro.org/savvypro-terms-and-conditions/` | `savvypro-terms-and-conditions.html` | exact |
| 18 | `https://www.savvypro.org/savvypro-privacy-policy/` | `savvypro-privacy-policy.html` | exact |
| 19 | `https://www.savvypro.org/for-businesses/` | `for-businesses.html` | exact |
| 20 | `https://www.savvypro.org/inner-circle/` | `inner-circle.html` | exact |
| 21 | `https://www.savvypro.org/private-1-on-1-consultation/` | `private-1-on-1-consultation.html` | exact |
| 22 | `https://www.savvypro.org/offers/` | `offers.html` | exact |
| 23 | `https://www.savvypro.org/7-daily-sales-and-marketing-actions-for-your-sales-team/` | — | NONE |
| 24 | `https://www.savvypro.org/mini-courses/` | `mini-courses.html` | exact |
| 25 | `https://www.savvypro.org/payments/` | `payments.html` | exact |
| 26 | `https://www.savvypro.org/books/` | `books.html` | exact |
| 27 | `https://www.savvypro.org/content-creation-school/` | `content-creation-school.html` | exact |
| 28 | `https://www.savvypro.org/ccs-vsl1/` | `ccs-vsl1.html` | exact |
| 29 | `https://www.savvypro.org/freebies/` | — | NONE |
| 30 | `https://www.savvypro.org/savvypro-mobile-apps/` | — | NONE |
| 31 | `https://www.savvypro.org/freelancers/` | `freelancers.html` | exact |
| 32 | `https://www.savvypro.org/testkcpayment/` | — | NONE |
| 33 | `https://www.savvypro.org/pabbly-form-test/` | `pabbly-form-test.html` | exact |
| 34 | `https://www.savvypro.org/vacostcalculator/` | `vacostcalculator.html` | exact |
| 35 | `https://www.savvypro.org/kcpay--redirect/` | `kcpay-redirect.html` | fuzzy (/kcpay-redirect) |
| 36 | `https://www.savvypro.org/kinsumo-test/` | `kinsumo-test.html` | exact |
| 37 | `https://www.savvypro.org/5-types-of-expert-businesses-you-can-launch/` | `5-types-of-expert-businesses-you-can-launch.html` | exact |
| 38 | `https://www.savvypro.org/join-our-mailing-list/` | `join-our-mailing-list.html` | exact |
| 39 | `https://www.savvypro.org/launch-your-expert-business-bootcamp/` | `launch-your-expert-business-bootcamp.html` | exact |
| 40 | `https://www.savvypro.org/testing-social-media-sharing-buttons-for-pages/` | `testing-social-media-sharing-buttons-for-pages.html` | exact |
| 41 | `https://www.savvypro.org/you-have-paid/` | `you-have-paid.html` | exact |
| 42 | `https://www.savvypro.org/botpenguin-images/` | `botpenguin-images.html` | exact |
| 43 | `https://www.savvypro.org/books-stripe-payment/` | `books-stripe-payment.html` | exact |
| 44 | `https://www.savvypro.org/zero-to-hero-social-media-manager-book/` | `zero-to-hero-social-media-manager-book.html` | exact |
| 45 | `https://www.savvypro.org/social-media-content-creation-book/` | `social-media-content-creation-book.html` | exact |
| 46 | `https://www.savvypro.org/kcpay-registration-success/` | `kcpay-registration-success.html` | exact |
| 47 | `https://www.savvypro.org/marketing-software/` | `marketing-software.html` | exact |
| 48 | `https://www.savvypro.org/free/` | `free.html` | exact |
| 49 | `https://www.savvypro.org/user/` | `user.html` | exact |
| 50 | `https://www.savvypro.org/payforcontentcreationschool/` | `payforcontentcreationschool.html` | exact |
| 51 | `https://www.savvypro.org/freelancer-bundle/` | `freelancer-bundle.html` | exact |
| 52 | `https://www.savvypro.org/groups/` | `groups.html` | exact |
| 53 | `https://www.savvypro.org/savvybot-ai-agent/` | `savvybot-ai-agent.html` | exact |
| 54 | `https://www.savvypro.org/win-a-book/` | `win-a-book.html` | exact |
| 55 | `https://www.savvypro.org/chatbot-test-page/` | `chatbot-test-page.html` | exact |
| 56 | `https://www.savvypro.org/ccs-testimonials/` | `ccs-testimonials.html` | exact |
| 57 | `https://www.savvypro.org/ccs-program-outline-download/` | `ccs-program-outline-download.html` | exact |
| 58 | `https://www.savvypro.org/ccp-pdf-program/` | `ccp-pdf-program.html` | exact |
| 59 | `https://www.savvypro.org/savvypro-lp1/` | `savvypro-lp1.html` | exact |
| 60 | `https://www.savvypro.org/infopreneur-roadmap-book/` | `infopreneur-roadmap-book.html` | exact |
| 61 | `https://www.savvypro.org/digital-skills-class/` | `digital-skills-class.html` | exact |
| 62 | `https://www.savvypro.org/3keys-to-getting-more-customers/` | `3keys-to-getting-more-customers.html` | exact |
| 63 | `https://www.savvypro.org/digital-skills-and-tools-to-build-your-business-signup/` | `digital-skills-and-tools-to-build-your-business-signup.html` | exact |
| 64 | `https://www.savvypro.org/choose-your-path/` | `choose-your-path.html` | exact |
| 65 | `https://www.savvypro.org/savvypro-digital-skills-class/` | `savvypro-digital-skills-class.html` | exact |
| 66 | `https://www.savvypro.org/freelancer-fasttrack-bundle` | `freelancer-fasttrack-bundle.html` | exact |
| 67 | `https://www.savvypro.org/freelancer-connect` | `freelancer-connect.html` | exact |
| 68 | `https://www.savvypro.org/microgigs/` | `microgigs.html` | exact |
| 69 | `https://www.savvypro.org/freelancer-webinar/` | `freelancer-webinar.html` | exact |
| 70 | `https://www.savvypro.org/webinar-registration-freelancing/` | `webinar-registration-freelancing.html` | exact |
| 71 | `https://www.savvypro.org/101-digital-skills-pdf-download/` | `101-digital-skills-pdf-download.html` | exact |
| 72 | `https://www.savvypro.org/susan-mwenda-mulongoti/` | `susan-mwenda-mulongoti.html` | exact |
| 73 | `https://www.savvypro.org/savvypro-digital-skills-club/` | `savvypro-digital-skills-club.html` | exact |
| 74 | `https://www.savvypro.org/pdf-file-101-digital-skills/` | `pdf-file-101-digital-skills.html` | exact |
| 75 | `https://www.savvypro.org/content-creation-school-main/` | `content-creation-school-main.html` | exact |
| 76 | `https://www.savvypro.org/digital-savvypro/` | `digital-savvypro.html` | exact |
| 77 | `https://www.savvypro.org/ebooks/` | `ebooks.html` | exact |
| 78 | `https://www.savvypro.org/freelancing-free-tips` | `freelancing-free-tips.html` | exact |
| 79 | `https://www.savvypro.org/freelancing-tips-signup/` | `freelancing-tips-signup.html` | exact |
| 80 | `https://www.savvypro.org/words-that-sell-copywriting-secrets-that-make-customers-buy/` | `words-that-sell-copywriting-secrets-that-make-customers-buy.html` | exact |
| 81 | `https://www.savvypro.org/savvypro-main/` | `savvypro-main.html` | exact |
| 82 | `https://www.savvypro.org/visibility-tips-signup/` | `visibility-tips-signup.html` | exact |
| 83 | `https://www.savvypro.org/signin/` | `signin.html` | exact |
| 84 | `https://www.savvypro.org/7-sytem-whatsapp-automation-setup/` | `7-sytem-whatsapp-automation-setup.html` | exact |
| 85 | `https://www.savvypro.org/courses/` | `courses.html` | exact |
| 86 | `https://www.savvypro.org/learning-hub/` | `learning-hub.html` | exact |
| 87 | `https://www.savvypro.org/magnetic-personal-branding/` | `magnetic-personal-branding.html` | exact |
| 88 | `https://www.savvypro.org/contest/` | `contest.html` | exact |
| 89 | `https://www.savvypro.org/ceo-digital-strategy/` | `ceo-digital-strategy.html` | exact |
| 90 | `https://www.savvypro.org/7-step-whatspp-automation-system-setup/` | `7-step-whatspp-automation-system-setup.html` | exact |
| 91 | `https://www.savvypro.org/pdf-download-file-7-step-whatsapp-automation/` | `pdf-download-file-7-step-whatsapp-automation.html` | exact |
| 92 | `https://www.savvypro.org/whatsapp-automation-toolkit/` | `whatsapp-automation-toolkit.html` | exact |
| 93 | `https://www.savvypro.org/7-steps-to-better-sales-book/` | `7-steps-to-better-sales-book.html` | exact |
| 94 | `https://www.savvypro.org/whatsapp-marketing-for-smes/` | `whatsapp-marketing-for-smes.html` | exact |
| 95 | `https://www.savvypro.org/social-media-strategy-book/` | `social-media-strategy-book.html` | exact |
| 96 | `https://www.savvypro.org/start-where-you-are-book/` | `start-where-you-are-book.html` | exact |
| 97 | `https://www.savvypro.org/savvypro/` | `savvypro.html` | exact |
| 98 | `https://www.savvypro.org/digital-skills-classes/` | `digital-skills-classes.html` | exact |
| 99 | `https://www.savvypro.org/savvypro-digital-skills-certification/` | `savvypro-digital-skills-certification.html` | exact |
| 100 | `https://www.savvypro.org/pay-for-savvypro-digital-skills-certification/` | `pay-for-savvypro-digital-skills-certification.html` | exact |
| 101 | `https://www.savvypro.org/savvypro-refund-policy` | `savvypro-refund-policy.html` | exact |
| 102 | `https://www.savvypro.org/refund-policy/` | `refund-policy.html` | exact |
| 103 | `https://www.savvypro.org/privacy-policy` | `privacy-policy.html` | exact |
| 104 | `https://www.savvypro.org/appointment` | `appointment.html` | exact |
| 105 | `https://www.savvypro.org/membership` | `membership.html` | exact |
| 106 | `https://www.savvypro.org/coaching-program-detail/` | `coaching-program-detail.html` | exact |
| 107 | `https://www.savvypro.org/savvypro-home/` | `savvypro-home.html` | exact |
| 108 | `https://www.savvypro.org/` | `index.html` | exact |
| 109 | `https://www.savvypro.org/getting-started-page/` | `getting-started-page.html` | exact |
| 110 | `https://www.savvypro.org/learn-digital-skills/` | `learn-digital-skills.html` | exact |
| 111 | `https://www.savvypro.org/grow-my-business/` | `grow-my-business.html` | exact |
| 112 | `https://www.savvypro.org/build-your-expert-business/` | `build-your-expert-business.html` | exact |
| 113 | `https://www.savvypro.org/business-solutions/` | `business-solutions.html` | exact |
| 114 | `https://www.savvypro.org/terms-and-conditions` | `terms-and-conditions.html` | exact |
| 115 | `https://www.savvypro.org/learn-with-expert-guidance/` | `learn-with-expert-guidance.html` | exact |
| 116 | `https://www.savvypro.org/learning-with-a-coach/` | `learning-with-a-coach.html` | exact |
| 117 | `https://www.savvypro.org/blog/making-your-own-salary-stay-home-mums/` | `susan-lumba-mwenda-category-3870.html` | exact |
| 118 | `https://www.savvypro.org/blog/how-to-make-your-own-salary-part-2/` | `7-ways-to-find-mentorship.html` | exact |
| 119 | `https://www.savvypro.org/blog/how-to-make-your-own-salary-part-3/` | `making-your-own-salary-stay-home-mums.html` | exact |
| 120 | `https://www.savvypro.org/blog/7-ways-to-find-mentorship/` | `how-to-make-your-own-salary-part-3.html` | exact |
| 121 | `https://www.savvypro.org/blog/learn-content-creation-skills/` | `blog-learn-content-creation-skills.html` | exact |
| 122 | `https://www.savvypro.org/blog/learn-digital-marketing/` | `blog-learn-digital-marketing.html` | exact |
| 123 | `https://www.savvypro.org/blog/5-types-of-expert-businesses-you-can-start/` | `blog-5-types-of-expert-businesses.html` | exact |
| 124 | `https://www.savvypro.org/blog/1-page-sales-and-marketing-strategy/` | `blog-1-page-sales-and-marketing-strategy.html` | exact |
| 125 | `https://www.savvypro.org/blog/ceo-mistakes-in-digital-growth-and-how-to-avoid-them/` | `blog-ceo-mistakes.html` | exact |
| 126 | `https://www.savvypro.org/blog/17-proven-ways-to-make-your-brand-unmissable-online-even-on-a-tiny-budget/` | `blog-17-proven-ways-brand-unmissable.html` | exact |
| 127 | `https://www.savvypro.org/blog/11-reasons-customers-dont-buy-and-how-to-fix-them-fast/` | `blog-11-reasons-customers-dont-buy.html` | exact |
| 128 | `https://www.savvypro.org/blog/99-online-gigs-you-can-start-right-now-african-edition/` | `blog-99-online-gigs-african-edition.html` | exact |
| 129 | `https://www.savvypro.org/blog/14-types-of-clients-you-can-work-with-as-a-content-creator/` | `blog-14-types-of-clients-content-creator.html` | exact |
| 130 | `https://www.savvypro.org/blog/12-savvy-ways-to-use-whatsapp-for-marketing/` | `blog-12-savvy-ways-whatsapp.html` | exact |
| 131 | `https://www.savvypro.org/blog/why-you-avoid-creating-content/` | `blog-why-you-avoid-creating-content.html` | exact |
| 132 | `https://www.savvypro.org/blog/marketing-budget-recommendations-zambia-edition/` | `blog-marketing-budget-zambia.html` | exact |
| 133 | `https://www.savvypro.org/blog/marketing-budget-recommendations-global-edition/` | `blog-marketing-budget-global-edition.html` | exact |
| 134 | `https://www.savvypro.org/blog/susan-lumba-mwenda/` | `blog-susan-lumba-mwenda.html` | exact |
| 135 | `https://www.savvypro.org/blog/the-11-elements-behind-a-high-value-expert-brand/` | `blog-11-elements-high-value-expert-brand.html` | exact |
| 136 | `https://www.savvypro.org/blog/are-linkedin-ads-really-the-cure-for-your-broke-ass-lead-problem/` | `blog-are-linkedin-ads-lead-problem.html` | exact |
| 137 | `https://www.savvypro.org/blog/17-ways-african-businesses-use-whatsapp-to-get-customers-with-real-examples/` | `blog-17-ways-whatsapp.html` | exact |
| 138 | `https://www.savvypro.org/blog/stop-losing-sales-to-unanswered-whatsapp-messages/` | `blog-stop-losing-sales-whatsapp.html` | exact |
| 139 | `https://www.savvypro.org/blog/category/ceo-digital-strategies/766/` | `blog-category-ceo-digital-strategies.html` | fuzzy (/blog/category/ceo-digital-strategies) |
| 140 | `https://www.savvypro.org/blog/category/digital-biz-ideas/1147/` | `blog-category-digital-biz-ideas.html` | fuzzy (/blog/category/digital-biz-ideas) |
| 141 | `https://www.savvypro.org/blog/category/growth-marketing/1149/` | `blog-category-growth-marketing.html` | fuzzy (/blog/category/growth-marketing) |
| 142 | `https://www.savvypro.org/blog/category/freelancer-listings/2817/` | `blog-category-freelancer-listings.html` | fuzzy (/blog/category/freelancer-listings) |
| 143 | `https://www.savvypro.org/blog/category/personal-branding/3821/` | `blog-category-personal-branding.html` | fuzzy (/blog/category/personal-branding) |
| 144 | `https://www.savvypro.org/blog/category/susan-lumba-mwenda/3870/` | `blog.html` | fuzzy (/blog) |
| 145 | `https://www.savvypro.org/course-detail/infoprenuer-roadmap-ebook/3982/` | `course-detail-infoprenuer-roadmap-ebook-3982.html` | exact |
| 146 | `https://www.savvypro.org/course-detail/infopreneur-audiobook/3986/` | `course-detail-infopreneur-audiobook-3986.html` | exact |
| 147 | `https://www.savvypro.org/course-detail/social-media-content-creation-ebook/3995/` | `course-detail-social-media-content-creation-ebook-3995.html` | exact |
| 148 | `https://www.savvypro.org/course-detail/infoprenuer-how-to-make-money-from-your-passion-knowledge-and-experience/4885/` | `course-detail-infoprenuer-how-to-make-money-4885.html` | fuzzy (/course-detail/infoprenuer-how-to-make-money/4885) |
| 149 | `https://www.savvypro.org/course-detail/content-creation-school/7107/` | `course-detail-content-creation-school-7107.html` | exact |
| 150 | `https://www.savvypro.org/course-detail/audiobook-zero-to-hero-social-media-manager/10199/` | `course-detail-audiobook-zero-to-hero-10199.html` | fuzzy (/course-detail/audiobook-zero-to-hero/10199) |
| 151 | `https://www.savvypro.org/course-detail/ebook-zero-to-hero-social-media-manager/10317/` | `course-detail-ebook-zero-to-hero-10317.html` | fuzzy (/course-detail/ebook-zero-to-hero/10317) |
| 152 | `https://www.savvypro.org/course-detail/audiobook-social-media-content-creation/12514/` | `course-detail-audiobook-social-media-content-creation-12514.html` | exact |
| 153 | `https://www.savvypro.org/course-detail/digital-tools/17996/` | `course-detail-digital-tools-17996.html` | exact |
| 154 | `https://www.savvypro.org/course-detail/digital-marketing-conversion-mastery/18127/` | `course-detail-digital-marketing-conversion-mastery-18127.html` | exact |
| 155 | `https://www.savvypro.org/course-detail/copywriting-crash-course/23197/` | `course-detail-copywriting-crash-course-23197.html` | exact |
| 156 | `https://www.savvypro.org/course-detail/digital-skills-fasttrack/24115/` | `course-detail-digital-skills-fasttrack-24115.html` | exact |
| 157 | `https://www.savvypro.org/course-detail/content-creation-school-2026/36467/` | `course-detail-content-creation-school-2026-36467.html` | exact |
| 158 | `https://www.savvypro.org/course-detail/visbility-course-why-you-are-invible-and-how-to-change-it/40331/` | `course-detail-visibility-course-40331.html` | fuzzy (/course-detail/visibility-course/40331) |
| 159 | `https://www.savvypro.org/course-detail/1-year-content-plan-in-3-days/41281/` | `course-detail-1-year-content-plan-3-days-41281.html` | fuzzy (/course-detail/1-year-content-plan-3-days/41281) |
| 160 | `https://www.savvypro.org/course-detail/content-creation-school-2026-copy-1776429703034/41634/` | `course-detail-content-creation-school-2026-copy-1776429703034-41634.html` | exact |
| 161 | `https://www.savvypro.org/course-detail/manage-and-grow-your-business/42538/` | `course-detail-manage-and-grow-your-business-42538.html` | exact |
| 162 | `https://www.savvypro.org/course-detail/content-creation-school-2026-copy-1790672869460/49068/` | `course-detail-content-creation-school-2026-copy-1790672869460-49068.html` | exact |
| 163 | `https://www.savvypro.org/course-detail/content-creation-school-2026-tutor-1790673216325/49070/` | `course-detail-content-creation-school-2026-tutor-1790673216325-49070.html` | exact |
| 164 | `https://www.savvypro.org/course-detail/start-smallthink-big/49186/` | `course-detail-start-small-think-big-49186.html` | fuzzy (/course-detail/start-small-think-big/49186) |
| 165 | `https://www.savvypro.org/course-detail/start-where-you-are-audiobook/49791/` | `course-detail-start-where-you-are-audiobook-49791.html` | exact |
| 166 | `https://www.savvypro.org/course-detail/ebook-zero-to-hero-social-media-manager-copy-1792212437299/49792/` | `course-detail-audiobook-zero-to-hero-copy-1792212437299-49792.html` | fuzzy (/course-detail/audiobook-zero-to-hero-copy-1792212437299/49792) |
| 167 | `https://www.savvypro.org/course-detail/audiobook-zero-to-hero-social-media-manager-copy-1792212460894/49793/` | `course-detail-free-audiobook-zero-to-hero-49793.html` | fuzzy (/course-detail/free-audiobook-zero-to-hero/49793) |
| 168 | `https://www.savvypro.org/course-detail/infopreneur-audiobook-copy-1792213073560/49794/` | `course-detail-infopreneur-audiobook-copy-1792213073560-49794.html` | exact |
| 169 | `https://www.savvypro.org/course-detail/infoprenuer-roadmap-ebook-copy-1792213119365/49795/` | `course-detail-infoprenuer-roadmap-ebook-copy-1792213119365-49795.html` | exact |
| 170 | `https://www.savvypro.org/course-detail/social-media-content-creation-ebook-copy-1792214265244/49796/` | `course-detail-social-media-content-creation-ebook-copy-1792214265244-49796.html` | exact |
| 171 | `https://www.savvypro.org/course-detail/audiobook-social-media-content-creation-copy-1792214327806/49797/` | `course-detail-audiobook-social-media-content-creation-copy-1792214327806-49797.html` | exact |
| 172 | `https://www.savvypro.org/course-detail/free-audiobook-social-media-paid-ads/49801/` | `course-detail-free-audiobook-social-media-paid-ads-49801.html` | exact |
| 173 | `https://www.savvypro.org/course-detail/how-to-create-and-sell-your-first-online-course/49870/` | `course-detail-how-to-create-sell-first-course-49870.html` | fuzzy (/course-detail/how-to-create-sell-first-course/49870) |
| 174 | `https://www.savvypro.org/course-detail/free-audiobook-how-to-create-and-sell-your-first-online-course/49906/` | `course-detail-free-audiobook-how-to-create-sell-first-course-49906.html` | fuzzy (/course-detail/free-audiobook-how-to-create-sell-first-course/49906) |
| 175 | `https://www.savvypro.org/course-detail/free-audiobook-autopilot-sales-system/49908/` | `course-detail-free-audiobook-autopilot-sales-system-49908.html` | exact |
| 176 | `https://www.savvypro.org/course-detail/start-where-you-are-audiobook-copy-1792925319820/50151/` | `course-detail-start-where-you-are-audiobook-copy-1792925319820-50151.html` | exact |
| 177 | `https://www.savvypro.org/community/650/` | `community-650.html` | exact |
| 178 | `https://www.savvypro.org/community/834/` | `community-834.html` | exact |
| 179 | `https://www.savvypro.org/community/853/` | `community-853.html` | exact |
| 180 | `https://www.savvypro.org/community/4943/` | `community-4943.html` | exact |
| 181 | `https://www.savvypro.org/community/4944/` | `community-4944.html` | exact |

Match summary: exact 159, fuzzy 17, none 5.
## 1. Duplicate / alternate / variant pages

| Family | URLs | Note |
|---|---|---|
| Home variants | `/`, `/home`, `/savvypro-home`, `/savvypro-main`, `/savvypro`, `/savvypro-lp1` | 6 home/LP surfaces; `/home` captured as `home.html` |
| Auth alias | `/login` ≡ `/signin` | both captured; identical `_login_page_form` |
| Legal dual families | `/terms-and-conditions` + `/savvypro-terms-and-conditions`; `/privacy-policy` + `/savvypro-privacy-policy`; `/refund-policy` + `/savvypro-refund-policy` | both families captured |
| Course copy variants | `course-detail/…-copy-<timestamp>-<id>` (41634, 49068, 49070, 49792–49797, 50151) | seller-created duplicates of the same course |
| Course slug variants | `visibility-course/40331` (capture) vs `visbility-course-why-you-are-invible-and-how-to-change-it/40331` (sitemap); `1-year-content-plan-3-days` vs `1-year-content-plan-in-3-days`; `start-small-think-big` vs `start-smallthink-big` | typo/shortened slugs |
| Legacy blog slugs | `/7-ways-to-find-mentorship`, `/making-your-own-salary-stay-home-mums`, `/how-to-make-your-own-salary-part-2`, `/how-to-make-your-own-salary-part-3` | exist both at root and under `/blog/…` |
| Payment legacy | `/kcpay-redirect` (capture) vs `/kcpay--redirect` (sitemap); `/payments`, `/testkcpayment`, `/books-stripe-payment`, `/payforcontentcreationschool` | KCPay/Stripe test pages |
| User | `/user` (builder page) and `/user/[student_id]` (student profile) | different templates |
| Misc capture anomalies | `susan-lumba-mwenda-category-3870.html` carries canonical `…/blog/making-your-own-salary-stay-home-mums` | capture filename ≠ content; the susan-lumba-mwenda category has no true capture |

## 2. Dynamic route patterns (668 total, from `_buildManifest.js`)

Grouped by first path segment (71 groups):

| Segments | Count |
|---|---:|
| `/dashboard/*` | 437 |
| `/seller/*` | 89 |
| `/student/*` | 44 |
| `/campaigns/*` | 10 |
| `/community/*` | 5 |
| `/notice-modal/*` | 4 |
| `/[page_slug]`, `/[page_slug]/[inner_page_slug]`, `/[page_slug]/login`, `/[page_slug]/[inner_page_slug]/login` | 4 |
| `/certificate/*`, `/sitebuilder/*` | 3 each |
| `/blog/*`, `/checkout/*`, `/gift/*`, `/messenger/*`, `/onboarding/*`, `/playlist/*`, `/test-matching/*` | 2 each |
| one-off: `/`, `/404`, `/ErrorView`, `/UnderConstruction`, `_error`, `/audio-details/[slug]/[id]`, `/automation-email-preferences/[token]`, `/blocks/[id]/preview`, `/coaching/[program_slug]`, `/coaching-program-detail/[product_slug]/[id]`, `/comming/Comming`, `/commoncheckout`, `/community-detail/[slug]/[id]`, `/cookiespage`, `/course-detail/[page_slug]/[id]`, `/creator/[creator_slug]`, `/email-preferences/[token]`, `/event/[slug]/[id]`, `/feed/[slug]/[id]`, `/feeds`, `/forgot-password`, `/help-article/[slug]`, `/help-category/[slug]/sub-category/[subcatslug]`, `/inactive`, `/invoice`, `/leaderboard`, `/live-details/[page_slug]/[live_id]`, `/ltd-pricing`, `/maintenance`, `/meeting/join`, `/new-feature/[slug]`, `/notifications`, `/password-reset-link`, `/product-detail/[product_slug]/[id]`, `/seller-detail/[page_slug]/[id]`, `/set-new-password`, `/set-password`, `/share/[id]`, `/share-lesson`, `/site-inactive`, `/startPage`, `/student-signup`, `/teacher/*`, `/templates/[id]/preview`, `/university-coming-soon`, `/user/[student_id]`, `/verify`, `/verify-email`, `/verify-form-mail/[token]/[email]`, `/verify-phone-number`, `/verify-reset-code`, `/video-details/[slug]/[id]`, `/video_gallery_view`, `/video_page`, `/web-view` | 1 each |

The full 668-pattern list is preserved in `scratch/reference-pages.json` (`routePatterns`).

## 3. Global navigation and footer

**Header** (from `index.html`): `<header data-label="main-header" class="sticky left-0 top-0 z-20 w-full">`
→ `<div data-label="student-menu" class="_stMenu … sticky left-0 top-0 z-[1000] w-full border-b border-gray-100 shadow-sm shadow-gray-50 backdrop-blur-sm backdrop-saturate-150">`
→ `.container mx-auto px-2.5 sm:px-5` → `_stMenu_inr d-flex h-[75px] items-center justify-between`.
Logo `_stMenu_logo` (BunnyCDN `clnizq4lo015wgq9nh2425qsy.jpg`, `alt="Logo"`).
Nav `_stMenu_mdl_ul` items `_stMenu_mdl_txt text-base`:
Home (`/ https://www.savvypro.org/home` — malformed href), Courses (`/`),
Learn Digital Skills (`/learn-digital-skills-now`), Private Lessons
(`/learning-with-a-coach/`), Books (`/books`), CMO Services (`/business-solutions`),
Contact Us (`/contact-us`), STUDENT LOGIN (`/signin`), Sign up, Login.
`--ezy-header-height: 0px` is set inline on the header.

**Footer**: no `<footer>` element; the footer is a builder `<section
class="sc-a0aea947-0 cPSjgn section-class">` containing `.container > .row >
.col-sm-6.col-6.col-md-6.col-lg-6` columns. Captured copy: "Learn. Get Guidance. Get
Hands-On Help. Courses, coaching and expert support for people building what's next."
and "Learn · Get Guidance · Get Hands-On Help". A second section carries "Already have
an account? … Login Here" (`/signin/`) and "Something else … Chat with us"
(`/contact-us/`).

**Homepage sections** are builder sections with UUID anchor ids (e.g.
`09f2c138-6c2a-4660-90e9-c33cdc38f90b`), used by in-page CTAs ("Start a Free Class",
"Explore CEO Digital Strategies", "Find My Path") as scroll targets.

## 4. Authentication pages and states

| Surface | Evidence |
|---|---|
| Login | `login.html`, `signin.html` — `<form class="ant-form ant-form-horizontal _login_page_form">`, heading "Welcome Back", button "Signin" |
| Signup | `signup.html` — same form class, heading "Signup to Get Started !", button "Signup", First/Last/Email/Password |
| Verify email | routes `/verify`, `/verify-email`, `/verify-reset-code`, `/verify-phone-number`, `/verify-form-mail/[token]/[email]` |
| Password recovery | `/forgot-password`, `/password-reset-link`, `/set-password`, `/set-new-password` |
| Student area | `/student`, `/student/dashboard` + 44 `/student/*` routes |
| Roles | student, teacher/seller, admin (role-manager, site_admins) |
| Settings | `siteData.is_auth_require_verified_email=1`, `is_auth_disable_signups=0`, `is_auth_require_manual_approval=0` |

## 5. Interaction inventory (captured pages)

- **Buttons**: 184 of 193 pages contain `<button>`. Labels include "Start a Free Class",
  "Explore CEO Digital Strategies", "Get Started", "Start Free", "Grow My Business",
  "Build My Brand", "Business Solutions", "Find My Path", "Enroll Now",
  "YES, SEND ME THE GUIDE →", "CLICK ON THE VIDEO TO PLAY".
- **Forms**: only 3 captured SSR forms (login/signin/signup). All other captures render
  forms client-side (React), so their SSR HTML has no `<form>` — lead magnets, search,
  filters, checkout and community forms are **not** evidenced in the captures and must
  be inferred from the JS chunks and route/state shapes.
- **Iframes**: video embeds (e.g. `5-types-of-expert-businesses…` "CLICK ON THE VIDEO TO
  PLAY").
- **Links**: internal nav, footer, breadcrumbs, course/product cards, blog cards,
  category links, checkout links (`/checkout?product_id=…&product_type=course`).
- **In-page anchors**: UUID section ids for hero CTAs.

## 6. Status

| Item | Status |
|---|---|
| Every sitemap entry accounted for | **YES** — 181/181 (159 exact, 17 variant-slug, 5 no capture) |
| Every captured page documented | **YES** — 193/193 in Table A |
| Duplicate/alternate pages identified | **YES** — §1 |
| Dynamic route patterns enumerated | **YES** — 668 in §2 |
| Global nav/footer documented | **YES** — §3 |
| Auth pages/states documented | **YES** — §4 |
| Interactions documented | **PARTIAL** — SSR-evidenced controls only; client-rendered controls inferred (§5) |

**Blockers:** no `_reference/capture/` or `_reference/pages/*.md` (referenced by
SPECIFICATION.md, absent). Client-rendered forms/controls are not present in the SSR
captures, so their exact markup and validation are inferred from the JS chunks and
Redux state shapes, not directly observed.

## Theme-demo captures (material caveat)

All 193 HTML captures live under `_reference/site/www.savvypro.org/`. A subset of them
are the **EzyCourse theme's own demo pages**, captured under the SavvyPro domain but
carrying the theme's placeholder content and footer (`Psycare`, `info@psycare.com`,
`+1 921 124 9220`, `Copyright © 2022`):

| Capture | Evidence it is a theme demo | Recoverable SavvyPro content |
|---|---|---|
| `about-us.html` | empty content section; Psycare footer | none |
| `courses.html` | Psycare footer; theme `AllProductsV2` block | none |
| `blog.html` | "Our Blog / Resources for makers and creatives" (theme copy) | none (post detail route not captured) |
| `books.html` | pricing table "Basic / Pro", "37% off", "Buy Now" | none |
| `signin.html` | Psycare footer | geometry only (500px card, "Welcome Back") |
| `signup.html` | theme signup block | geometry only ("Signup to Get Started !") |
| `testimonials.html`, `for-businesses.html`, `contact-us.html` | Psycare footer | geometry only |

Pages with **real SavvyPro content**: `home.html` / `savvypro-home.html`,
`course-detail-*.html` (32), `blog-*.html` (22), `zero-to-hero-social-media-manager-book.html`,
`infopreneur-roadmap-book.html`, `start-where-you-are-book.html`,
`social-media-content-creation-book.html`, `social-media-strategy-book.html`,
plus the site config in `home.html` `__NEXT_DATA__` (`settingsData`). Per Rule 3 and
Rule 9, the theme-demo pages are not imitated; they are recorded here as captures with
no recoverable SavvyPro content.
