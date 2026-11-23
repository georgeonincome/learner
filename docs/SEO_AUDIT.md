# SEO_AUDIT.md — SavvyPro reconstruction (Phase 8)

Verified against the **rendered HTML** of the production build at
`http://127.0.0.1:3000`. Crawl: `node scripts/sitemap-audit.mjs` (181 URLs).
Metadata source: `src/content/reference-seo.json`, extracted from the 193 captured
pages by `scripts/extract-reference-seo.mjs`.

---

## 1. Crawl result

| Metric | Value |
|---|---|
| URLs crawled | 181 |
| HTTP 200 | **181 / 181** |
| Non-200 | 0 |
| Missing `<title>` | **0** |
| Missing meta description | **0** |
| Console / page errors | **0** |
| Handler split | 115 reference-rendered · 66 functional |

## 2. Metadata emission (rendered HTML)

| Element | Status | Evidence |
|---|---|---|
| `<title>` | **emitted** on all 181, from the captured reference title where one exists | crawl + home `<title>Savvypro</title>` |
| meta description | **emitted** on all 181 (captured description, else a deterministic fallback) | crawl |
| canonical | **emitted** | `<link rel="canonical">` |
| Open Graph (title/description/url/site_name/locale/image/type) | **emitted** | home `<head>` |
| Twitter (card/title/description/image) | **emitted** | home `<head>` |
| JSON-LD BlogPosting + BreadcrumbList | **emitted** on blog posts | `/blog/12-savvy-ways-to-use-whatsapp-for-marketing` |
| JSON-LD Course | **emitted** on course detail | `/course-detail/content-creation-school-2026/36467` |
| `sitemap.xml` | **200** | `src/app/sitemap.ts` |
| `robots.txt` | **200** | `src/app/robots.ts` |
| meta robots | **emitted** (`index, follow` default; `noindex` when the capture says so) | home |

## 3. Reference metadata now preserved

`scripts/extract-reference-seo.mjs` parses every capture for `<title>`,
`meta[name=description]`, `link[rel=canonical]`, `og:*`, `twitter:*`, `meta[name=robots]`
and JSON-LD. Coverage:

| Field | Captures |
|---|---|
| pages parsed | 193 |
| with meta description | 70 |
| with Open Graph | 192 |
| with canonical | 22 |

`src/lib/page-metadata.ts` resolves in this order: captured `title` → captured
`og:title` → captured page-block title → slug; description: captured `description` →
captured `og:description` → deterministic fallback. Captured titles are emitted
**verbatim** (`buildMetadata({ suffixBrand:false })`), so the clone no longer appends
" — SavvyPro" to the reference's own titles.

Examples (rendered): `/` → `Savvypro`; `/blog/99-online-gigs-…` →
`💼 99+ Online Gigs You Can Start Right Now (African Edition)`; `/courses` → `Courses`.

## 4. Reference vs reconstructed

| Aspect | Reference | lena | Verdict |
|---|---|---|---|
| Title per route | present (174 distinct of 193; some genuine duplicates) | captured title verbatim | **preserved** |
| Meta description | 70/193 captures | captured where present, fallback otherwise | **preserved + completed** |
| Canonical | 22/193 | all routes | **completed** |
| OG / Twitter | 192/193 | all routes | **completed** |
| JSON-LD | BlogPosting + BreadcrumbList | BlogPosting + BreadcrumbList + Course + CollectionPage | **completed** |
| Canonical base URL | `https://www.savvypro.org` | `http://localhost:3000` until `NEXT_PUBLIC_BASE_URL` is set | **env issue** |
| robots noindex | present on some pages | honoured from the capture | **preserved** |

## 5. Live-404 URLs (reference behaviour)

`/video-details/`, `/learning-hub/`, `/learn-with-expert-guidance/` return **404** on the
live reference. lena serves them as **200** with an `UnavailablePage` (documented
deviation, decision D1 in `src/app/sitemap.ts`). The sitemap excludes them.

## 6. Issues found and fixed in session 12

| Issue | Fix |
|---|---|
| Titles/descriptions were invented from the slug | extracted from the captures into `reference-seo.json`; `page-metadata.ts` uses them |
| Brand suffix appended to reference titles | `suffixBrand:false` for captured metadata |
| `sitemap-audit` handler kind looked for the removed `PublicPage` marker | now detects `TemplatePage`/`PageBlocks`/`ReferenceLanding` |

## 7. Open SEO items

| ID | Item | Impact |
|---|---|---|
| SEO-1 | Canonical/OG base is `localhost` until `NEXT_PUBLIC_BASE_URL` is set in production | wrong canonical in production |
| SEO-2 | 3 live-404 reference URLs served as 200 | indexing deviation |
| SEO-3 | No `CollectionPage` JSON-LD on blog categories | minor |
| SEO-4 | 123 captures have no meta description; those routes fall back to a deterministic description | not the reference's copy |
| SEO-5 | `robots.txt` disallows `/read/` (book reader) | intentional gating |
