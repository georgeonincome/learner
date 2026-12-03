import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const OUT = 'scripts/tmp/cap834/live'
fs.mkdirSync(OUT, { recursive: true })
const b = await chromium.connectOverCDP('http://172.17.32.1:9222')
const ctx = b.contexts()[0]
const p = ctx.pages().find((pg) => pg.url().includes('savvypro.org')) || await ctx.newPage()
await p.bringToFront()

function slug(url) {
  const u = new URL(url)
  let s = u.pathname.replace(/^\/+|\/+$/g, '').replaceAll('/', '_') || 'home'
  if (s.includes('%20')) s = 'home'
  if (u.search) s += '__' + u.search.replace(/[?&=]/g, '_').slice(0, 50)
  return s.slice(0, 130)
}

async function capture(url) {
  const name = slug(url)
  const dir = path.join(OUT, name)
  if (fs.existsSync(path.join(dir, 'rendered.html'))) { return { name, skipped: true } }
  fs.mkdirSync(dir, { recursive: true })
  const api = []
  const onResp = async (resp) => { try { const u = resp.url(); const ct = resp.headers()['content-type'] || ''; if (u.includes('/api/') && (ct.includes('json') || ct.includes('text'))) api.push({ url: u, status: resp.status(), method: resp.request().method(), body: await resp.text().catch(() => '') }) } catch {} }
  p.on('response', onResp)
  let status = 0
  try { const r = await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => { return null }); status = r?.status() || 0 } catch (e) {}
  await p.waitForTimeout(3000)
  p.off('response', onResp)
  let html = ''
  try { html = await p.content() } catch { html = '' }
  if (!html || html.length < 500) { fs.rmSync(dir, { recursive: true, force: true }); return { name, status, empty: true } }
  fs.writeFileSync(path.join(dir, 'rendered.html'), html)
  fs.writeFileSync(path.join(dir, 'inline.css'), await p.evaluate(() => [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n')).catch(() => ''))
  const css = await p.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.href)).catch(() => []); fs.writeFileSync(path.join(dir, 'css-links.json'), JSON.stringify(css, null, 1))
  const js = await p.evaluate(() => [...document.querySelectorAll('script[src]')].map((s) => s.src)).catch(() => []); fs.writeFileSync(path.join(dir, 'script-srcs.json'), JSON.stringify(js, null, 1))
  fs.writeFileSync(path.join(dir, 'api.json'), JSON.stringify(api, null, 1))
  const title = await p.title().catch(() => '')
  console.log(`[${status}] ${name.slice(0, 40).padEnd(40)} html=${String(html.length).padStart(7)} api=${api.length} "${title.slice(0, 40)}"`)
  return { name, status }
}

const links = JSON.parse(fs.readFileSync(path.join(OUT, 'all-links.json'), 'utf8'))
// skip signin (already authed), skip duplicates that resolve to home
const skip = new Set(['https://www.savvypro.org/signin', 'https://www.savvypro.org/signin/', 'https://www.savvypro.org/%20https://www.savvypro.org/home'])
let ok = 0, fail = 0
for (const url of links) {
  if (skip.has(url)) continue
  const r = await capture(url)
  if (r.empty || r.status === 0) fail++; else ok++
}
console.log(`\nDONE ok=${ok} fail=${fail}`)
await b.close()