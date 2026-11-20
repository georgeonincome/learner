# SEO_AUDIT.md — SavvyPro reconstruction (Phase 8)

Verified against the rendered HTML (not the React source) of the production build at
`http://127.0.0.1:3000`, 2026-11-20. Crawl: `node scripts/sitemap-audit.mjs` (181 URLs).

---

## 1. Crawl result

| Metric | Value |
|---|---|
| URLs crawled | 181 |
| HTTP 200 | **181 / 181** |
| Non-200 | 0 |
| Missing `<title>` | **0** |
| Missing meta description | **0** |
| Console/page errors | 1 (a 404 resource on `/` — dead template links, fixed in this pass) |

## 2. Metadata emission (rendered HTML)

| Element | Status | Evidence |
|---|---|---|
| `<title>` | **emitted** on all 181 | crawl |
| meta description | **emitted** on all 181 | crawl |
| canonical | **emitted** | `<link rel="canonical" href="http://localhost:3000/…">` |
| Open Graph (title/description/url/site_name/locale/image/type) | **emitted** | home `<head>` |
| Twitter (card/title/description/image) | **emitted** | home `<head>` |
| JSON-LD BlogPosting + BreadcrumbList | **emitted** on blog posts | `/blog/12-savvy-ways-to-use-whatsapp-for-marketing` |
| JSON-LD Course | **emitted** on course detail | `/course-detail/content-creation-school-2026/36467` |
| `sitemap.xml` | **200** | `src/app/sitemap.ts` (registry ∪ live CMS) |
| `robots.txt` | **200** | `src/app/robots.ts` (disallows /admin /dashboard /api /checkout /user /read) |
| meta robots | **emitted** (`index, follow` default) | home |

## 3. Reference vs reconstructed metadata

| Aspect | Reference | lena | Verdict |
|---|---|---|---|
| Title per route | yes (many duplicates) | unique per route | **improved** |
| Meta description | only 70/193 captures have one; many pages fall back to page name | present on all 181 | **improved** (original copy) |
| Canonical | only 22/193 captures have one | all routes | **improved** |
| OG/Twitter | present (homepage); absent on many pages | all routes | **improved** |
| JSON-LD | BlogPosting + BreadcrumbList (28 captures) | BlogPosting + BreadcrumbList + Course | **improved** |
| Canonical base URL | `https://www.savvypro.org` | `http://localhost:3000` (from `NEXT_PUBLIC_BASE_URL`) | **env issue** — set the production domain |
| Page copy | original SavvyPro copy | original Lena copy | **deviates** (brand decision) |

## 4. Reference per-page SEO data captured

`seo_meta_data` is `null` on most captures; where present it is a JSON string:
`{title, description, og:title, og:description, og:image}`. Example (blog):
`{"title":"Tips & Strategies for Online Course Creators","description":"Learn how to grow…","og:title":…,"og:image":"https://letcheck.b-cdn.net/…"}`.
The reconstructed build emits structured metadata for every route; the underlying copy is
original, so descriptions are **not** the reference's descriptions.

## 5. Live-404 URLs (reference behaviour)

`/video-details/`, `/learning-hub/`, `/learn-with-expert-guidance/` return **404** on the
live reference. lena serves them as **200** with an `UnavailablePage` (documented
deviation, decision D1 in `src/app/sitemap.ts`). The sitemap excludes them.

## 6. Issues found and fixed

| Issue | Fix |
|---|---|
| Home page linked to non-existent `/path-landing-getting-started|build-expert|grow-my-business` | repointed to `/getting-started-page`, `/build-your-expert-business`, `/grow-my-business` |
| CSS MIME/404 console errors | stale server + interrupted build; clean rebuild resolved (CSS now 200 `text/css`) |

## 7. Open SEO items

| ID | Item | Impact |
|---|---|---|
| SEO-1 | Canonical/OG base is `localhost` until `NEXT_PUBLIC_BASE_URL` is set in production | wrong canonical in production |
| SEO-2 | 3 live-404 reference URLs served as 200 | indexing deviation |
| SEO-3 | No `CollectionPage` JSON-LD on blog categories (reference emits it) | minor |
| SEO-4 | Copy/descriptions are original, not the reference's | brand decision |
| SEO-5 | `robots.txt` disallows `/read/` (book reader) | intentional gating |