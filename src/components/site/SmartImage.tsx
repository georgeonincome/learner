'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Image with a graceful fallback. Some captured CDN covers no longer resolve;
 * without this they collapse to a 2px line. A failed image becomes a tidy,
 * consistently sized branded placeholder instead of a broken layout.
 */
export function SmartImage({
  src, alt = '', className = '', fallbackClassName = 'aspect-[4/3]', label, eager = false,
}: {
  src: string
  alt?: string
  className?: string
  fallbackClassName?: string
  label?: string
  eager?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const ref = useRef<HTMLImageElement>(null)

  // CDN images can fail before React hydrates, so onError never fires. Catch
  // that case on mount as well.
  useEffect(() => {
    const img = ref.current
    if (!img) return
    if (img.complete && img.naturalWidth === 0) { setFailed(true); return }
    // A blocked CDN request can hang rather than error: fall back after a
    // short grace period if the image still has no dimensions.
    const timer = setTimeout(() => { if (img.naturalWidth === 0) setFailed(true) }, 2500)
    return () => clearTimeout(timer)
  }, [src])

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt || label || 'Image'}
        className={`flex items-center justify-center overflow-hidden rounded-[10px] border border-[#e4e6fb] bg-gradient-to-br from-[#e6e9ff] via-[#eef0ff] to-[#f7f8ff] ${fallbackClassName}`}
      >
        <div className="px-3 text-center">
          <svg className="mx-auto h-9 w-9 text-[#9fa4d8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="m21 15-5-5L5 21" />
          </svg>
          {label ? <span className="mt-2 block text-[11px] font-bold uppercase leading-4 tracking-wide text-[#7a7fa8]">{label}</span> : null}
        </div>
      </div>
    )
  }

  return (
    <img
      ref={ref}
      src={src}
      alt={alt}
      className={className}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
    />
  )
}
