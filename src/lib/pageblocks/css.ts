/**
 * Convert a reference block's per-device style literal into CSS.
 *
 * Device mapping (Bootstrap breakpoints, matching the reference's compiled CSS):
 *   desktop -> base rules
 *   tablet  -> @media (max-width: 991px)
 *   mobile  -> @media (max-width: 767px)
 *
 * The builder stores control values alongside real CSS (`background: "Image"`),
 * so non-CSS sentinel values are dropped.
 */
import type { DeviceStyle } from './types'
import { isCssPropertyKey, isCssValue } from './inline'

const BP_TABLET = '@media (max-width: 991px)'
const BP_MOBILE = '@media (max-width: 767px)'

function kebab(key: string): string {
  return key.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase())
}

function declarations(style: DeviceStyle, suffix = ''): string[] {
  const out: string[] = []
  for (const [rawKey, rawValue] of Object.entries(style)) {
    if (rawValue == null) continue
    if (typeof rawValue === 'object') {
      // Only `&:hover`-style pseudo rules can be flattened safely. Raw selector
      // keys such as ".sp-btn, .sp-btn a:hover" are skipped entirely.
      if (!rawKey.trim().startsWith('&')) continue
      const nested = declarations(rawValue as DeviceStyle, suffix + rawKey.replace(/^&/, '').trim())
      out.push(...nested)
      continue
    }
    if (!isCssPropertyKey(rawKey) || !isCssValue(rawValue)) continue
    // The captured builder adds overflow-x:hidden to ~90 sections. In the
    // compiled stylesheet this silently crops wide content on narrow screens;
    // the inline-style path (inline.ts) drops it too. Keep both paths aligned.
    if (kebab(rawKey) === 'overflow-x' && String(rawValue).trim() === 'hidden') continue
    out.push(`${kebab(rawKey)}: ${String(rawValue).trim()}`)
  }
  return out
}

/** Stable, collision-free class name for a node id. */
export function blockClass(id: string): string {
  return `pb-${id.replace(/[^a-zA-Z0-9]/g, '')}`
}

export function nodeCss(id: string, style: { desktop?: DeviceStyle; tablet?: DeviceStyle; mobile?: DeviceStyle } | undefined): string {
  if (!style) return ''
  const cls = `.${blockClass(id)}`
  const parts: string[] = []
  const base = declarations(style.desktop ?? {})
  if (base.length) parts.push(`${cls} { ${base.join('; ')} }`)
  const tablet = declarations(style.tablet ?? {})
  if (tablet.length) parts.push(`${BP_TABLET} { ${cls} { ${tablet.join('; ')} } }`)
  const mobile = declarations(style.mobile ?? {})
  if (mobile.length) parts.push(`${BP_MOBILE} { ${cls} { ${mobile.join('; ')} } }`)
  return parts.join('\n')
}

/** Full stylesheet for a page's live nodes. */
export function pageCss(nodes: Record<string, { id: string; type?: string; settings?: any }>): string {
  const chunks: string[] = []
  for (const node of Object.values(nodes)) {
    const css = nodeCss(node.id, node.settings?.style as never)
    if (css) chunks.push(css)

    // Bootstrap-style column widths from the builder's per-device colSize.
    if (node.type === 'Column') {
      const colSize = node.settings?.general?.colSize ?? {}
      // The builder stores "auto" for Bootstrap's `.col` / `.col-lg` (equal-width,
      // flex-growing) columns. Emitting nothing would fall back to `.row > *`
      // `width:100%` and stack every card full-width.
      const colDecl = (n: unknown): string | null => {
        if (typeof n === 'string' && n.trim().toLowerCase() === 'auto') {
          return 'flex: 1 0 0%; width: auto'
        }
        const v = Number(n)
        if (!Number.isFinite(v) || v <= 0) return null
        const w = Math.min(100, (v / 12) * 100)
        return `width: ${w}%; flex: 0 0 ${w}%`
      }
      const cls = `.${blockClass(node.id)}`
      // A Column with no stored colSize but with children is an equal-width
      // `.col` column in the reference markup (e.g. `col-sm col col-md-4 col-lg`).
      const nodeNodes = (node as unknown as { nodes?: unknown[] }).nodes
      const hasChildren = Array.isArray(nodeNodes) && nodeNodes.length > 0
      const d = colDecl(colSize.desktop ?? (hasChildren ? 'auto' : null))
      const t = colDecl(colSize.tablet)
      const m = colDecl(colSize.mobile)
      const parts: string[] = []
      if (d) parts.push(`${cls} { ${d} }`)
      if (t && t !== d) parts.push(`${BP_TABLET} { ${cls} { ${t} } }`)
      if (m && m !== t && m !== d) parts.push(`${BP_MOBILE} { ${cls} { ${m} } }`)
      if (parts.length) chunks.push(parts.join('\n'))
    }
  }
  return chunks.join('\n')
}
