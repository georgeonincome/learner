/**
 * Types for the reference page-builder block tree.
 * Source: captured `__NEXT_DATA__.props.pageProps.initialState.builder.present`
 * (see scripts/tmp/extract-page-blocks.mjs and docs/VISUAL_SPECIFICATION.md).
 */

export type DeviceStyle = Record<string, unknown>

export interface BlockNode {
  id: string
  type: string
  componentName?: string
  nodes?: string[]
  parent?: string | null
  rootId?: string
  settings?: {
    className?: string
    classNames?: string
    style?: { desktop?: DeviceStyle; tablet?: DeviceStyle; mobile?: DeviceStyle }
    general?: Record<string, unknown>
    content?: Record<string, unknown>
    propStyle?: Record<string, unknown>
    [key: string]: unknown
  }
  [key: string]: unknown
}

export interface PageBlockRecord {
  slug: string
  source: string
  pageName: string
  pageType: string
  pathname: string | null
  url: string | null
  title: string
  description: string | null
  ogTitle: string | null
  ogDescription: string | null
  ogImage: string | null
  noIndex: boolean
  status: string
  treeIds: string[]
  nodeCount: number
  nodes: Record<string, BlockNode>
}
