import { chromium } from 'playwright'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1366, height: 900 }, deviceScaleFactor: 1 })
await p.goto('http://127.0.0.1:3001/cart', { waitUntil: 'networkidle', timeout: 30000 }).catch(()=>{})
await p.waitForTimeout(3000)
await p.screenshot({ path: 'scripts/tmp/final_cart2.png' })
console.log(await p.locator('body').innerText().then(t=>t.slice(0,300)))
await b.close()
