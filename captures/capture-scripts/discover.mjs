import { chromium } from '@playwright/test'
import fs from 'node:fs'

const OUT = 'scripts/tmp/cap834/live'
fs.mkdirSync(OUT, { recursive: true })

const b = await chromium.connectOverCDP('http://172.17.32.1:9222')
const ctx = b.contexts()[0]
const pages = ctx.pages()
const p = pages.find((pg) => pg.url().includes('savvypro.org/community')) || pages.find((pg) => pg.url().includes('savvypro.org'))

// Discover internal links + nav items from the live authenticated DOM.
const discover = await p.evaluate(() => {
  const links = new Set()
  document.querySelectorAll('a[href]').forEach((a) => {
    const h = a.href
    if (h.startsWith(location.origin) && !h.startsWith('javascript')) links.add(h)
  })
  // also top-level nav text
  const navText = [...document.querySelectorAll('nav a, header a, ._stMenu_mdl_txt')].map((a) => ({ t: a.innerText.trim(), h: a.href }))
  return { links: [...links], navText, origin: location.origin }
})
fs.writeFileSync(OUT + '/discover.json', JSON.stringify(discover, null, 1))
console.log('origin', discover.origin)
console.log('internal links:', discover.links.length)
console.log('nav items:')
for (const n of discover.navText) console.log('  ', n.t, '->', n.h)
console.log('--- all internal links ---')
for (const l of discover.links) console.log('  ', l)
await b.close()