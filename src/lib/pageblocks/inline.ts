import type { CSSProperties } from 'react'

/**
 * Captured page specs store a mixture of real CSS declarations and builder
 * control values, including raw selector keys such as
 * `".sp-btn, .sp-btn a:hover"`. Those are valid CSS *selectors* but not valid
 * React inline-style properties, and passing them through produced the
 * "Unsupported style property" runtime error. This module filters them out.
 */

const SENTINELS = new Set(['Image', 'Color', 'None', 'Default', 'initial', 'inherit'])

/** Only plain CSS property names (letters/digits/hyphens) are safe. */
export function isCssPropertyKey(key: string): boolean {
  return /^[a-zA-Z][a-zA-Z0-9-]*$/.test(key) && !key.startsWith('--')
}

export function isCssValue(value: unknown): boolean {
  if (value == null || typeof value === 'object') return false
  if (typeof value === 'number') return Number.isFinite(value)
  const s = String(value).trim()
  return Boolean(s) && !SENTINELS.has(s)
}

/** Convert a captured style literal into a safe React inline-style object. */
export function toInlineStyle(style: Record<string, unknown> | undefined | null): CSSProperties {
  const out: Record<string, string | number> = {}
  if (!style) return out as CSSProperties
  for (const [rawKey, value] of Object.entries(style)) {
    if (!isCssPropertyKey(rawKey) || !isCssValue(value)) continue
    // React expects camelCase; convert captured kebab-case declarations.
    const key = rawKey.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase())
    // The captured builder injects `overflow-x:hidden` on ~96 pages. On narrow
    // viewports it silently crops wide tables/headings instead of letting them
    // wrap or scroll, which reads as a "squeezed" layout. Drop it at replay.
    if (key === 'overflowX' && String(value).trim() === 'hidden') continue
    out[key] = typeof value === 'number' ? value : String(value).trim()
  }
  return out as CSSProperties
}
