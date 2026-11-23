import './globals.css'
// Legacy reference stylesheets — retired in M9 (Tailwind-only rebuild).
// Kept temporarily so the remaining spec-replay pages render during the build-out.
import type { Metadata } from 'next'
import { ToastProvider } from '@/components/ui/Toast'
import brand, { BRAND_DESCRIPTION, BRAND_NAME, BRAND_TAGLINE } from '@/lib/brand'
import { getSettings } from '@/lib/settings'

/**
 * Root metadata is settings-driven: administrators can change the site name,
 * tagline and default SEO title/description from /admin/settings without a
 * code change. Pages that call buildMetadata() still override these defaults
 * on their own routes. No title.template: buildMetadata() already produces the
 * final branded title (a template here would double the suffix).
 */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  const siteName = settings.siteName || BRAND_NAME
  const tagline = settings.tagline || BRAND_TAGLINE
  const title = settings.seoTitle || `${siteName} — ${tagline}`
  const description = settings.seoDescription || tagline || brand.description || BRAND_DESCRIPTION
  return {
    // Plain string (rather than { default }) keeps pages that emit their own
    // buildMetadata() title free of a duplicated " — SiteName" suffix.
    title,
    description,
    applicationName: siteName,
    openGraph: { siteName, title, description },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      {/* Base typography/colours live in globals.css (single body rule). Adding
          dark utility classes here used to fight that rule and made captured
          light sections look squeezed inside a dark page. */}
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  )
}
