/**
 * Legacy captured font stylesheet endpoint. The reference pages requested this
 * URL; the app self-hosts Figtree, so serve an equivalent stylesheet locally
 * instead of returning 404.
 */
export const dynamic = 'force-static'

export function GET() {
  const css = `@font-face{font-family:'Figtree';font-style:normal;font-weight:400 900;font-display:swap;src:url('/fonts/figtree-latin-normal.woff2') format('woff2')}
@font-face{font-family:'Figtree';font-style:italic;font-weight:400 900;font-display:swap;src:url('/fonts/figtree-latin-italic.woff2') format('woff2')}
`
  return new Response(css, {
    status: 200,
    headers: { 'Content-Type': 'text/css; charset=utf-8', 'Cache-Control': 'public, max-age=31536000, immutable' },
  })
}
