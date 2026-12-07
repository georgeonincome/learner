/**
 * Crawl a running SavvyPro instance, checking internal links and images.
 *
 * Usage:
 *   node scripts/audit-site.mjs [base-url] [max-pages]
 *
 * Example:
 *   node scripts/audit-site.mjs https://lena-two-silk.vercel.app 80
 *
 * Writes scripts/tmp/site-audit.json. Never mutates the application.
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'

const execFileAsync = promisify(execFile)

/** curl is used for external URLs: Node fetch is blocked by this sandbox. */
const checkExternal = (src) => new Promise((resolve) => {
  execFile('curl', ['-s', '-L', '-o', '/dev/null', '-w', '%{http_code}', '--max-time', '12', src], (err, stdout) => {
    const status = Number(String(stdout || '').trim()) || 0
    resolve({ status, ok: status >= 200 && status < 400, error: err ? String(err.message) : undefined })
  })
})

const base = (process.argv[2] || 'http://localhost:3100').replace(/\/$/, '')
const maxPages = Number(process.argv[3] || 80)
const seeds = [
  '/', '/courses', '/books', '/blog', '/getting-started-page', '/learning-hub',
  '/learning-with-a-coach', '/business-solutions', '/contact-us', '/about-us',
  '/all-products', '/choose-your-path', '/learn-digital-skills', '/membership',
]

const seen = new Map()
const queue = [...seeds]
const brokenLinks = []
const brokenImages = []
const badPages = []
let imageChecks = new Map()

const fetchWithTimeout = async (url, timeout = 15000) => {
  const controller = new AbortController()
  const t = setTimeout(() => controller.abort(), timeout)
  try {
    const res = await fetch(url, { signal: controller.signal, redirect: 'follow' })
    return { status: res.status, text: await res.text() }
  } catch (err) {
    return { status: 0, text: '', error: String(err.message || err) }
  } finally {
    clearTimeout(t)
  }
}

const normalize = (href) => {
  if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return null
  if (/^https?:\/\//i.test(href)) {
    try {
      const u = new URL(href)
      if (u.origin !== new URL(base).origin) return null
      return u.pathname + u.search
    } catch { return null }
  }
  return href.split('#')[0] || null
}

const extract = (html) => {
  const links = new Set()
  for (const m of html.matchAll(/href="([^"]+)"/g)) {
    const n = normalize(m[1])
    if (n) links.add(n)
  }
  const images = new Set()
  for (const m of html.matchAll(/<img[^>]+src="([^"]+)"/g)) images.add(m[1])
  for (const m of html.matchAll(/url\((?:'|")?(https?:\/\/[^)'"]+)/g)) images.add(m[1])
  return { links: [...links], images: [...images] }
}

while (queue.length && seen.size < maxPages) {
  const href = queue.shift()
  if (seen.has(href)) continue
  seen.set(href, null)
  const { status, text, error } = await fetchWithTimeout(base + href, 30000)
  seen.set(href, status)
  if (status !== 200) {
    badPages.push({ href, status, error })
    continue
  }
  const { links, images } = extract(text)
  for (const link of links) {
    if (!seen.has(link) && queue.length < maxPages * 3) queue.push(link)
  }
  // Check only distinct external images; local ones are served by the app.
  for (const src of images) {
    if (/^https?:\/\//i.test(src) && !imageChecks.has(src)) {
      imageChecks.set(src, null)
    }
  }
}

// Resolve external images with a bounded number of parallel HEAD/GET requests.
const urls = [...imageChecks.keys()]
for (let i = 0; i < urls.length; i += 8) {
  await Promise.all(urls.slice(i, i + 8).map(async (src) => {
    const result = await checkExternal(src)
    imageChecks.set(src, result)
    if (!result.ok) brokenImages.push({ src, ...result })
  }))
}

// Recheck discovered links for status (first pass only followed seeds/queue).
const linkStatuses = []
for (const href of seen.keys()) {
  if (seen.get(href) === 200) continue
  const { status } = await fetchWithTimeout(base + href, 20000)
  linkStatuses.push({ href, status })
  if (status >= 400) brokenLinks.push({ href, status })
}

const report = {
  base,
  pagesChecked: seen.size,
  pageStatuses: Object.fromEntries(seen),
  badPages,
  brokenLinks,
  brokenImages,
  externalImagesChecked: urls.length,
  externalImagesOk: urls.length - brokenImages.length,
}
const out = path.join(process.cwd(), 'scripts/tmp/site-audit.json')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify(report, null, 2))
console.log(JSON.stringify({
  pagesChecked: report.pagesChecked,
  badPages: badPages.length,
  brokenLinks: brokenLinks.length,
  externalImagesChecked: urls.length,
  brokenImages: brokenImages.length,
  out,
}, null, 2))
if (brokenLinks.length) console.log('Broken links:', brokenLinks.slice(0, 50))
if (brokenImages.length) console.log('Broken images:', brokenImages.slice(0, 30))
