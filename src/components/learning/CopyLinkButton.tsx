'use client'

import { useState } from 'react'

/** Copy the current lesson URL to the clipboard (reader top-bar control). */
export function CopyLinkButton() {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      aria-label="Copy lesson link"
      title={copied ? 'Copied' : 'Copy lesson link'}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(window.location.href)
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        } catch {
          setCopied(false)
        }
      }}
      className="absolute -top-[66px] right-[22px] flex h-[37px] w-[43px] items-center justify-center rounded-[5px] bg-[#6662ff] text-white"
    >
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
      </svg>
    </button>
  )
}
