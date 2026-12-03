'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

/**
 * Reference "Enroll now" button. Per the reference flow it does NOT charge
 * directly — it routes to the checkout page
 * (/checkout/?product_id=…&product_type=…) where the buyer enters their first
 * name, email and optional WhatsApp number and clicks "Complete purchase".
 * The checkout page then sends them to the payment gateway, or (for a free
 * item) straight to their dashboard courses.
 */
export function CourseBuyButton({
  entityType = 'course',
  entityId,
  label = 'Enroll now',
}: {
  entityType?: 'course' | 'book' | 'program' | 'membership' | 'product'
  entityId: number
  currency?: string
  isFree?: boolean
  label?: string
}) {
  const router = useRouter()
  return (
    <button
      type="button"
      className="_course_details_cnt_tabs_r8_video_buy_btn"
      onClick={() => router.push(`/checkout/?product_id=${entityId}&product_type=${entityType}`)}
    >
      {label}
    </button>
  )
}

/**
 * Reference-styled "Add to cart" secondary button (the second button in the
 * reference purchase card). Adds the item to the persistent cart.
 */
export function CourseAddToCartButton({
  entityType = 'course',
  entityId,
  label = 'Add to cart',
}: {
  entityType?: 'course' | 'book' | 'program' | 'membership' | 'product'
  entityId: number
  label?: string
}) {
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [error, setError] = useState('')

  async function add() {
    if (state === 'sending') return
    setState('sending')
    setError('')
    try {
      const res = await fetch('/api/cart', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productType: entityType, productId: entityId, quantity: 1 }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error ?? 'Could not add this item.')
      setState('done')
      window.dispatchEvent(new CustomEvent('savvypro:cart-updated', { detail: json.count ?? 1 }))
      setTimeout(() => setState('idle'), 1600)
    } catch (err) {
      setState('error')
      setError(err instanceof Error ? err.message : 'Could not add this item.')
    }
  }

  return (
    <div>
      <button
        type="button"
        className="_course_details_cnt_tabs_r8_video_btn"
        style={{ marginTop: 10 }}
        onClick={add}
        disabled={state === 'sending'}
      >
        {state === 'sending' ? 'Adding…' : state === 'done' ? '✓ Added to cart' : label}
      </button>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-[var(--color-danger)]">
          {error}
        </p>
      ) : null}
    </div>
  )
}