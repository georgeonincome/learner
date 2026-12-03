'use client'

import { useState } from 'react'

/** Reference "Share" button — copies the current URL to the clipboard. */
export function ShareButton() {
  const [copied, setCopied] = useState(false)
  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard unavailable (e.g. insecure context) — fall back to prompt.
      window.prompt('Copy this link:', window.location.href)
    }
  }
  return (
    <button type="button" className="_course_details_rating_button_wishlist" onClick={share}>
      <span className="icon" aria-hidden="true">
        <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" fill="none" viewBox="0 0 20 20">
          <path fillRule="evenodd" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.44" d="M14.704 2.8a2.16 2.16 0 110 4.32 2.16 2.16 0 010-4.32zM6.064 7.84a2.16 2.16 0 11.001 4.319 2.16 2.16 0 010-4.32zM14.704 12.88a2.16 2.16 0 110 4.32 2.16 2.16 0 010-4.32z" clipRule="evenodd" />
          <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.44" d="M7.928 11.086l4.918 2.867m-.008-7.906l-4.91 2.865" />
        </svg>
      </span>
      {copied ? 'Copied' : 'Share'}
    </button>
  )
}