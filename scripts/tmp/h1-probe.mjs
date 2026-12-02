import { chromium } from '@playwright/test'
const BASE = process.env.OUR_BASE || 'http://127.0.0.1:3100'
const browser = await chromium.launch({ headless:true, executablePath:'/usr/bin/chromium-browser', args:['--no-sandbox','--disable-gpu'] })
const page = await browser.newPage({ viewport:{width:1280,height:900} })
await page.goto(BASE+'/', { waitUntil:'networkidle', timeout:60000 }).catch(()=>{})
await page.waitForTimeout(600)
const d = await page.evaluate(()=>{
  const h1=document.querySelector('main h1')
  const matches=[]
  for (const sheet of document.styleSheets){
    let rules; try{rules=sheet.cssRules}catch(e){continue}
    for (const r of rules){
      if (r.selectorText && /h1|font-hero|text-/.test(r.selectorText)) {
        try{ if(h1.matches(r.selectorText) && r.style.fontSize) matches.push({sel:r.selectorText, fs:r.style.fontSize}) }catch(e){}
      }
    }
  }
  const cs=getComputedStyle(h1)
  return { matches, computedFs: cs.fontSize, cls: h1.className }
})
console.log(JSON.stringify(d,null,2))
await browser.close()