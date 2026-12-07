'use client'

import { useEffect } from 'react'

/**
 * Captured page-builder CTAs often point at in-page anchors whose target
 * section was dropped during migration. Without this shim those buttons do
 * nothing. When the hash target is missing, send the visitor to the closest
 * real destination based on the button label; legitimate anchors still work
 * exactly as before.
 */
export function LegacyAnchorLinks() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      const link = target?.closest('a[href^="#"]') as HTMLAnchorElement | null
      if (!link) return
      const id = link.getAttribute('href')?.slice(1) ?? ''
      if (!id || document.getElementById(id)) return
      event.preventDefault()

      const label = (link.textContent || '').trim().toLowerCase()
      let href = '/'
      if (/book|appointment|consult|coach|tutor/.test(label)) href = '/appointment'
      else if (/buy|checkout|pay|enroll|purchase/.test(label)) href = '/courses'
      else if (/start|explore|find|path/.test(label)) href = '/learning-hub'
      else if (/contact|chat/.test(label)) href = '/contact-us'
      else if (/top/.test(label)) { window.scrollTo({ top: 0, behavior: 'smooth' }); return }
      window.location.assign(href)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  return null
}
