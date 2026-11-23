# Markdown book chapter content — implementation

Date: 2026-11-23.

## Upload flow

1. Admin opens `/admin/books`, creates/edits a book and edits the existing
   "Chapters (JSON [{title,body}])" field.
2. Beneath it, the new `BookChapterMarkdownUpload` control lets the admin choose a
   chapter (or "+ Add as new chapter"), select a `.md`/`.markdown` file and press
   **Parse & preview**.
3. `POST /api/admin/markdown/parse` (admin `books.manage` permission, rate-limited)
   validates extension, MIME, size (1 MB), UTF-8 and control characters, then parses
   with `marked` and sanitises with `sanitize-html`. It returns
   `{ filename, title, markdown, html, size }` and **does not write to the database**.
4. The preview shows the sanitised HTML. **Nothing is overwritten until the admin
   presses "Add/Replace chapter in form" and then the existing Save draft / Publish
   action.** All other chapters are preserved verbatim.

## Storage model

No schema change was needed. Books already store chapters as a JSON string in
`books.chapters` (`0002_content.sql:100`), whitelisted and JSON-serialised by
`src/lib/cms/store.ts`. Each chapter object may now carry:

```json
{ "title": "...", "body": "plain-text excerpt", "markdown": "# source", "html": "<h1>source</h1>", "format": "markdown" }
```

`body` is retained for backward compatibility (legacy `{title, body}` chapters render
exactly as before). `markdown` is the source of truth; `html` is the sanitised cache.
`src/lib/cms/store.ts` sanitises any `html` member on write, including CMS import.

## Parsing and sanitisation

`src/lib/markdown.ts` (server-only usage) exports `markdownToSafeHtml`,
`sanitizeChapterHtml` and `safeChapterHtml`. Allowed elements: headings h1–h6, p, br,
hr, strong/b, em/i, del/s/u, sup/sub, ul/ol/li, blockquote, pre/code, a, img,
table/thead/tbody/tr/th/td. Attributes restricted to `href/title/rel` (a), `src/alt/title`
(img), `class` (code), `align` (th/td). Schemes: http/https/mailto (http/https for img);
protocol-relative URLs are rejected; links get `rel="noopener noreferrer nofollow"`.
Scripts, event handlers, iframes, SVG/MathML, data: URLs and arbitrary hosts are dropped.

## Reader rendering

`src/app/student/books/[slug]/read/page.tsx` and `src/app/read/[slug]/page.tsx` call
`safeChapterHtml(chapter)` after the server-side entitlement/preview checks. When it
returns HTML, the chapter renders in `<div class="lena-prose reader-prose">`; legacy
plain chapters keep the escaped `<p class="whitespace-pre-line">` path.
`src/app/globals.css` defines `.reader-prose` heading/paragraph/list/table/code/quote
typography, and `ReaderTools` still controls per-user font size, width, line height and
theme on the wrapper.

## Security tests

`src/lib/markdown.test.ts` (4 tests) verifies GFM rendering, stripping of
`<script>`, `onerror`, `<iframe>`, `<svg>`, `javascript:` and protocol-relative/data URLs,
safe relative image paths, Unicode preservation and legacy fallback. All pass.

Browser verification: valid `.md` upload returned 200 with sanitised `<h1>` and no
`<script>`; a `.html` file was rejected with HTTP 415; a test book rendered the Markdown
headings/list/blockquote in the reader with no script element.
