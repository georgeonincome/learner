import { chromium } from '@playwright/test'
import fs from 'node:fs'

const OUT = 'scripts/tmp/cap834/auth'
fs.mkdirSync(OUT, { recursive: true })

// Cookies captured from the logged-in browser session.
const ACCESS = 'eyJtZXNzYWdlIjoiZXlKaGJHY2lPaUpTVXpJMU5pSXNJblI1Y0NJNklrcFhWQ0lzSW10cFpDSTZJbXRsZVMxa05UWmlZelJsTmlKOS5leUp6ZFdJaU9pSXhNRFU1TmprNElpd2lhblJwSWpvaU9UZG1aREkxTW1FdE1XUm1NQzAwWVdaakxXSmpaVEV0WkRBME56WTJPRGRrWldVMUlpd2lhWE56SWpvaWFIUjBjSE02THk5bGVubGpiM1Z5YzJVdVkyOXRJaXdpWVhWa0lqb2laWHA1T21Gd2FTSXNJbWxoZENJNk1UYzVOakU1TnprNU5Dd2libUptSWpveE56azJNVGszT1RrMExDSjBiMnRsYmxSNWNHVWlPaUpoWTJObGMzTWlMQ0psZUhBaU9qRTNPVFl4T1RneU9UUjkuSjAtRFJPMjh6S2o0ZWNrY3lWZEhYbFVHRHY5NkdmRUlhcDgyN0hqdU5QaVJBQWstTk8tU0FSa3Z2VXpFZDU3UTVwWjY4VmtIcG5LdlRNWVVtUl9IeS1uUFpsTjJWMGQ4clhlM0VCZE9naW4zVnZRa3N6djdtNTVuRjVBaTFaVTBwRjhTYUhmTmlZZWN5RnJndVFvYUJOZEV5UWdiRzgxSkNpNnZWUlBjMDFRQldicm1UMy1YRlBLZ2l1YVRVbXR0dXU3bkZvcUtWSEM2bllsdDRjejNnRllXOWVwbkE4OTU1T0F2akdxcXliT05HUzNZT1d0aUo0RnZaSkNVRjNqNE1wS2NxN2JMWHJ5RExyZHFzbWNERTMwb3lQSUpWdHZtSXZCM2ZhWkVWdndveHpSeW84VHl5RE9YVGozMkxVb1hQYXNzeVBjMjhjMGU1b3BZM0FGRl9acDNEWVRXWHJ6dXctdGlyWk16MndLXzJtaFZadHU2MWtaU1VYU2tHTlhPWmhYQmhxZUVFRE56X282QXFDd3g4OUllUlZwbjJwd195UzJpTk9zZi1wSGU2cU9iWURYTTBHNTM3Z19SNVpLdWExM013Uk91SnZ1SUZ2SHdyc0pzelVsMkZxeEtYbC0ySXF2N3VsMVI5YjJxMnZWUDVZU3FpZ2hfa2RsSXd1RXFxM2p4TlZ2bDJldWJYRVFSbW4wQ0NNRGZ2RDZsWDFSOGpLSHl1Z1RHZVRqX3VEWTh0WEtLMmZKWGhwYzBTLTh5N21wYjh3eHVjai1PZy1DZWRqSVRhUERtQnZENzJwbWtHRTdLRkRIeEx5NU8wN3c4UWtaMmlXVVFramJfRDZrd3duT3hPNGtXdzF6Xzdha1psYlBJZHl2V3JKeFd1Wl9sX2thbUlXYXUzTDAiLCJwdXJwb3NlIjoiX19Ib3N0LWFjY2VzcyJ9.m-cofyWzilgK6EgaBdWoNt6Ml1LvBoq9y1woSZfLo48'
const REFRESH = 's:eyJtZXNzYWdlIjoiOGVhMTIxZmFhNTkxMjVkYmRhZmY0Y2E4OTlmMWE2YjZjZmJiM2I3Mjc2NTI0NDY4MTdhYTg4Yjk4M2Q2YjNjNCIsInB1cnBvc2UiOiJfX0hvc3QtcmVmcmVzaCJ9.6ubCN4IGcEL9TP1ImsXXV6PrqjfBpY9EGkKpFr5FTUA'
const STEWID = 's:eyJtZXNzYWdlIjoiY214NXRwZXB5MGcwaTAxejc5YWk3N2drdiIsInB1cnBvc2UiOiJzd3VpZCJ9.E6cJPo_mlneZYi60dNiw0im2lKMnKlUZ1pg2Y7vECaA'
const RUCCD = 's:eyJtZXNzYWdlIjoiWk0iLCJwdXJwb3NlIjoicnVjY2QifQ.q6nTuJpC5Y_ObLp37_gpIeBwqR8PZlSPGGwvoxd0dEk'
const DEFAULT = 'eyJtZXNzYWdlIjoiZGVmYXVsdCJ9'
const UUID1 = 'dd5fd440-8c67-4c51-8bd7-4f43192101a734f64c'
const UUID2 = 'a9718bb8-25a4-4829-908c-7c318e2690543b5e3a'

const domain = 'savvypro.ezycourse.com'
const url = 'https://savvypro.ezycourse.com/'
const cookies = [
  { name: '__Host-access', value: ACCESS, url, secure: true, httpOnly: true, sameSite: 'Lax' },
  { name: '__Host-refresh', value: REFRESH, url, secure: true, httpOnly: true, sameSite: 'Lax' },
  { name: 'stewid', value: STEWID, domain, path: '/' },
  { name: 'ruccd', value: RUCCD, domain, path: '/' },
  { name: 'default', value: DEFAULT, domain, path: '/' },
  { name: 'uuid', value: UUID1, domain, path: '/' },
  { name: 'uuid2', value: UUID2, domain, path: '/' },
]

const b = await chromium.launch({ executablePath: '/usr/bin/chromium-browser', args: ['--no-sandbox', '--disable-gpu'] })
const ctx = await b.newContext({
  userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
  viewport: { width: 1440, height: 900 },
})
await ctx.addCookies(cookies)
const p = await ctx.newPage()
const r = await p.goto('https://savvypro.ezycourse.com/community/savvypro-starter-chatgroup-834/', { waitUntil: 'domcontentloaded', timeout: 60000 })
const status = r?.status() || 0
await p.waitForTimeout(5000)
const html = await p.content()
fs.writeFileSync(OUT + '/test.html', html)
// detect auth: member composer / name
const probe = await p.evaluate(() => ({
  hasComposer: !!document.body.innerText.match(/Write something/i),
  hasGeorge: document.body.innerText.includes('George'),
  hasLogin: document.body.innerText.match(/STUDENT LOGIN|Log in/i)?.[0] || null,
  title: document.title,
  len: document.body.innerText.length,
}))
console.log('STATUS', status, JSON.stringify(probe))
// dump the cookies the server set (may include a refreshed access token)
const setCookies = await ctx.cookies()
fs.writeFileSync(OUT + '/cookies-after.json', JSON.stringify(setCookies, null, 1))
console.log('cookies after:', setCookies.map((c) => c.name).join(', '))
await b.close()