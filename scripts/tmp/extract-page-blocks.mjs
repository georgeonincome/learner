/**
 * Extract the reference page-builder trees from the captured __NEXT_DATA__ into
 * src/content/pages/<slug>.json — the data layer for a faithful block renderer.
 *
 * Source: .hermes/cache/scratch/savvypro-audit/next-data.json (528 captures)
 * Schema (per node):
 *   Section  settings.{className,style{desktop,tablet,mobile},general{isModal}} nodes[]
 *   Container settings.className nodes[]
 *   Row      settings.{general{className,horizontalAlignment,verticalAlignment},style} nodes[]
 *   Column   settings.{className,general{colSize{desktop,tablet,mobile}}} nodes[]
 *   Box      settings.className nodes[]
 *   Heading  content.default(html) general.headingType style
 *   Text     content.default(plain) style
 *     RichText content.default(html) style
 *     Button   content.default general.link{type,url} style
 *     IconButton content.default general.icon{type,style} general.link
 *   Img      general.img.src general.className general.link style
 *   Icon     general.icon{type,style}
 */
import fs from 'node:fs'
import path from 'node:path'

const SCRATCH = '/home/george_jackson/.hermes/cache/scratch/savvypro-audit'
const OUT = path.join(process.cwd(), 'src/content/pages')
fs.mkdirSync(OUT, { recursive: true })

const data = JSON.parse(fs.readFileSync(`${SCRATCH}/next-data.json`, 'utf8'))

function slugFrom(key, pp) {
  const explicit = pp?.page_slug
  if (typeof explicit === 'string' && explicit.trim()) return explicit.trim()
  const file = key.replace(/^ref:/, '').replace(/\.html$/, '')
  if (file === 'index') return 'home'
  return file
}

const stats = { total: 0, written: 0, skipped: 0, types: {} }
const index = []

for (const [key, entry] of Object.entries(data)) {
  if (!key.startsWith('ref:')) continue
  const pp = entry?.props?.pageProps
  if (!pp?.initialState?.builder?.present?.nodes) { stats.skipped++; continue }

  const present = pp.initialState.builder.present
  const wrappers = present.nodes ?? {}
  const nodeTreeIDS = present.nodeTreeIDS ?? []
  const currentPage = present.currentPage ?? {}

  // Each wrapper's `data` map holds a WHOLE SUBTREE (nodeId -> node), not one node.
  const nodes = {}
  for (const w of Object.values(wrappers)) {
    for (const [id, node] of Object.entries(w?.data ?? {})) nodes[id] = node
  }

  // Only keep nodes that are reachable from the page roots (drops orphans/orphan subtrees).
  const live = new Set()
  const walk = (id) => {
    if (live.has(id)) return
    live.add(id)
    const n = nodes[id]
    if (!n) return
    for (const cid of n?.nodes ?? []) walk(cid)
  }
  for (const root of nodeTreeIDS) walk(root)

  const pruned = {}
  let blockCount = 0
  for (const [id, node] of Object.entries(nodes)) {
    if (!live.has(id)) continue
    if (!node) continue
    pruned[id] = node
    blockCount++
    stats.types[node.type] = (stats.types[node.type] ?? 0) + 1
  }

  const slug = slugFrom(key, pp)
  const seo = pp.seo_meta_data ?? {}
  const record = {
    slug,
    source: key,
    pageName: pp.page_name ?? currentPage?.page_name ?? slug,
    pageType: currentPage?.page_type ?? pp.page_type ?? 'CUSTOM',
    pathname: pp.pathname ?? null,
    url: pp.base_url ? `${pp.base_url}${pp.pathname ?? ''}` : null,
    title: seo.title ?? pp.title ?? currentPage?.page_name ?? slug,
    description: seo.description ?? seo.desc ?? null,
    ogTitle: seo.og_title ?? null,
    ogDescription: seo.og_description ?? null,
    ogImage: seo.og_image ?? null,
    noIndex: Boolean(pp.google_no_index),
    status: currentPage?.status ?? 'everyone',
    treeIds: nodeTreeIDS,
    nodeCount: blockCount,
    nodes: pruned,
  }

  const file = path.join(OUT, `${slug}.json`)
  fs.writeFileSync(file, JSON.stringify(record))
  stats.written++
  index.push({ slug, file: `src/content/pages/${slug}.json`, source: key, blocks: blockCount, nodes: Object.keys(pruned).length, pageType: record.pageType })
}

fs.writeFileSync(path.join(OUT, '_index.json'), JSON.stringify(index, null, 1))
console.log('captures scanned:', Object.keys(data).length)
console.log('page files written:', stats.written, 'skipped:', stats.skipped)
console.log('block types:', JSON.stringify(stats.types))
console.log('total live blocks:', Object.values(stats.types).reduce((a, b) => a + b, 0))
console.log('\nsample slugs:', index.slice(0, 15).map((i) => i.slug).join(', '))
