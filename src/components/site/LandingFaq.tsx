'use client'

import { useState } from 'react'

/** Accessible, single-open FAQ accordion with a clean card layout. */
export function LandingFaq({ items }: { items: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={i} className={`rounded-[10px] border bg-white transition-colors ${isOpen ? 'border-[#6662ff]' : 'border-[var(--color-border)]'}`}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="font-heading text-[15px] font-semibold text-[var(--color-text-on-light)]">{item.q}</span>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-lg leading-none ${isOpen ? 'bg-[#6662ff] text-white' : 'bg-[#f1f2f6] text-[#6662ff]'}`} aria-hidden="true">
                {isOpen ? '−' : '+'}
              </span>
            </button>
            {isOpen ? (
              <div className="border-t border-[var(--color-border)] px-5 py-4 text-[14px] leading-7 text-[#5b6475]">{item.a}</div>
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
