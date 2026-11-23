import { loadPageBlocks } from '@/lib/pageblocks/load'
import { pageCss } from '@/lib/pageblocks/css'

const slug = process.argv[2] ?? 'home'
const page = loadPageBlocks(slug)
if (!page) {
  console.log('no record for', slug)
  process.exit(0)
}
const css = pageCss(page.nodes as never)
console.log(`slug=${page.slug} nodes=${Object.keys(page.nodes).length} cssBytes=${css.length}`)
console.log('--- first 1800 chars ---')
console.log(css.slice(0, 1800))
console.log('--- media query counts ---')
console.log('tablet blocks:', (css.match(/@media \(max-width: 991px\)/g) ?? []).length)
console.log('mobile blocks:', (css.match(/@media \(max-width: 767px\)/g) ?? []).length)
