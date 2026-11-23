/**
 * Server-side Markdown pipeline for book chapters.
 *
 * `marked` converts GFM markdown to HTML; `sanitize-html` then applies an
 * allow-list so uploaded content can never inject scripts, event handlers or
 * executable URLs. Both readers call `safeChapterHtml()` at render time as
 * defence in depth (CMS PATCH/import can also write chapter HTML directly).
 */
import { marked } from 'marked'
import sanitizeHtml from 'sanitize-html'

const ALLOWED_TAGS = [
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'br', 'hr',
  'strong', 'b', 'em', 'i', 'del', 's', 'u', 'sup', 'sub',
  'ul', 'ol', 'li', 'blockquote', 'pre', 'code',
  'a', 'img', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
]

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: ALLOWED_TAGS,
  allowedAttributes: {
    a: ['href', 'title', 'rel'],
    img: ['src', 'alt', 'title'],
    code: ['class'],
    th: ['align'],
    td: ['align'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: { img: ['http', 'https'] },
  allowProtocolRelative: false, // blocks `//evil.example/...`
  disallowedTagsMode: 'discard',
  enforceHtmlBoundary: false,
  transformTags: {
    a: (_tag, attribs) => ({
      tagName: 'a',
      attribs: { ...attribs, rel: 'noopener noreferrer nofollow' },
    }),
  },
}

export interface ChapterLike {
  title?: string
  body?: string
  markdown?: string
  html?: string
  format?: string
}

/** Convert Markdown to sanitised HTML. Safe to call from server code only. */
export function markdownToSafeHtml(markdown: string): string {
  const raw = marked.parse(String(markdown ?? ''), { gfm: true, breaks: false }) as string
  return sanitizeHtml(raw, SANITIZE_OPTIONS)
}

/** Sanitise an already-HTML chapter body (e.g. lesson HTML or CMS import). */
export function sanitizeChapterHtml(html: string): string {
  return sanitizeHtml(String(html ?? ''), SANITIZE_OPTIONS)
}

/**
 * Return sanitised HTML for a chapter, or `null` for legacy plain-text chapters
 * (which the readers continue to render as escaped text with whitespace).
 */
export function safeChapterHtml(chapter: ChapterLike): string | null {
  if (chapter.markdown) return markdownToSafeHtml(chapter.markdown)
  if (chapter.html) return sanitizeChapterHtml(chapter.html)
  return null
}
