import path from 'node:path'
import fs from 'node:fs'
import { chromium } from '@playwright/test'
const ROOT = process.cwd()
const REF = path.resolve(ROOT, '..', '_reference', 'site', 'www.savvypro.org')
const CSS = path.resolve(ROOT, '..', '_reference', 'site', 'cdn.ezycourse.net', '_next', 'static', 'css')
const css = fs.readdirSync(CSS).filter(f=>f.endsWith('.css')).map(f=>fs.readFileSync(path.join(CSS,f),'utf8')).join('\n')
const files = process.argv.slice(2)
const browser = await chromium.launch({ headless:true, executablePath:'/usr/bin/chromium-browser', args:['--no-sandbox','--disable-gpu'] })
for (const file of files) {
  const p = path.join(REF,file)
  if(!fs.existsSync(p)){console.log(file,'MISSING');continue}
  const html = fs.readFileSync(p,'utf8').replace(/<link[^>]+rel="stylesheet"[^>]*>/gi,'').replace(/<script[\s\S]*?<\/script>/gi,'')
  const out=[file]
  for (const width of [390,768,1280]) {
    const page = await browser.newPage({ viewport:{width,height:900} })
    await page.setContent(`<style>${css}</style>${html}`, { waitUntil:'domcontentloaded', timeout:30000 })
    const d = await page.evaluate(()=>{
      let best=null,bc=0
      for(const el of document.querySelectorAll('div,main,section')){const c=[...el.children].filter(x=>/^[0-9a-f]{8}-[0-9a-f-]{20,}$/i.test(x.id||'')).length;if(c>bc){best=el;bc=c}}
      const root=best||document.body
      const h1=root.querySelector('h1')||document.querySelector('h1')
      const h2=root.querySelector('h2')||document.querySelector('h2')
      const g=(el)=>{if(!el)return null;const cs=getComputedStyle(el);return Math.round(parseFloat(cs.fontSize))}
      return {h1:g(h1),h2:g(h2),total:Math.round(root.getBoundingClientRect().height)}
    })
    out.push(`${width}:h1=${d.h1},h2=${d.h2},tot=${d.total}`)
    await page.close()
  }
  console.log(out.join('  |  '))
}
await browser.close()