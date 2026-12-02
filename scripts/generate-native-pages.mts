/**
 * One-time migration generator: captured page trees -> native Next.js pages.
 *
 * This is a BUILD-TIME TOOL, not a runtime renderer. It emits ordinary,
 * checked-in `page.tsx` files that compose the native `src/components/site/*`
 * components, plus a static CSS file with the reference's per-device geometry.
 * After generation the app has no dependency on captured JSON trees at runtime.
 *
 * Run: npx tsx scripts/generate-native-pages.mts
 */
import fs from 'node:fs'
import path from 'node:path'
import sanitize from 'sanitize-html'

const ROOT = process.cwd()
const PAGES_DIR = path.join(ROOT, 'scripts/migration-source/pages')
const APP_DIR = path.join(ROOT, 'src/app')

/** Routes whose page.tsx already contains real functional children — migrated by hand. */
const HAND_WRITTEN = new Set([
  'savvybot-ai-agent', 'content-creation-school', 'signin', 'cart', 'checkout',
  'savvypro-home', 'appointment', 'business-solutions', 'login', 'signup',
  'books-stripe-payment',
  // Rebuilt explicitly with premium native layouts in this migration.
  'home', 'courses', 'books', 'blog', 'about-us', 'contact-us',
  'privacy-policy', 'refund-policy', 'terms-and-conditions',
  'savvypro-privacy-policy', 'savvypro-refund-policy', 'savvypro-terms-and-conditions',
])

const FOOTER_ROOT = '32766ef1-ff0e-4fd0-81d0-c1edd1b34c22'

type Node = {
  id: string
  type: string
  parent?: string | null
  nodes?: string[]
  settings?: {
    className?: string
    classNames?: string
    style?: { desktop?: Record<string, unknown>; tablet?: Record<string, unknown>; mobile?: Record<string, unknown> }
    general?: Record<string, any>
    content?: Record<string, any>
  }
}
type Page = {
  slug: string
  treeIds: string[]
  nodes: Record<string, Node>
  title?: string
  description?: string
}

const str = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : String(v))
const html = (v: unknown): string => {
  if (typeof v === 'string') return v
  if (v && typeof v === 'object' && 'default' in (v as Record<string, unknown>)) return str((v as Record<string, unknown>).default)
  return ''
}
const lit = (v: string) => JSON.stringify(v)
const attr = (v: string) => `={${JSON.stringify(v)}}`

