'use client'

import { useEffect, useState } from 'react'

/**
 * Mobile/tablet menu button for the dashboard sidebar. The reference hides the
 * left column below 1200px and reveals it as an offcanvas panel via the
 * `_stdntPrfl_lft_show` class; this button toggles that class.
 */
export function DashboardMenuToggle() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const el = document.querySelector('.dashboard-ref')
    if (el) el.classList.toggle('_stdntPrfl_lft_show', open)
  }, [open])
  return (
    <button
      type="button"
      aria-label={open ? 'Close menu' : 'Open menu'}
      onClick={() => setOpen((o) => !o)}
      className="_student_dashboard_left_menu_btn"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M3 12h18M3 6h18M3 18h18" />
      </svg>
    </button>
  )
}