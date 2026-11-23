import type { Metadata } from 'next'
import brand from '@/content/brand.json'
import { buildMetadata } from '@/lib/seo'
import { loadPageBlocks } from '@/lib/pageblocks/load'
import referenceSeo from '@/content/reference-seo.json'

/**
 * Per-route metadata.
 *
 * Titles, descriptions, canonical URLs, Open Graph images and robots directives
 * are taken from the captured reference pages (`src/content/reference-seo.json`,
 * extracted from `_reference/site/www.savvypro.org/*.html`) so the original
 * metadata is preserved instead of being invented from the slug. When a route has
 * no capture, the slug supplies a deterministic fallback.
 */

type ReferenceSeo = {
  title?: string
  description?: string
  ogTitle?: string
  ogDescription?: string
  ogImage?: string
  canonical?: string
  robots?: string
}

export function pageMeta(slug: string, fallback?: string): Metadata {
  const human = (fallback && !fallback.startsWith('/') ? fallback : slug)
    .replace(/[-_]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  const record = loadPageBlocks(slug)
  const seo = (referenceSeo as Record<string, ReferenceSeo>)[slug]

  const referenceTitle = seo?.title || seo?.ogTitle || record?.title || ''
  const title = referenceTitle || human.charAt(0).toUpperCase() + human.slice(1)
  const description =
    seo?.description ||
    seo?.ogDescription ||
    `${title} — courses, books and learning resources from ${brand.name}.`

  return buildMetadata({
    title,
    description,
    path: `/${slug}`,
    ogImage: seo?.ogImage || undefined,
    canonical: seo?.canonical || undefined,
    noIndex: /noindex/i.test(seo?.robots || ''),
    suffixBrand: false,
  })
}