function cleanHtml(v: unknown): string {
  const raw = html(v).replace(/<script[\s\S]*?<\/script>/gi, '')
  if (!raw) return ''
  return sanitize(raw, {
    allowedTags: sanitize.defaults.allowedTags.concat(['img', 'span', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'u', 's', 'table', 'thead', 'tbody', 'tr', 'th', 'td', 'br', 'hr', 'iframe']),
    allowedAttributes: {
      ...sanitize.defaults.allowedAttributes,
      '*': ['class', 'style', 'id', 'title', 'aria-label'],
      a: ['href', 'target', 'rel', 'class', 'style'],
      img: ['src', 'alt', 'class', 'style', 'width', 'height'],
      iframe: ['src', 'title', 'allow', 'allowfullscreen', 'class', 'style'],
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel', 'data'],
    disallowedTagsMode: 'discard',
  })
}

/** Link resolution — same rules the reference controls use, resolved at generation time. */
const ROUTE_ALIASES: Record<string, string> = {
  '/pay-for-the-freelance-bundle': '/freelancer-bundle',
  '/payfordigitalskillsclass': '/digital-skills-class',
  '/learn-digital-marketing': '/blog/learn-digital-marketing',
  '/en/learning-with-a-coach': '/learning-with-a-coach',
  '/course-detail/7-steps-to-becoming-a-great-salesperson-copy-1792409022147/49867': '/checkout?product_id=49867&product_type=course',
  '/course-detail/audiobook-7-steps-to-better-sales-results-copy-1792408809104/49864': '/checkout?product_id=49864&product_type=course',
  '/course-detail/audiobook-7-steps-to-better-salesperson-copy-1792409101334/49868': '/checkout?product_id=49868&product_type=course',
  '/course-detail/audiobook-social-media-strategy-copy-1792408966131/49866': '/checkout?product_id=49866&product_type=course',
  '/course-detail/digital-entreprenuership-program-copy-1792218146944/49803': '/checkout?product_id=49803&product_type=course',
  '/course-detail/digital-marketing-101/5922': '/checkout?product_id=5922&product_type=course',
  '/course-detail/ebook-7-steps-to-better-sales-results-copy-1792408741644/49863': '/checkout?product_id=49863&product_type=course',
  '/course-detail/ebook-social-media-paid-ads-copy-1792214550680/49800': '/checkout?product_id=49800&product_type=course',
  '/course-detail/ebook-social-media-strategy-copy-1792408896655/49865': '/checkout?product_id=49865&product_type=course',
  '/course-detail/ebook-whatsapp-marketing-for-smes-copy-1792214385987/49798': '/checkout?product_id=49798&product_type=course',
  '/course-detail/ebook-whatsapp-marketing-for-smes-copy-1792214434730/49799': '/checkout?product_id=49799&product_type=course',
  '/course-detail/how-to-make-your-first-k10,000-online/16858': '/checkout?product_id=16858&product_type=course',
  '/course-detail/launch-your-expert-business-bootcamp-copy-1792218028789/49802': '/checkout?product_id=49802&product_type=course',
}
const ACTION_RULES: [RegExp, string][] = [
  [/back to the top/i, '#top'],
  [/whatsapp/i, 'https://wa.me/260777228827'],
  [/sign ?in|log ?in|member/i, '/signin'],
  [/pricing|membership/i, '/membership'],
  [/payment option|other payment|checkout/i, '/books-stripe-payment'],
  [/freelancer/i, '/freelancers'],
  [/contact|get in touch|inquir/i, '/contact-us'],
  [/video/i, '/video-library'],
  [/community/i, '/community'],
  [/book|selar|cookbook|recipe|checklist|download|app store|play store|\bapp\b/i, '/books'],
  [/enrol|join|get started|start here|buy|kit|price|[$zwk]/i, '/courses'],
]
function localise(url: string): string {
  try {
    const u = new URL(url)
    if (!/(^|\.)savvypro\.org$/i.test(u.hostname)) return url
    let p = u.pathname || '/'
    if (p.length > 1) p = p.replace(/\/+$/, '')
    return p + u.search + u.hash
  } catch { return url }
}
function linkHref(link: any, label = ''): string {
  const url = str(link?.url)
  const type = str(link?.type)
  let href = url
  if (type === 'section') href = url ? `#${url}` : '#'
  else if (type === 'phone') href = url ? `tel:${url.replace(/[^+\d]/g, '')}` : '#'
  else if (type === 'email') href = url ? `mailto:${url}` : '#'
  else if (!url) href = '#'
  else if (/^https?:\/\//i.test(url)) href = localise(url)
  else if (!url.startsWith('/')) href = `/${url.replace(/^\/+/, '')}`
  if (href === '#' && label) {
    for (const [re, target] of ACTION_RULES) if (re.test(label)) { href = target; break }
    if (href === '#') href = '/courses'
  }
  if (href.startsWith('/') && ROUTE_ALIASES[href]) href = ROUTE_ALIASES[href]
  return href || '#'
}

function glyphFor(type: string): string {
  if (/fa-arrow-right|fa-long-arrow-right/.test(type)) return '→'
  if (/fa-arrow-left|fa-long-arrow-left/.test(type)) return '←'
  if (/fa-clock/.test(type)) return '◷'
  if (/fa-check/.test(type)) return '✓'
  return ''
}

/** Static CSS generation (same device mapping the reference builder used). */
const SENTINELS = new Set(['Image', 'Color', 'None', 'Default', 'initial', 'inherit'])
const isKey = (k: string) => /^[a-zA-Z][a-zA-Z0-9-]*$/.test(k) && !k.startsWith('--')
const valid = (v: unknown) => {
  if (v == null || typeof v === 'object') return false
  if (typeof v === 'number') return Number.isFinite(v)
  const s = String(v).trim()
  return Boolean(s) && !SENTINELS.has(s)
}
const kebab = (k: string) => k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())
const cls = (id: string) => `pb-${id.replace(/[^a-zA-Z0-9]/g, '')}`
function decls(style: Record<string, unknown> = {}, important = false): string[] {
  const out: string[] = []
  for (const [rawKey, rawValue] of Object.entries(style)) {
    if (rawKey.trim().startsWith('&') || rawValue == null || typeof rawValue === 'object') continue
    if (rawValue === '' && rawKey === 'backgroundImage') { out.push(`background-image:none${important ? ' !important' : ''}`); continue }
    if (!isKey(rawKey) || !valid(rawValue)) continue
    let value = String(rawValue).trim()
    // Captured values sometimes embed their own !important or control tokens.
    if (/^(null|undefined)$/i.test(value)) continue
    if (/[;{}<>]/i.test(value)) continue
    const alreadyImportant = /!important/i.test(value)
    value = value.replace(/\s*!important\s*$/i, '').trim()
    // Guard against truncated/malformed control tokens captured in source data
    // (e.g. "14px !importan") that would otherwise emit invalid CSS and break
    // the whole PostCSS/Tailwind build.
    value = value.replace(/\s*!importa?n?t?\s*$/i, '').trim()
    if (!value) continue
    if (kebab(rawKey) === 'overflow-x' && value === 'hidden') continue
    out.push(`${kebab(rawKey)}:${value}${important && !alreadyImportant ? ' !important' : ''}`)
  }
  return out
}
function hover(style: Record<string, unknown> = {}, important = false): string[] {
  const out: string[] = []
  for (const [rawKey, rawValue] of Object.entries(style)) {
    if (!rawKey.trim().startsWith('&') || !rawValue || typeof rawValue !== 'object') continue
    const pseudo = rawKey.trim().replace(/^&/, '')
    if (!/^:(hover|focus|active|focus-visible)$/.test(pseudo)) continue
    const inner = decls(rawValue as Record<string, unknown>, important)
    if (inner.length) out.push(`${pseudo}{${inner.join(';')}}`)
  }
  return out
}
function cssForNode(node: Node): string {
  const style = node.settings?.style
  if (!style) return ''
  const c = `.${cls(node.id)}`
  const out: string[] = []
  const base = decls(style.desktop)
  if (base.length) out.push(`${c}{${base.join(';')}}`)
  const bh = hover(style.desktop)
  if (bh.length) out.push(bh.map((r) => `${c}${r}`).join(' '))

  const tablet = decls(style.tablet, true)
  const th = hover(style.tablet, true)
  if (tablet.length || th.length) out.push(`@media (max-width:991px){${c}{${tablet.join(';')}} ${th.map((r) => `${c}${r}`).join(' ')}}`)
  const mobile = decls(style.mobile, true)
  const mh = hover(style.mobile, true)
  if (mobile.length || mh.length) out.push(`@media (max-width:767px){${c}{${mobile.join(';')}} ${mh.map((r) => `${c}${r}`).join(' ')}}`)

  if (node.type === 'Column') {
    const size = node.settings?.general?.colSize ?? {}
    const colDecl = (n: unknown): string | null => {
      if (typeof n === 'string' && n.trim().toLowerCase() === 'auto') return 'flex:1 0 0%;width:auto'
      const v = Number(n)
      if (!Number.isFinite(v) || v <= 0) return null
      const w = Math.min(100, (v / 12) * 100)
      return `width:${w}%;flex:0 0 ${w}%`
    }
    const hasChildren = Array.isArray(node.nodes) && node.nodes.length > 0
    const d = colDecl(size.desktop ?? (hasChildren ? 'auto' : null))
    const t = colDecl(size.tablet)
    const m = colDecl(size.mobile)
    if (d) out.push(`${c}{${d}}`)
    if (t && t !== d) out.push(`@media (max-width:991px){${c}{${t}}}`)
    if (m && m !== t) out.push(`@media (max-width:767px){${c}{${m} !important}}`)
  }
  return out.join('\n')
}

function isFooterRoot(page: Page, rootId: string): boolean {
  if (rootId === FOOTER_ROOT) return true
  const stack = [rootId]
  const seen = new Set<string>()
  let text = ''
  while (stack.length) {
    const id = stack.pop()!
    if (seen.has(id)) continue
    seen.add(id)
    const n = page.nodes[id]
    if (!n) continue
    text += ` ${JSON.stringify(n.settings?.content ?? {})}`
    for (const child of n.nodes ?? []) stack.push(child)
  }
  return /Copyright © 2024|Explore Link|Learn · Get Guidance · Get Hands-On Help/i.test(text)
}

function renderNode(page: Page, id: string, indent: number, pad = '  '): string[] {
  const node = page.nodes[id]
  if (!node) return []
  const sp = pad.repeat(indent)
  const settings = node.settings ?? {}
  const general = settings.general ?? {}
  const content = settings.content ?? {}
  const classNames = [cls(id), str(settings.className).trim(), str(settings.classNames).trim(), str(general.className).trim()]
    .filter(Boolean).join(' ')
  const classProp = classNames ? ` className${attr(classNames)}` : ''
  const parent = page.nodes[node.parent ?? '']
  const containerClass = node.type === 'Container' && parent?.type !== 'Container'
    ? `${[...new Set(classNames.split(/\s+/))].join(' ')} container`.trim()
    : classNames

  const kids = (n: Node, extra = 0) =>
    (n.nodes ?? []).flatMap((cid) => renderNode(page, cid, indent + 1 + extra, pad))

  const el = (tag: string, inner: string[], props = '') =>
    [`${sp}<${tag}${props}>`, ...inner, `${sp}</${tag}>`]

  switch (node.type) {
    case 'Section':
      return el('SiteSection', kids(node), ` id${attr(id)}${classProp}`)
    case 'Container':
      return el('SiteContainer', kids(node), containerClass ? ` className${attr(containerClass)}` : '')
    case 'Row':
      return el('SiteRow', kids(node), `${classProp} horizontal${attr(str(general.horizontalAlignment))} vertical${attr(str(general.verticalAlignment))}`)
    case 'Column':
    case 'Box':
      return el(node.type === 'Column' ? 'SiteCol' : 'SiteBox', kids(node), classProp)
    case 'Heading': {
      const tag = /^h[1-6]$/i.test(str(general.headingType)) ? str(general.headingType).toLowerCase() : 'h2'
      const h = cleanHtml(content.default)
      const href = linkHref(general.link)
      const heading = [`${sp}  <SiteHeading as${attr(tag)} html${attr(h)}${classProp} />`]
      if (href && href !== '#') return [`${sp}<SiteLink href${attr(href)} className="no-underline" style={{ color: 'inherit' }}>`, ...heading, `${sp}</SiteLink>`]
      return heading
    }
    case 'Text':
      return [`${sp}<SiteText html${attr(cleanHtml(content.default))}${classProp} />`]
    case 'RichText':
    case 'Html':
      return [`${sp}<SiteRichText html${attr(cleanHtml(node.type === 'Html' ? general.html : content.default))}${classProp} />`]
    case 'Link':
    case 'Button': {
      const label = cleanHtml(content.default) || str(general.text) || 'Learn more'
      const href = linkHref(general.link, label)
      return [`${sp}<SiteButton href${attr(href)}${classProp}>{${JSON.stringify(label)}}</SiteButton>`]
    }
    case 'IconButton': {
      const label = cleanHtml(content.default) || str(general.text) || ''
      const href = linkHref(general.link, label)
      const g = glyphFor(str((general.icon ?? {}) as any).type)
      return [`${sp}<SiteButton href${attr(href)}${classProp}>{${JSON.stringify(label + (g ? ` ${g}` : ''))}}</SiteButton>`]
    }
    case 'Img': {
      const img = (general.img ?? {}) as any
      const href = linkHref(general.link)
      if (!str(img.src)) return [`${sp}<div${classProp} />`]
      return [`${sp}<SiteImage src${attr(str(img.src))} alt${attr(str(img.alt))}${classProp}${href && href !== '#' ? ` href${attr(href)}` : ''} />`]
    }
    case 'Icon':
      return [`${sp}<SiteIcon${classProp} glyph${attr(glyphFor(str((general.icon ?? {}) as any).type))} />`]
    case 'Video':
      const videoSrc = str((general.video ?? {}) as any).src
      if (!videoSrc) return [`${sp}<div${classProp} />`]
      return [`${sp}<SiteVideo src${attr(videoSrc)}${classProp} />`]
    case 'List': {
      const items = (Array.isArray(general.collection) ? general.collection : []).map((it: any) => ({
        icon: glyphFor(str(it?.icon?.type)), text: cleanHtml(it?.text),
      }))
      return [`${sp}<SiteList items={${JSON.stringify(items)}}${classProp} />`]
    }
    case 'Accordion': {
      const items = (Array.isArray(general.collection) ? general.collection : []).map((it: any) => ({
        title: { default: cleanHtml(it?.title) || str(it?.title?.default) },
        text: { default: cleanHtml(it?.text) },
        isDefaultOpen: Boolean(it?.isDefaultOpen),
      }))
      return [`${sp}<SiteAccordion items={${JSON.stringify(items)}}${classProp} />`]
    }
    case 'Countdown': {
      const c = (content.default ?? {}) as Record<string, string>
      const props = [
        `endTime${attr(str(general.end_time))}`,
        `numberFontSize={${Number(general.number_font_size) || 24}}`,
        `numberFontColor${attr(str(general.number_font_color))}`,
        `labelFontSize={${Number(general.label_font_size) || 14}}`,
        `labelFontColor${attr(str(general.label_font_color))}`,
        `showLabels={${general.show_labels !== false}}`,
        `daysLabel${attr(c.days_label ?? 'Days')}`,
        `hoursLabel${attr(c.hours_label ?? 'Hours')}`,
        `minutesLabel${attr(c.minutes_label ?? 'Minutes')}`,
        `secondsLabel${attr(c.seconds_label ?? 'Seconds')}`,
        `endText${attr(c.end_text ?? 'Times up!')}`,
      ].join(' ')
      return [`${sp}<SiteCountdown ${props} />`]
    }
    case 'FormBuilder':
      return [
        `${sp}<form${classProp} action="/api/forms/submit" method="post">`,
        `${sp}  <label className="mb-2 block text-sm font-medium text-[#212529]">Email address</label>`,
        `${sp}  <input name="email" type="email" required placeholder="you@example.com" className="mb-3 w-full rounded-[5px] border border-[#caccd6] px-3 py-2 text-sm" />`,
        `${sp}  <input type="hidden" name="redirect_type" value${attr(str(general.redirect_type))} />`,
        `${sp}  <input type="hidden" name="redirect_url" value${attr(str(general.redirectUrl))} />`,
        `${sp}  <input type="hidden" name="success_msg" value${attr(str(general.successMsg))} />`,
        `${sp}  <button type="submit" className="rounded-[5px] px-5 py-2.5 text-sm font-semibold text-white" style={{ backgroundColor: ${lit(str(general.btnBgColor) || '#6662ff')} }}>{${JSON.stringify(str(general.btnText) || 'Submit')}}</button>`,
        `${sp}</form>`,
      ]
    case 'AllBlogs':
      return [`${sp}<BlogGrid />`]
    case 'AllProducts':
    case 'AllProductsV2':
    case 'CardList':
      return [`${sp}<CatalogGrid kind="course" />`]
    case 'Signin1':
      return [`${sp}<SiteAuthPrompt mode="signin" />`]
    case 'Signup1':
      return [`${sp}<SiteAuthPrompt mode="signup" />`]
    case 'DefaultCheckoutPage':
      return [`${sp}<SiteAuthPrompt mode="browse" />`]
    case 'AppointmentBooking':
      return [`${sp}<SiteAuthPrompt mode="appointment" />`]
    case 'Tab': {
      const tabs = (settings.tabs ?? {}) as Record<string, { title?: { default?: string }; nodes?: string[] }>
      return Object.values(tabs).flatMap((t) => [
        `${sp}<div${classProp}>`,
        `${sp}  <h3 className="mb-2 font-bold text-[#212529]">{${JSON.stringify(str(t.title?.default))}}</h3>`,
        ...(t.nodes ?? []).flatMap((cid) => renderNode(page, cid, indent + 1, pad)),
        `${sp}</div>`,
      ])
    }
    default:
      return kids(node)
  }
}

function pageSource(page: Page): string {
  const body = page.treeIds
    .filter((root) => !isFooterRoot(page, root))
    .flatMap((root) => renderNode(page, root, 2))
    .join('\n')

  const needsCatalog = /<CatalogGrid|<BlogGrid/.test(body)
  const needsForms = /<form|SiteAuthPrompt|SiteAccordion|SiteCountdown|SiteButton|SiteImage|SiteIcon|SiteVideo|SiteList|SiteLink|SiteSection|SiteContainer|SiteBox|SiteRow|SiteCol|SiteHeading|SiteText|SiteRichText/.test(body)
  const primitives = [
    'SiteSection', 'SiteContainer', 'SiteBox', 'SiteRow', 'SiteCol', 'SiteHeading',
    'SiteText', 'SiteRichText', 'SiteButton', 'SiteImage', 'SiteIcon', 'SiteVideo', 'SiteList',
  ].filter((name) => new RegExp(`<${name}\\b`).test(body))
  const extras: string[] = []
  if (/<SiteAccordion/.test(body)) extras.push('SiteAccordion')
  if (/<SiteCountdown/.test(body)) extras.push('SiteCountdown')
  if (/<SiteAuthPrompt/.test(body)) extras.push('SiteAuthPrompt')
  if (needsCatalog) {
    if (/<CatalogGrid/.test(body)) extras.push('CatalogGrid')
    if (/<BlogGrid/.test(body)) extras.push('BlogGrid')
  }

  const importLines = [
    `import { PublicShell } from '@/components/site/PublicShell'`,
    primitives.length ? `import { ${primitives.join(', ')} } from '@/components/site/primitives'` : '',
    ...extras.map((name) => {
      if (name === 'CatalogGrid' || name === 'BlogGrid' || name === 'SiteAuthPrompt') return `import { ${name} } from '@/components/site/${name}'`
      return `import { ${name} } from '@/components/site/${name}'`
    }),
    `import { pageMeta } from '@/lib/page-metadata'`,
  ].filter(Boolean).join('\n')

  return `// Generated by scripts/generate-native-pages.mts — native Next.js page.\n// Safe to edit: this file is checked in and is NOT rendered from captured data.\n${importLines}\n\nexport const revalidate = 3600\n\nexport async function generateMetadata() {\n  return pageMeta(${lit(page.slug)})\n}\n\nexport default function Page() {\n  return (\n    <PublicShell page${attr(page.slug)}>\n${body}\n    </PublicShell>\n  )\n}\n`
}

function main() {
  const index = JSON.parse(fs.readFileSync(path.join(PAGES_DIR, '_index.json'), 'utf8')) as { slug: string }[]
  const cssChunks: string[] = []
  const generated: string[] = []

  for (const entry of index) {
    const slug = entry.slug
    if (HAND_WRITTEN.has(slug)) continue
    const file = path.join(PAGES_DIR, `${slug}.json`)
    if (!fs.existsSync(file)) continue
    const page = JSON.parse(fs.readFileSync(file, 'utf8')) as Page
    if (!page.treeIds?.length) continue

    const used = new Set<string>()
    for (const root of page.treeIds) {
      const stack = [root]
      while (stack.length) {
        const id = stack.pop()!
        if (used.has(id)) continue
        used.add(id)
        const node = page.nodes[id]
        if (!node) continue
        for (const child of node.nodes ?? []) stack.push(child)
      }
    }
    for (const id of used) {
      const node = page.nodes[id]
      if (node) {
        const css = cssForNode(node)
        if (css) cssChunks.push(css)
      }
    }

    const routeDir = slug === 'index' || slug === 'home' ? APP_DIR : path.join(APP_DIR, slug)
    const target = path.join(routeDir, 'page.tsx')
    if (!fs.existsSync(routeDir)) fs.mkdirSync(routeDir, { recursive: true })
    fs.writeFileSync(target, pageSource(page), 'utf8')
    generated.push(target)
  }

  const cssHeader = `/* Generated by scripts/generate-native-pages.mts. Static per-device geometry\n   for native public pages. Do not hand-edit; regenerate after migration. */\n`
  fs.writeFileSync(path.join(ROOT, 'src/styles/generated-site.css'), cssHeader + cssChunks.join('\n') + '\n', 'utf8')
  console.log(`Generated ${generated.length} native pages and ${cssChunks.length} CSS rules.`)
}

main()
