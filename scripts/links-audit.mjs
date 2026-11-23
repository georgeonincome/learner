/**
 * links-audit.mjs — crawl every sitemap URL and report dead controls:
 *   · anchors with href="#" (or empty)
 *   · internal links that resolve to a non-200 route
 *   · images whose src returns a non-200
 * Usage: node scripts/links-audit.mjs [--base http://127.0.0.1:3000]
 */
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from '@playwright/test'

const ROOT = process.cwd()
const SITEMAP = path.resolve(ROOT, '..', '_reference', 'sitemap.xml')
const BASE = (() => {
  const i = process.argv.indexOf('--base')
  return i >= 0 ? process.argv[i + 1] : process.env.BASE || 'http://127.0.0.1:3000'
})()

const xml = fs.readFileSync(SITEMAP, 'utf8')
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1].trim()).pathname)

const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } })

/** Cache of HTTP status for internal paths. */
const statusCache = new Map()
async function statusFor(pathname) {
  if (statusCache.has(pathname)) return statusCache.get(pathname)
  const url = /^[a-z][a-z0-9+.-]*:\/\//i.test(pathname) ? pathname : BASE + pathname
  let status = 0
  try {
    const res = await fetch(url, { redirect: 'follow' })
    status = res.status
  } catch {
    status = 0
  }
  statusCache.set(pathname, status)
  return status
}

const findings = []
let i = 0
for (const pathname of urls) {
  i++
  const page = await context.newPage()
  try {
    await page.goto(BASE + pathname, { waitUntil: 'domcontentloaded', timeout: 90_000 })
    await page.waitForTimeout(400)
  } catch {
    findings.push({ route: pathname, kind: 'goto', detail: 'navigation failed' })
    await page.close()
    continue
  }

  const items = await page.evaluate(() => {
    const anchors = [...document.querySelectorAll('a[href]')].map((a) => ({
      href: a.getAttribute('href') || '',
      text: (a.textContent || '').trim().slice(0, 40),
    }))
    const imgs = [...document.querySelectorAll('img[src]')].map((img) => ({
      src: img.getAttribute('src') || '',
      alt: img.getAttribute('alt') || '',
    }))
    return { anchors, imgs }
  })
  await page.close()

  for (const a of items.anchors) {
    if (a.href === '#' || a.href === '') {
      findings.push({ route: pathname, kind: 'dead-anchor', detail: `text="${a.text}" href="${a.href}"` })
      continue
    }
    if (/^(https?:|mailto:|tel:|#)/.test(a.href)) continue
    const target = a.href.split('#')[0].split('?')[0] || '/'
    const status = await statusFor(target)
    if (status !== 200) findings.push({ route: pathname, kind: 'broken-link', detail: `${a.href} -> ${status} (text="${a.text}")` })
  }
  for (const img of items.imgs) {
    if (/^data:/.test(img.src)) continue
    const status = await statusFor(img.src)
    if (status !== 200) findings.push({ route: pathname, kind: 'broken-image', detail: `${img.src} -> ${status}` })
  }
  console.log(`${String(i).padStart(3)}/${urls.length} ${pathname} anchors=${items.anchors.length} imgs=${items.imgs.length}`)
}

await browser.close()

const byKind = findings.reduce((acc, f) => ((acc[f.kind] = (acc[f.kind] || 0) + 1), acc), {})
console.log('\n=== SUMMARY ===')
console.log(`pages crawled ${urls.length}`)
console.log(`findings    ${findings.length}`)
console.log(`by kind     ${JSON.stringify(byKind)}`)
const limit = Number(process.env.LIMIT || 40)
for (const f of findings.slice(0, limit)) console.log(`  ${f.kind.padEnd(13)} ${f.route}  ${f.detail}`)
if (findings.length > limit) console.log(`  … and ${findings.length - limit} more`)
fs.writeFileSync(path.join(ROOT, 'links-audit.json'), JSON.stringify({ at: new Date().toISOString(), findings }, null, 2))
console.log('\nwrote links-audit.json')
