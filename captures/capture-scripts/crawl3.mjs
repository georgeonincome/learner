import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const OUT = 'scripts/tmp/cap834/live'
fs.mkdirSync(OUT, { recursive: true })
const b = await chromium.connectOverCDP('http://172.17.32.1:9222')
const ctx = b.contexts()[0]
const p = ctx.pages().find((pg) => pg.url().includes('savvypro.org')) || await ctx.newPage()

async function capture(url, name) {
  const dir = path.join(OUT, name); fs.mkdirSync(dir, { recursive: true })
  const apiResponses = []
  const onResp = async (resp) => {
    try {
      const u = resp.url(); const ct = resp.headers()['content-type'] || ''
      if (u.includes('/api/') && (ct.includes('json') || ct.includes('text'))) {
        apiResponses.push({ url: u, status: resp.status(), method: resp.request().method(), body: await resp.text().catch(() => '') })
      }
    } catch {}
  }
  p.on('response', onResp)
  let status = 0
  try { const r = await p.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => { console.log('  warn', e.message.slice(0, 40)); return null }); status = r?.status() || 0 } catch (e) { console.log('  err', e.message.slice(0, 50)) }
  await p.waitForTimeout(4000)
  p.off('response', onResp)
  const html = await p.content(); fs.writeFileSync(path.join(dir, 'rendered.html'), html)
  fs.writeFileSync(path.join(dir, 'inline.css'), await p.evaluate(() => [...document.querySelectorAll('style')].map((s) => s.textContent).join('\n')))
  const cssLinks = await p.evaluate(() => [...document.querySelectorAll('link[rel=stylesheet]')].map((l) => l.href)); fs.writeFileSync(path.join(dir, 'css-links.json'), JSON.stringify(cssLinks, null, 1))
  const scripts = await p.evaluate(() => [...document.querySelectorAll('script[src]')].map((s) => s.src)); fs.writeFileSync(path.join(dir, 'script-srcs.json'), JSON.stringify(scripts, null, 1))
  fs.writeFileSync(path.join(dir, 'api.json'), JSON.stringify(apiResponses, null, 1))
  console.log(`[${status}] ${name.padEnd(24)} html=${String(html.length).padStart(7)} css=${cssLinks.length} js=${scripts.length} api=${apiResponses.length}  "${await p.title()}"`)
}

// capture all 5 courses' watch pages
const courses = [
  ['15481', '1232862'],
]
// get the rest from api
const api = JSON.parse(fs.readFileSync(path.join(OUT, 'dash-courses/api.json'), 'utf8'))
const listResp = api.find((a) => a.url.includes('getAllCourseList'))
const data = JSON.parse(listResp.body)
function findList(o){ if(Array.isArray(o)&&o&&o[0]&&o[0].watch_link)return o; if(o&&typeof o==='object'){for(const v of Object.values(o)){const r=findList(v);if(r)return r}} return null }
const lst = findList(data)
for (const c of lst) await capture('https://www.savvypro.org' + c.watch_link, 'watch-' + c.id)

// capture a reader page if a lesson link is discovered
const watchApi = JSON.parse(fs.readFileSync(path.join(OUT, 'watch-15481/api.json'), 'utf8'))
fs.writeFileSync(path.join(OUT, 'watch-api-urls.json'), JSON.stringify(watchApi.map((a) => a.url), null, 1))
console.log('watch API endpoints:')
for (const a of watchApi) console.log('  ', a.method, String(a.url).slice(0, 120))

await b.close()