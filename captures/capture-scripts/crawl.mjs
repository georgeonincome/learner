import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const OUT = 'scripts/tmp/cap834/live'
fs.mkdirSync(OUT, { recursive: true })

const b = await chromium.connectOverCDP('http://172.17.32.1:9222')
const ctx = b.contexts()[0]
const existing = ctx.pages()
const p = existing.find((pg) => pg.url().includes('savvypro.org/community')) || existing.find((pg) => pg.url().includes('savvypro.org')) || await ctx.newPage()

function slug(url) {
  try {
    const u = new URL(url)
    let s = u.pathname.replace(/^\/+|\/+$/g, '').replaceAll('/', '_') || 'home'
    if (u.search) s += '__' + u.search.replace(/[?&=]/g, '_').slice(0, 60)
    return s.slice(0, 120)
  } catch { return 'page' }
}

async function capture(url, name) {
  const dir = path.join(OUT, name)
  fs.mkdirSync(dir, { recursive: true })
  const apiResponses = []
  const otherResponses = []
  const onResp = async (resp) => {
    try {
      const u = resp.url()
      const ct = resp.headers()['content-type'] || ''
      if (u.includes('/api/') && (ct.includes('json') || ct.includes('text'))) {
        const body = await resp.text().catch(() => '')
        apiResponses.push({ url: u, status: resp.status(), ct, body })
      } else if (u === url || u.startsWith('http') && (ct.includes('text/html'))) {
        // main document handled separately
      }
    } catch {}
  }
  p.on('response', onResp)
  let status = 0
  try {
    const r = await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => { console.log('  goto warn', e.message.slice(0, 60)); return null })
    status = r?.status() || 0
  } catch (e) { console.log('  nav err', e.message.slice(0, 80)) }
  await p.waitForTimeout(3500)
  p.off('response', onResp)

  const html = await p.content()
  fs.writeFileSync(path.join(dir, 'rendered.html'), html)

  // inline styles
  const inlineCss = await p.evaluate(() => [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n'))
  fs.writeFileSync(path.join(dir, 'inline.css'), inlineCss)

  // linked stylesheets — fetch their CSS text via the page context
  const cssLinks = await p.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.href))
  fs.writeFileSync(path.join(dir, 'css-links.json'), JSON.stringify(cssLinks, null, 1))

  // script srcs
  const scripts = await p.evaluate(() => [...document.querySelectorAll('script[src]')].map((s) => s.src))
  fs.writeFileSync(path.join(dir, 'script-srcs.json'), JSON.stringify(scripts, null, 1))

  // API data
  fs.writeFileSync(path.join(dir, 'api.json'), JSON.stringify(apiResponses, null, 1))

  const probe = await p.evaluate(() => ({
    title: document.title,
    len: document.body.innerText.length,
    text: document.body.innerText.slice(0, 200),
  }))
  console.log(`[${status}] ${name}  html=${html.length} css=${cssLinks.length} js=${scripts.length} api=${apiResponses.length}  "${probe.title}"`)
  return { status, apiCount: apiResponses.length }
}

const targets = [
  ['https://www.savvypro.org/community/savvypro-starter-chatgroup-834/', 'community-834'],
  ['https://www.savvypro.org/student/dashboard/', 'dashboard'],
]

for (const [url, name] of targets) {
  await capture(url, name)
}

// discover links from dashboard
const dashLinks = await p.evaluate(() => {
  const s = new Set()
  document.querySelectorAll('a[href]').forEach((a) => { if (a.href.startsWith(location.origin)) s.add(a.href) })
  return [...s]
})
fs.writeFileSync(path.join(OUT, 'dashboard-links.json'), JSON.stringify(dashLinks, null, 1))
console.log('dashboard links:', dashLinks.length)
for (const l of dashLinks) console.log('  ', l)

await b.close()