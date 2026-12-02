import path from 'node:path'
import fs from 'node:fs'
import { chromium } from '@playwright/test'
const ROOT = process.cwd()
const REF = path.resolve(ROOT, '..', '_reference', 'site', 'www.savvypro.org')
const CSS = path.resolve(ROOT, '..', '_reference', 'site', 'cdn.ezycourse.net', '_next', 'static', 'css')
const css = fs.readdirSync(CSS).filter(f=>f.endsWith('.css')).map(f=>fs.readFileSync(path.join(CSS,f),'utf8')).join('\n')
const file = process.argv[2] || 'index.html'
const html = fs.readFileSync(path.join(REF,file),'utf8').replace(/<link[^>]+rel="stylesheet"[^>]*>/gi,'').replace(/<script[\s\S]*?<\/script>/gi,'')
const browser = await chromium.launch({ headless:true, executablePath:'/usr/bin/chromium-browser', args:['--no-sandbox','--disable-gpu'] })
for (const width of [390,768,1280,1440]) {
  const page = await browser.newPage({ viewport:{width,height:900} })
  await page.setContent(`<style>${css}</style>${html}`, { waitUntil:'domcontentloaded', timeout:30000 })
  const data = await page.evaluate(() => {
    let best=null,bc=0
    for (const el of document.querySelectorAll('div,main,section')){const c=[...el.children].filter(x=>/^[0-9a-f]{8}-[0-9a-f-]{20,}$/i.test(x.id||'')).length;if(c>bc){best=el;bc=c}}
    const root=best||document.body
    const secs=[...root.children].filter(e=>e.tagName.toLowerCase()==='section')
    const g=(sel)=>{const el=root.querySelector(sel)||document.querySelector(sel);if(!el)return null;const cs=getComputedStyle(el);return {fs:Math.round(parseFloat(cs.fontSize)),fw:cs.fontWeight,lh:cs.lineHeight,color:cs.color,ff:cs.fontFamily.split(',')[0].replace(/["']/g,'')}}
    return { total:Math.round(root.getBoundingClientRect().height), sections:secs.map(s=>Math.round(s.getBoundingClientRect().height)), h1:g('h1'),h2:g('h2'),h3:g('h3'),p:g('p') }
  })
  console.log(`\n== ${file} @ ${width} == total ${data.total}`)
  console.log('  sections:', data.sections.join(', '))
  console.log('  h1:', JSON.stringify(data.h1))
  console.log('  h2:', JSON.stringify(data.h2))
  console.log('  h3:', JSON.stringify(data.h3))
  console.log('  p :', JSON.stringify(data.p))
  await page.close()
}
await browser.close()