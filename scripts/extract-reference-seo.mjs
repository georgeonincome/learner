/**
 * Extract reference SEO metadata from the captured HTML into
 * src/content/reference-seo.json, keyed by page slug (file name minus .html).
 *
 * The captured pages carry <title>, meta description, canonical, Open Graph,
 * Twitter and robots tags; the page-block records do not. This makes the
 * original metadata available to src/lib/page-metadata.ts instead of
 * inventing descriptions from the slug.
 *
 * Usage: node scripts/extract-reference-seo.mjs
 */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const REF = path.resolve(ROOT, '..', '_reference', 'site', 'www.savvypro.org')
const OUT = path.resolve(ROOT, 'src', 'content', 'reference-seo.json')

function attr(tag, name) {
  const re = new RegExp(`(?:^|\\s)${name}\\s*=\\s*["']([^"']*)["']`, 'i')
  const m = tag.match(re)
  return m ? m[1].trim() : ''
}

function decode(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .trim()
}

const files = fs.readdirSync(REF).filter((f) => f.endsWith('.html'))
const out = {}
let withDesc = 0
let withOg = 0

for (const file of files) {
  const slug = file.replace(/\.html$/, '')
  const html = fs.readFileSync(path.join(REF, file), 'utf8')
  const titleTag = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)
  const meta = (re) => {
    const m = html.match(re)
    return m ? m[0] : ''
  }
  const descTag = meta(/<meta[^>]+name=["']description["'][^>]*>/i)
  const canonTag = meta(/<link[^>]+rel=["']canonical["'][^>]*>/i)
  const robotsTag = meta(/<meta[^>]+name=["']robots["'][^>]*>/i)
  const og = {}
  for (const m of html.matchAll(/<meta[^>]+property=["'](og:[^"']+)["'][^>]*>/gi)) {
    og[m[1]] = decode(attr(m[0], 'content'))
  }
  // OG tags sometimes put content before property
  for (const m of html.matchAll(/<meta[^>]+content=["']([^"']*)["'][^>]*property=["'](og:[^"']+)["'][^>]*>/gi)) {
    og[m[2]] = decode(m[1])
  }
  const twitter = {}
  for (const m of html.matchAll(/<meta[^>]+name=["'](twitter:[^"']+)["'][^>]*>/gi)) {
    twitter[m[1]] = decode(attr(m[0], 'content'))
  }
  const jsonLd = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) =>
    m[1].trim().slice(0, 4000)
  )

  const description = descTag ? decode(attr(descTag, 'content')) : ''
  const canonical = canonTag ? decode(attr(canonTag, 'href')) : ''
  const robots = robotsTag ? decode(attr(robotsTag, 'content')) : ''
  if (description) withDesc++
  if (Object.keys(og).length) withOg++

  out[slug] = {
    title: titleTag ? decode(titleTag[1]) : '',
    description,
    canonical,
    robots,
    ogTitle: og['og:title'] || '',
    ogDescription: og['og:description'] || '',
    ogImage: og['og:image'] || '',
    ogUrl: og['og:url'] || '',
    twitterCard: twitter['twitter:card'] || '',
    twitterTitle: twitter['twitter:title'] || '',
    twitterDescription: twitter['twitter:description'] || '',
    twitterImage: twitter['twitter:image'] || '',
    jsonLd,
  }
}

fs.writeFileSync(OUT, JSON.stringify(out, null, 2))
console.log(`wrote ${OUT}`)
console.log(`pages ${Object.keys(out).length} · with description ${withDesc} · with OG ${withOg}`)
