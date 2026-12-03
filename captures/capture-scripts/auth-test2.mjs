import { chromium } from '@playwright/test'
import fs from 'node:fs'

const OUT = 'scripts/tmp/cap834/auth'
fs.mkdirSync(OUT, { recursive: true })

const REFRESH = 's:eyJtZXNzYWdlIjoiOGVhMTIxZmFhNTkxMjVkYmRhZmY0Y2E4OTlmMWE2YjZjZmJiM2I3Mjc2NTI0NDY4MTdhYTg4Yjk4M2Q2YjNjNCIsInB1cnBvc2UiOiJfX0hvc3QtcmVmcmVzaCJ9.6ubCN4IGcEL9TP1ImsXXV6PrqjfBpY9EGkKpFr5FTUA'
const STEWID = 's:eyJtZXNzYWdlIjoiY214NXRwZXB5MGcwaTAxejc5YWk3N2drdiIsInB1cnBvc2UiOiJzd3VpZCJ9.E6cJPo_mlneZYi60dNiw0im2lKMnKlUZ1pg2Y7vECaA'
const RUCCD = 's:eyJtZXNzYWdlIjoiWk0iLCJwdXJwb3NlIjoicnVjY2QifQ.q6nTuJpC5Y_ObLp37_gpIeBwqR8PZlSPGGwvoxd0dEk'
const url = 'https://www.savvypro.org/'
const domain = 'savvypro.ezycourse.com'

// Natural headless UA (no override) — consistent TLS fingerprint.
const b = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-gpu'] })
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
await ctx.addCookies([
  { name: '__Host-refresh', value: REFRESH, url, secure: true, httpOnly: true, sameSite: 'Lax' },
  { name: 'stewid', value: STEWID, domain, path: '/' },
  { name: 'ruccd', value: RUCCD, domain, path: '/' },
])
const p = await ctx.newPage()
const r = await p.goto('https://www.savvypro.org/community/savvypro-starter-chatgroup-834/', { waitUntil: 'domcontentloaded', timeout: 60000 })
const status = r?.status() || 0
await p.waitForTimeout(6000)
const html = await p.content()
fs.writeFileSync(OUT + '/nat.html', html)
const probe = await p.evaluate(() => ({
  blocked: document.body.innerText.includes('Request Blocked'),
  hasComposer: /Write something/i.test(document.body.innerText),
  hasGeorge: document.body.innerText.includes('George'),
  hasMembers: document.body.innerText.includes('Members'),
  title: document.title,
  len: document.body.innerText.length,
}))
console.log('STATUS', status, JSON.stringify(probe))
const setCookies = await ctx.cookies()
fs.writeFileSync(OUT + '/cookies-nat.json', JSON.stringify(setCookies, null, 1))
console.log('cookies:', setCookies.map((c) => c.name).join(', '))
const freshAccess = setCookies.find((c) => c.name === '__Host-access')
console.log('fresh access present:', !!freshAccess)
await b.close()