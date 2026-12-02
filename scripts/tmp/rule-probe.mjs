import { chromium } from '@playwright/test'
const BASE = process.env.OUR_BASE || 'http://127.0.0.1:3000'
const browser = await chromium.launch({ headless:true, executablePath:'/usr/bin/chromium-browser', args:['--no-sandbox','--disable-gpu'] })
const page = await browser.newPage({ viewport:{width:1280,height:900} })
const cssResponses=[]
page.on('response', r=>{ if(r.url().includes('.css')) cssResponses.push(r.url()) })
await page.goto(BASE+'/', { waitUntil:'networkidle', timeout:60000 }).catch(()=>{})
await page.waitForTimeout(500)
const d = await page.evaluate(()=>{
  const img=document.querySelector('header img')
  // find matching rules
  const matches=[]
  for (const sheet of document.styleSheets){
    let rules; try{rules=sheet.cssRules}catch(e){continue}
    for (const r of rules){
      if (r.selectorText && r.selectorText.includes('max-h')) {
        try{ if(img.matches(r.selectorText)) matches.push({sel:r.selectorText, css:r.style.cssText.slice(0,80)}) }catch(e){}
      }
    }
  }
  return { matches, sheets: document.styleSheets.length }
})
console.log('css loaded:', cssResponses)
console.log(JSON.stringify(d,null,2))
await browser.close()