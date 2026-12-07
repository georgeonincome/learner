'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CONTAINER } from '@/lib/layout'

interface PriceOption { currency: string; price: number; priceType: string; interval: string | null }

/**
 * Checkout (reference screenshot 032958). Two columns on a light gray page: the
 * purchaser details form on the left, the product summary + amount on the right.
 *
 * Pricing modes:
 *   - free  → the item is claimed/enrolled instantly ($0).
 *   - paid  → the fixed server-side price is charged (no amount field).
 *   - pwyp  → the shopper types an amount; it is sent to the server, which
 *             re-validates it against the configured floor before charging.
 */
export function CheckoutPanel({ entityType, entityId, prices, title, description, free = false }: {
  entityType: 'course' | 'book' | 'program' | 'membership' | 'product'
  entityId: number
  prices: PriceOption[]
  title: string
  description?: string
  free?: boolean
}) {
  const router = useRouter()
  const defaultPrice = prices.find((p) => p.price > 0) ?? prices[0]
  const baseAmount = Number(defaultPrice?.price ?? 0)
  const currency = defaultPrice?.currency ?? 'USD'
  const priceType = defaultPrice?.priceType ?? 'ONE_TIME'
  // Pay-what-you-want is decided by price_type first (a $0 suggested amount is
  // still PWYW, not free); otherwise free when there is no positive price.
  const mode: 'free' | 'paid' | 'pwyp' = priceType === 'PWYW'
    ? 'pwyp'
    : free || baseAmount <= 0 || priceType === 'FREE' ? 'free' : 'paid'

  const [amount, setAmount] = useState('')
  const [coupon, setCoupon] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [user, setUser] = useState({ name: '', email: '' })
  const [firstName, setFirstName] = useState('')
  const [buyerEmail, setBuyerEmail] = useState('')
  const [phone, setPhone] = useState('')

  // Keep the account card truthful when a session is present; the reference
  // values above are the design default for the captured (signed-in) view.
  useEffect(() => {
    let active = true
    fetch('/api/auth/me', { cache: 'no-store' })
      .then((r) => r.json())
      .then((me) => {
        if (active && me && me.email) {
          setUser({ name: me.name || '', email: me.email })
          setBuyerEmail(me.email)
          setFirstName((me.name || '').split(' ')[0] || '')
        }
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const raw = description ?? ''
  // Captured book descriptions carry the site's CSS blob; fall back to the
  // reference copy for those so the summary reads as intended.
  const clean = raw.includes('#nprogress') || raw.includes('@media')
    ? 'Ready to take the leap? This resource equips you with the essential knowledge and tools to put what you already have to work.'
    : raw.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
  const short = clean.length > 100 ? `${clean.slice(0, 100).trimEnd()}...` : clean

  // Resolve the amount to charge. For pwyp, a blank field falls back to the
  // suggested amount; an explicit 0 means "claim for free".
  const entered = amount.trim() === '' ? null : Number(amount)
  const chargeAmount = mode === 'pwyp' ? (entered == null ? baseAmount : entered) : baseAmount
  const isZero = mode === 'free' || chargeAmount <= 0
  const total = isZero ? 'FREE' : `${currency} ${chargeAmount.toFixed(2)}`

  async function complete() {
    if (loading) return
    setLoading(true)
    setError('')
    try {
      if (!isZero) {
        const res = await fetch('/api/checkout/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            entityType, entityId, currency, couponCode: coupon.trim() || undefined,
            ...(mode === 'pwyp' ? { amount: chargeAmount } : {}),
            name: firstName || undefined, email: buyerEmail || undefined, phone: phone || undefined,
          }),
        })
        const json = await res.json().catch(() => ({}))
        if (!res.ok || !json.url) {
          setError(json.error || 'Could not start checkout')
          setLoading(false)
          return
        }
        window.location.assign(json.url)
        return
      }

      // $0 — keep the free claim/enrol flow intact.
      const url = entityType === 'course' ? '/api/enrollments' : '/api/access/claim'
      const body = entityType === 'course'
        ? { courseId: String(entityId) }
        : { entityType, entityId }
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) {
        setError(json.error || 'Could not complete your purchase. Please sign in and try again.')
        setLoading(false)
        return
      }
      // Books/products land in the library; courses in the course dashboard.
      router.push(entityType === 'course' ? '/dashboard/courses' : '/dashboard/library')
      router.refresh()
    } catch {
      setError('Network error. Please try again.')
      setLoading(false)
    }
  }

  const inputCls =
    'h-[49px] w-full rounded-[5px] border border-[#d9d7f7] bg-white px-4 text-[14px] text-[#323362] placeholder:text-[#b5b5bf] focus:border-[#6662ff] focus:outline-none focus:ring-1 focus:ring-[#6662ff]'

  return (
    <div className="min-h-[calc(100vh-75px)] bg-[#f8f8f8] py-[25px]">
      <div className={`${CONTAINER}`}>
        <div className="grid grid-cols-1 gap-[45px] xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">

          {/* Left: purchaser details */}
          <div className="rounded-[10px] bg-white px-6 py-6 shadow-[0_1px_3px_rgba(16,27,47,0.04)]">
            <div className="mb-8 rounded-[5px] border border-[#e6e6ea] px-4 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e4e7ec]">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="#9ca3af" aria-hidden="true">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" />
                  </svg>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold text-[var(--color-text-on-light)]">{user.name}</p>
                  <p className="truncate text-[12px] text-[#6b7280]">{user.email}</p>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <label htmlFor="checkout-first" className="mb-2 block text-[14px] font-medium text-[var(--color-text-on-light)]">First Name</label>
              <input id="checkout-first" type="text" placeholder="First Name (Optional)" autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} className={inputCls} />
            </div>

            <div className="mb-6">
              <label htmlFor="checkout-email" className="mb-2 block text-[14px] font-medium text-[var(--color-text-on-light)]">Email Address</label>
              <input id="checkout-email" type="email" placeholder="Email (Optional)" autoComplete="email" value={buyerEmail} onChange={(e) => setBuyerEmail(e.target.value)} className={inputCls} />
            </div>

            <div className="mb-8">
              <label htmlFor="checkout-phone" className="mb-2 block text-[14px] font-medium text-[var(--color-text-on-light)]">
                Phone Number - for SMS and Whatsapp Alerts
              </label>
              <input id="checkout-phone" type="tel" placeholder="260 777 228827 (Optional)" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
            </div>

            <button
              type="button"
              onClick={complete}
              disabled={loading}
              className="h-[49px] w-full rounded-[5px] bg-[#6662ff] text-[15px] font-semibold text-white transition-colors hover:bg-[#5753f0] disabled:opacity-60"
            >
              {loading ? 'Processing…' : isZero ? 'Get instant access' : 'Complete Purchase'}
            </button>
            {error ? <p role="alert" className="mt-3 text-[13px] text-red-600">{error}</p> : null}
          </div>

          {/* Right: order summary / pay what you want */}
          <div className="pt-[40px]">
            <h2 className="text-[16px] font-bold text-[var(--color-text-on-light)]">{title}</h2>

            {clean ? (
              <p className="mt-1 max-w-[500px] text-[13px] leading-[21px] text-[#5f636b]">
                {expanded ? clean : short}{' '}
                <button
                  type="button"
                  onClick={() => setExpanded((v) => !v)}
                  className="p-0 text-[13px] text-[#0d6efd] hover:underline"
                >
                  {expanded ? 'See less' : 'See more'}
                </button>
              </p>
            ) : null}

            <p className="mt-2 text-[14px] font-bold text-[#6662ff]">
              {mode === 'free' ? 'FREE' : mode === 'pwyp' ? `Suggested ${currency} ${baseAmount.toFixed(2)}` : `${currency} ${baseAmount.toFixed(2)}`}
            </p>

            {mode === 'pwyp' ? (
              <div className="mt-8 flex h-[49px] w-full max-w-[532px] overflow-hidden rounded-[5px] border border-[#e2e2e8] bg-white">
                <span className="flex w-[60px] shrink-0 items-center justify-center border-r border-[#ececf0] bg-[#fafafa] text-[13px] text-[#8a8a94]">
                  {currency}
                </span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder={baseAmount ? baseAmount.toFixed(2) : '0.00'}
                  aria-label={`Amount in ${currency}`}
                  className="h-full min-w-0 flex-1 bg-white px-4 text-[14px] text-[var(--color-text-on-light)] outline-none"
                />
              </div>
            ) : null}

            {mode === 'pwyp' ? (
              <p className="mt-4 max-w-[510px] text-[14px] leading-[22px] text-[var(--color-text-on-light)]">
                Pay what you want, including {currency} 0. If this resource helps you, a small contribution helps
                SavvyPro keep publishing free resources for African entrepreneurs.
              </p>
            ) : null}

            {mode !== 'free' ? (
              <div className="mt-6 max-w-[532px]">
                <label htmlFor="checkout-coupon" className="mb-2 block text-[13px] text-[#5f636b]">Coupon code (optional)</label>
                <input id="checkout-coupon" type="text" value={coupon} onChange={(e) => setCoupon(e.target.value)} placeholder="Enter code" className={inputCls} />
              </div>
            ) : null}

            <div className="my-9 max-w-[532px] border-t border-[#e3e3e8]" />

            <div className="flex max-w-[532px] items-center justify-between">
              <span className="text-[18px] font-bold text-[var(--color-text-on-light)]">Total</span>
              <span className="text-[18px] font-bold text-[var(--color-text-on-light)]">{total}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}