/** Audit every app route against the design-system shell. */
import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const APP = path.join(ROOT, 'src/app')

const rows = []
const walk = (dir) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) { walk(full); continue }
    if (e.name !== 'page.tsx') continue
    const rel = path.relative(APP, path.dirname(full)).replace(/\\/g, '/')
    const route = rel === '.' ? '/' : `/${rel}`
    const txt = fs.readFileSync(full, 'utf8')
    const imported = (p) => new RegExp(`from '${p}'`).test(txt)
    rows.push({
      route,
      bytes: txt.length,
      template: imported('@/components/templates/TemplatePage'),
      surface: imported('@/components/layout/AppSurface'),
      header: imported('@/components/layout/SiteHeader') || imported('@/components/layout/Header'),
      footer: imported('@/components/layout/Footer'),
      h1: /<h1[\s>]/.test(txt),
      slug: (txt.match(/slug="([^"]+)"/) ?? [])[1] ?? null,
      blocks: imported('@/components/pageblocks/PageBlocks'),
      dynamic: /export const dynamic/.test(txt),
      children: /children\?:/.test(txt),
    })
  }
}
walk(APP)

const pages = rows
console.log('page routes:', pages.length)
const withShell = pages.filter((r) => r.template || r.surface).length
console.log('wrapped in TemplatePage/AppSurface:', withShell)
console.log('bare (no shell):', pages.length - withShell)
console.log('has h1:', pages.filter((r) => r.h1).length)
console.log('')
console.log('--- bare routes ---')
for (const r of pages.filter((r) => !r.template && !r.surface)) {
  console.log(`  ${r.route}  (${r.bytes}b) h1=${r.h1}`)
}
console.log('')
console.log('--- wrapped but no h1 ---')
for (const r of pages.filter((r) => (r.template || r.surface) && !r.h1)) {
  console.log(`  ${r.route}`)
}
fs.writeFileSync('/home/george_jackson/.hermes/cache/scratch/route-audit.json', JSON.stringify(pages, null, 1))
