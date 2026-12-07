import { SiteHeaderServer } from '@/components/layout/SiteHeaderServer'
import { Footer } from '@/components/layout/Footer'
import { LegacyAnchorLinks } from '@/components/site/LegacyAnchorLinks'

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
      <a
        href="#__next-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[2100] focus:rounded-md focus:bg-[#101b2f] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <SiteHeaderServer />
      <LegacyAnchorLinks />
      <main id="__next-content" data-page={page} className={`bg-white${mainClassName ? ` ${mainClassName}` : ''}`}>
        {children}
      </main>
      {footer ? <Footer /> : null}
    </>
  )
}
