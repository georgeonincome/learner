import React from 'react'
import { SiteHeaderServer } from './SiteHeaderServer'

/**
 * Surface for the app's own screens (checkout, dashboard, lesson player, book
 * reader, catalog-driven course page).
 *
 * The captured app screens (dashboard, cart, checkout, lesson player) are light:
 * white cards with hairline borders on a near-white page background. The surface
 * only supplies the shared site header — individual screens own their content.
 */
export function AppSurface({ children, surfaceClassName = '' }: { children: React.ReactNode; surfaceClassName?: string }) {
  return (
    <div
      className={`app-surface ${surfaceClassName}`.trim()}
      style={{
        minHeight: '100vh',
        background: '#fafafa',
        color: 'var(--color-text-on-light)',
      }}
    >
      <SiteHeaderServer />
      {children}
    </div>
  )
}
