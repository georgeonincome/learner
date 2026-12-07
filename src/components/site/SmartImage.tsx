'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'

/**
 * Image with a graceful fallback and automatic optimization.
 *
 * - Same-origin `/media/...`, `/assets/...` and `/placeholder.svg` files go
 *   through next/image (responsive srcset, lazy-loading, WebP/AVIF).
 * - External covers (legacy CDN hosts) use a plain <img> and fall back only
 *   when the browser actually reports an error. A timed fallback was removed:
 *   CDN responses commonly take 3-20s and were being replaced after 2.5s even
 *   though the download was succeeding.
 */
export function SmartImage({
  src, alt = '', className = '', fallbackClassName = 'aspect-[4/3]', label, eager = false, style,
}: {
  src: string
  alt?: string
  className?: string
  fallbackClassName?: string
  label?: string
  eager?: boolean
  style?: CSSProperties
}) {
  const [failed, setFailed] = useState(false)
  const ref = useRef<HTMLImageElement>(null)
  const isLocal = typeof src === 'string' && (
    src.startsWith('/media/') || src.startsWith('/assets/') || src === '/placeholder.svg'
  )

  useEffect(() => { setFailed(false) }, [src])

  useEffect(() => {
    if (isLocal) return
    const img = ref.current
    if (!img) return
    // An image that failed before hydration (or while off-screen) has
    // complete=true and naturalWidth=0; catch it when it approaches view.
    const checkFailed = () => {
      if (img.complete && img.naturalWidth === 0) setFailed(true)
    }
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          observer.disconnect()
          checkFailed()
        }
      }, { rootMargin: '200px' })
      observer.observe(img)
      return () => observer.disconnect()
    }
    checkFailed()
  }, [src, isLocal])

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt || label || 'Image'}
        style={style}
        className={`flex items-center justify-center overflow-hidden rounded-[10px] border border-[#e4e6fb] bg-gradient-to-br from-[#e6e9ff] via-[#eef0ff] to-[#f7f8ff] ${fallbackClassName}`}
      >
        <div className="px-3 text-center">
          <svg className="mx-auto h-9 w-9 text-[#9fa4d8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="m21 15-5-5L5 21" />
          </svg>
          {label || alt ? <span className="mt-2 block text-[11px] font-bold uppercase leading-4 tracking-wide text-[#7a7fa8]">{label || alt}</span> : null}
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
        style={style}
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
      style={style}
      loading={eager ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
    />
  )
}
