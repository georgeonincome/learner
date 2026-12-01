'use client'

import { useState } from 'react'

interface Item {
  title?: { default?: string }
  text?: { default?: string }
  isDefaultOpen?: boolean
}

export function SiteAccordion({ items, className }: { items: Item[]; className?: string }) {
  const [open, setOpen] = useState<number | null>(() => {
    const i = items.findIndex((it) => it.isDefaultOpen)
    return i >= 0 ? i : 0
  })

  return (
    <div className={className ?? 'ezy_accordion'} style={{ borderTop: '1px solid #e5e5e5' }}>
      {items.map((it, i) => {
        const isOpen = open === i
        return (
          <div key={i} style={{ borderBottom: '1px solid #e5e5e5' }}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : i)}
              style={{
                display: 'flex',
                width: '100%',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                padding: '16px 4px',
                background: 'transparent',
                border: 0,
                cursor: 'pointer',
                font: 'inherit',
                fontSize: 16,
                fontWeight: 600,
                color: 'var(--color-text-on-light)',
                textAlign: 'left',
              }}
            >
              <span>{it.title?.default}</span>
              <span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1 }}>
                {isOpen ? '−' : '+'}
              </span>
            </button>
            {isOpen ? (
              <div
                style={{ padding: '0 4px 16px', color: '#5b6475', fontSize: 15 }}
                dangerouslySetInnerHTML={{ __html: it.text?.default ?? '' }}
              />
            ) : null}
          </div>
        )
      })}
    </div>
  )
}
