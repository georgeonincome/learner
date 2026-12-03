# SavvyPro Live Authenticated Capture — 2026-12-02

Captured via Playwright over CDP from the user's real Brave session
(`172.17.32.1:9222`, port-forwarded). 19 pages, ~6.8 MB, 43 unique API endpoints.

## Pages captured (`live/<name>/`)
Each folder contains: `rendered.html` (post-hydration DOM), `inline.css`,
`css-links.json`, `script-srcs.json`, `api.json` (all /api/ responses with bodies).

### Member / gated
- `community-834`, `community-834-alt` — advanced member community view
  (channels · composer · feed · members). 336 KB DOM. Full advanced classes present.
- `dashboard` — student dashboard (15 API calls)
- `dash-profile`, `dash-memberships`, `dash-courses`, `dash-certificates`
- `watch-15481` (Eleven Things… Make Money), `watch-49800` (Social Media Paid Ads),
  `watch-49802` (Launch Bootcamp), `watch-49794` (Audiobook) — course player/reader.
  (`watch-49186` failed: null watch_link.)
- `reader-lesson` — lesson reader (same SPA as watch).

### Public marketing
- `home`, `books`, `learn-digital`, `private-lessons`, `cmo-services`, `contact`

## Key API endpoints (auth = Bearer access token; refresh via __Host-refresh)
- Feed: `GET /api/public/feeds/834`, `/api/teacher/community/getSinglePageFeed/{postId}`
- Members: `GET /api/teacher/community/getMembersForCommunity/834`
- Channels: `GET /api/student/channelenrollment/studentAllChannelEnrollment`
- Courses: `GET /api/student/course/getAllCourseList`, `.../getCourseGrade/{enrollmentId}`
- Memberships: `GET /api/student/membership/get-enrolled-memberships`
- Communities: `GET /api/student/community/getEnrolledCommunityList`
- Notifications: `GET /api/student/notifications/notificationsIntializations?type=normal|chat`
- Socket: `POST /api/student/socket/connect`

## Auth notes
- `__Host-access` JWT (RS256, iss ezycourse.com, aud ezy:api) — 5 min TTL.
- `__Host-refresh` — opaque, server-side; exchanged by in-browser JS only.
- WAF (Cloudflare) blocks headless Chromium (403 "Request Blocked!") but allows
  the user's real browser via CDP and default-UA curl.
- Session ends when the user closes the debug-enabled browser.