import { chromium } from 'playwright'
const routes = process.argv.slice(2)
const browser = await chromium.launch()
for (const route of routes) {
  const name = route.replace(/[^a-zA-Z0-9]/g, '_') || 'home'
  const page = await browser.newPage({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 })
  try {
    await page.goto('http://127.0.0.1:3001' + route, { waitUntil: 'domcontentloaded', timeout: 30000 })
    await page.waitForTimeout(1200)
    await page.screenshot({ path: `scripts/tmp/${name}.png`, fullPage: false })
    console.log('shot', route, '->', `scripts/tmp/${name}.png`)
  } catch (e) { console.log('ERR', route, e.message) }
  await page.close()
}
await browser.close()
