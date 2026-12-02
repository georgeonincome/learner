import { chromium } from '@playwright/test'
const BASE = process.env.OUR_BASE || 'http://127.0.0.1:3000'
const routes = process.argv.slice(2)
const browser = await chromium.launch({ headless:true, executablePath:'/usr/bin/chromium-browser', args:['--no-sandbox','--disable-gpu'] })
for (const r of routes) {
  const page = await browser.newPage({ viewport:{width:1280,height:900} })
  await page.goto(BASE+r, { waitUntil:'domcontentloaded', timeout:60000 })
  await page.waitForTimeout(300)
  const d = await page.evaluate(()=>{
    const main=document.querySelector('main#__next-content')||document.querySelector('main')
    const hdr=document.querySelector('header')
    const h1=main?.querySelector('h1')||document.querySelector('h1')
    const cs=h1?getComputedStyle(h1):null
    return { total:main?Math.round(main.getBoundingClientRect().height):null, headerH:hdr?Math.round(hdr.getBoundingClientRect().height):null,
      h1fs:cs?Math.round(parseFloat(cs.fontSize)):null, h1fw:cs?.fontWeight, h1text:h1?.textContent?.slice(0,50),
      nSec:main?[...main.children].filter(e=>e.tagName.toLowerCase()==='section').length:null }
  })
  console.log(r, JSON.stringify(d))
  await page.close()
}
await browser.close()