'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

/**
 * Image with a graceful fallback and automatic optimization.
 *
 * - Same-origin `/media/...` files go through next/image (responsive srcset,
 *   lazy-loading, WebP/AVIF) for real bandwidth/LCP wins.
 * - External covers (ezycourse CDN, etc.) use a plain <img>: many no longer
 *   resolve or hang, so a failed/slow image becomes a tidy branded placeholder
 *   instead of a broken 2px line or a broken layout.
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
  const isLocal = typeof src === 'string' && src.startsWith('/media/')

  useEffect(() => {
    if (isLocal) return
    const img = ref.current
    if (!img) return
    if (img.complete && img.naturalWidth === 0) { setFailed(true); return }
    // A blocked CDN request can hang rather than error: fall back after a
    // short grace period if the image still has no dimensions.
    const timer = setTimeout(() => { if (img.naturalWidth === 0) setFailed(true) }, 2500)
    return () => clearTimeout(timer)
  }, [src, isLocal])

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

  if (isLocal) {
    return (
      <Image
        src={src}
        alt={alt}
        className={className}
        width={1200}
        height={900}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        loading={eager ? 'eager' : 'lazy'}
        onError={() => setFailed(true)}
      />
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