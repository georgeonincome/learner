import { SiteHeaderServer } from '@/components/layout/SiteHeaderServer'
import { Footer } from '@/components/layout/Footer'

/**
 * Shared chrome for every native public page: one reference header, one main
 * landmark, one reference footer. The captured trees used to embed their own
 * footer copies; those sections are deliberately omitted during migration so
 * there is exactly one footer on every route.
 */
export function PublicShell({ children, page, footer = true, mainClassName }: {
  children?: React.ReactNode
  page?: string
  footer?: boolean
  mainClassName?: string
}) {
  return (
    <>
      <SiteHeaderServer />
      <main id="__next-content" data-page={page} className={`bg-white${mainClassName ? ` ${mainClassName}` : ''}`}>
        {children}
      </main>
      {footer ? <Footer /> : null}
    </>
  )
}
