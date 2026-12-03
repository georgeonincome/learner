'use client'

import { useState } from 'react'

/** Social share control for a completed certificate (reference "Social Share" column). */
export function ShareCertificate({ slug, title }: { slug: string; title: string }) {
  const [copied, setCopied] = useState(false)
  const url = typeof window !== 'undefined' ? `${window.location.origin}/certificate/${slug}` : `/certificate/${slug}`

  async function share() {
    const data = { title: `Certificate — ${title}`, text: `I completed “${title}”.`, url }
    if (typeof navigator !== 'undefined' && navigator.share) {
      try { await navigator.share(data); return } catch { /* fall through to copy */ }
    }
    await navigator.clipboard?.writeText(url).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button type="button" onClick={share} className="text-[#6662ff] no-underline hover:underline cursor-pointer">
      {copied ? 'Link copied' : 'Share'}
    </button>
  )
}