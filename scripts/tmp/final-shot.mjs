import { chromium } from 'playwright'
const browser = await chromium.launch()
const shots = [
  { route: '/signin', name: 'final_signin', vp: { width: 1366, height: 900 }, full: false },
  { route: '/signup', name: 'final_signup', vp: { width: 1366, height: 900 }, full: false },
  { route: '/cart', name: 'final_cart', vp: { width: 1366, height: 900 }, full: false },
  { route: '/checkout?product_id=50151&product_type=book', name: 'final_checkout', vp: { width: 1366, height: 900 }, full: false, cookie: true },
  { route: '/checkout?product_id=50151&product_type=book', name: 'final_checkout_targetvp', vp: { width: 1358, height: 681 }, full: false, cookie: true },
]
for (const s of shots) {
  const page = await browser.newPage({ viewport: s.vp, deviceScaleFactor: 1 })
  if (s.cookie) await page.context().addCookies([{ name: 'lena_session', value: 'dummy', url: 'http://127.0.0.1:3001' }])
  try {
    await page.goto('http://127.0.0.1:3001' + s.route, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `scripts/tmp/${s.name}.png`, fullPage: s.full })
    console.log('shot', s.name)
  } catch (e) { console.log('ERR', s.name, e.message) }
  await page.close()
}
await browser.close()
