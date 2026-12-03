import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const OUT = 'scripts/tmp/cap834/live'
const b = await chromium.connectOverCDP('http://172.17.32.1:9222')
const ctx = b.contexts()[0]
const p = ctx.pages().find((pg) => pg.url().includes('savvypro.org')) || await ctx.newPage()
await p.bringToFront()
const ORIGIN = 'https://www.savvypro.org'

async function capture(url, name) {
  const dir = path.join(OUT, name)
  if (fs.existsSync(path.join(dir, 'rendered.html'))) return console.log('skip', name)
  fs.mkdirSync(dir, { recursive: true })
  const api = []
  const onResp = async (resp) => { try { const u = resp.url(); const ct = resp.headers()['content-type'] || ''; if (u.includes('/api/') && (ct.includes('json') || ct.includes('text'))) api.push({ url: u, status: resp.status(), method: resp.request().method(), body: await resp.text().catch(() => '') }) } catch {} }
  p.on('response', onResp)
  let status = 0
  try { const r = await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => null); status = r?.status() || 0 } catch {}
  await p.waitForTimeout(3500)
  p.off('response', onResp)
  const html = await p.content().catch(() => '')
  fs.writeFileSync(path.join(dir, 'rendered.html'), html)
  fs.writeFileSync(path.join(dir, 'inline.css'), await p.evaluate(() => [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n')).catch(() => ''))
  const css = await p.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.href)).catch(() => []); fs.writeFileSync(path.join(dir, 'css-links.json'), JSON.stringify(css, null, 1))
  const js = await p.evaluate(() => [...document.querySelectorAll('script[src]')].map((s) => s.src)).catch(() => []); fs.writeFileSync(path.join(dir, 'script-srcs.json'), JSON.stringify(js, null, 1))
  fs.writeFileSync(path.join(dir, 'api.json'), JSON.stringify(api, null, 1))
  console.log(`[${status}] ${name.padEnd(28)} html=${String(html.length).padStart(7)} api=${api.length} "${(await p.title().catch(() => '')).slice(0, 38)}"`)
}

const courses = [
  ['3140', '3842942'], ['4870', '3842948'], ['4871', '3842945'], ['4881', '3842944'],
  ['4882', '3842943'], ['4886', '3842947'], ['4888', '3842946'],
]
for (const [cid, eid] of courses) await capture(`${ORIGIN}/student/courses/${cid}/watch?enrollment_id=${eid}`, `bundle-watch-${cid}`)
await b.close()