import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const OUT = 'scripts/tmp/cap834/live'
fs.mkdirSync(OUT, { recursive: true })
const b = await chromium.connectOverCDP('http://172.17.32.1:9222')
const ctx = b.contexts()[0]
const p = ctx.pages().find((pg) => pg.url().includes('savvypro.org')) || await ctx.newPage()
await p.bringToFront()

const ORIGIN = 'https://www.savvypro.org'

async function getLinks(url) {
  await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {})
  await p.waitForTimeout(2500)
  return await p.evaluate((origin) => {
    const s = new Set()
    document.querySelectorAll('a[href]').forEach((a) => { const h = a.href; if (h.startsWith(origin) && !h.startsWith('javascript')) s.add(h.split('#')[0]) })
    return [...s]
  }, ORIGIN)
}

// Discover from key hubs
const hubs = [
  '/student/dashboard/',
  '/student/dashboard/courses',
  '/student/dashboard/memberships',
  '/student/dashboard/profile',
  '/student/dashboard/certificates',
  '/books',
  '/',
]
const allLinks = new Set()
for (const h of hubs) {
  const ls = await getLinks(ORIGIN + h)
  ls.forEach((l) => allLinks.add(l))
  console.log(`discovered from ${h}: ${ls.length}`)
}
fs.writeFileSync(path.join(OUT, 'all-links.json'), JSON.stringify([...allLinks].sort(), null, 1))
console.log('TOTAL unique internal links:', allLinks.size)
for (const l of [...allLinks].sort()) console.log('  ', l)
await b.close()