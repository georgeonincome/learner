'use client'

import { SmartImage } from '@/components/site/SmartImage'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface CartItem {
  id: string
  productType: string
  productId: number
  quantity: number
  title: string
  slug: string
  description: string
  image: string | null
  price: number
  currency: string
  priceType: string
  lineTotal: number
  href: string
  free: boolean
  owned: boolean
  available: boolean
  pwyp: boolean
  minAmount: number
  suggestedAmount: number
}

interface CartData {
  items: CartItem[]
  count: number
  subtotal: number
  currency: string
}

const money = (amount: number, currency: string) =>
  `${currency.toUpperCase()} ${amount.toFixed(2)}`

/** Full right-hand cart drawer: manage quantities, remove items and check out. */
export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter()
  const panelRef = useRef<HTMLDivElement>(null)
  const [mounted, setMounted] = useState(false)
  const [cart, setCart] = useState<CartData>({ items: [], count: 0, subtotal: 0, currency: 'USD' })
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [checkingOut, setCheckingOut] = useState(false)
  const [error, setError] = useState('')
  const [drafts, setDrafts] = useState<Record<string, string>>({})

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/cart', { cache: 'no-store' })
      const json = await res.json().catch(() => ({}))
      setCart({
        items: json.items ?? [],
        count: Number(json.count ?? 0),
        subtotal: Number(json.subtotal ?? 0),
        currency: json.currency ?? 'USD',
      })
    } catch {
      setError('Could not load your cart.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { if (open) void load() }, [open, load])

  // The drawer is portaled to <body> so it is never trapped inside the header's
  // backdrop-filter containing block (which otherwise renders it behind the page).
  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    panelRef.current?.focus()
    return () => {
      document.body.style.overflow = previous
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  async function mutate(path: string, init: RequestInit) {
    setBusyId('all')
    setError('')
    try {
      const res = await fetch(path, init)
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error ?? 'Could not update your cart.')
      setCart({
        items: json.items ?? [],
        count: Number(json.count ?? 0),
        subtotal: Number(json.subtotal ?? 0),
        currency: json.currency ?? 'USD',
      })
      // Keep the header cart badge in sync after quantity changes/removals.
      window.dispatchEvent(new CustomEvent('savvypro:cart-updated'))
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update your cart.')
    } finally {
      setBusyId(null)
    }
  }

  function changeQuantity(item: CartItem, next: number) {
    if (next < 1) return void remove(item)
    void mutate('/api/cart', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: item.id, quantity: next }),
    })
  }

  function remove(item: CartItem) {
    void mutate(`/api/cart?itemId=${encodeURIComponent(item.id)}`, { method: 'DELETE' })
  }

  function setAmount(item: CartItem, value: string) {
    const amount = value.trim() === '' ? null : Number(value)
    void mutate('/api/cart', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemId: item.id, customAmount: amount }),
    })
  }

  async function checkout() {
    if (checkingOut) return
    setCheckingOut(true)
    setError('')
    try {
      const res = await fetch('/api/checkout/cart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error ?? 'Could not start checkout.')
      if (json.url) {
        window.location.assign(json.url)
        return
      }
      if (json.owned && json.dashboard) {
        onClose()
        router.push(json.dashboard)
        router.refresh()
        return
      }
      if (json.redirect) {
        onClose()
        router.push(json.redirect)
        router.refresh()
        return
      }
      throw new Error('No checkout destination was returned.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not start checkout.')
      setCheckingOut(false)
    }
  }

  if (!open || !mounted) return null

  const paidItems = cart.items.filter((i) => !i.free && !i.owned)

  return createPortal(
    <div className="fixed inset-0 z-[2000]" role="dialog" aria-modal="true" aria-label="Your Cart">
      <button type="button" aria-label="Close cart" onClick={onClose} className="absolute inset-0 h-full w-full cursor-default bg-black/50" />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="absolute right-0 top-0 flex h-full w-full max-w-[440px] flex-col bg-white shadow-2xl outline-none"
      >
        <div className="flex h-[60px] shrink-0 items-center gap-3 border-b border-[var(--color-border)] px-5 text-[#101b2f]">
          <button type="button" onClick={onClose} aria-label="Close cart" className="text-2xl font-normal leading-none">×</button>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          <span className="text-sm font-bold">Your Cart</span>
          <span className="ml-auto rounded-full bg-[#efefff] px-2 py-0.5 text-xs font-semibold text-[#6662ff]">{cart.count}</span>
        </div>

        {error ? (
          <p role="alert" className="mx-5 mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</p>
        ) : null}

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {loading ? (
            <div className="space-y-4">
              {[0, 1, 2].map((n) => <div key={n} className="h-24 animate-pulse rounded-lg bg-[#f3f4f6]" />)}
            </div>
          ) : cart.items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-6 flex h-[110px] w-[110px] items-center justify-center rounded-full bg-[#f4f4f6]">
                <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#c9c9d1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
              </div>
              <p className="text-[15px] font-bold text-[var(--color-text-on-light)]">Your cart is empty</p>
              <p className="mt-2 text-[13px] text-[#8b8b93]">Add courses and books to get started.</p>
              <Link href="/courses" onClick={onClose} className="mt-8 inline-flex items-center justify-center rounded-[5px] border border-[#6662ff] bg-white px-6 py-2.5 text-[13px] font-medium text-[#6662ff] no-underline hover:bg-[#f5f5ff]">
                Continue Browsing
              </Link>
            </div>
          ) : (
            <ul className="m-0 list-none space-y-3 p-0">
              {cart.items.map((item) => (
                <li key={item.id} className="flex gap-3 rounded-lg border border-[#e6e6ea] p-3">
                  <Link href={item.href} onClick={onClose} className="shrink-0">
                    {item.image ? (
                      <SmartImage src={item.image} alt="" className="h-[70px] w-[70px] rounded-md object-cover" fallbackClassName="h-[70px] w-[70px] rounded-md border-0" />
                    ) : (
                      <span className="flex h-[70px] w-[70px] items-center justify-center rounded-md bg-[#f1f2f6] text-[11px] font-semibold uppercase text-[#8b8b93]">{item.productType}</span>
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link href={item.href} onClick={onClose} className="line-clamp-2 text-[13px] font-semibold text-[var(--color-text-on-light)] no-underline hover:text-[#6662ff]">
                      {item.title}
                    </Link>
                    <p className="mt-0.5 text-[11px] capitalize text-[#8b8b93]">{item.productType}</p>
                    {item.owned ? (
                      <div className="mt-2 rounded-[6px] border border-[#b7e4cd] bg-[#eaf8f0] px-2.5 py-2">
                        <p className="text-[12px] font-semibold text-[#12805c]">✓ In your library</p>
                        <Link href={item.productType === 'book' ? '/student/books' : '/dashboard/courses'} onClick={onClose} className="mt-1 inline-block text-[11px] font-semibold text-[#12805c] underline">Go to Dashboard →</Link>
                      </div>
                    ) : (
                      <>
                    <p className="mt-1 text-[13px] font-bold text-[#6662ff]">
                      {item.free ? 'FREE' : item.pwyp && !item.price ? 'Pay what you want' : money(item.price, item.currency)}
                    </p>
                    {item.pwyp && !item.free ? (
                      <div className="mt-2">
                        <label className="text-[10px] uppercase tracking-wide text-[#9ca3af]">Your amount ({item.currency})</label>
                        <div className="mt-1 flex items-center gap-2">
                          <input
                            type="number"
                            min={item.minAmount || 0}
                            step="0.01"
                            inputMode="decimal"
                            value={drafts[item.id] ?? (item.price ? String(item.price) : '')}
                            onChange={(e) => setDrafts({ ...drafts, [item.id]: e.target.value })}
                            onBlur={(e) => setAmount(item, e.target.value)}
                            onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur() }}
                            className="h-8 w-24 rounded border border-[#d1d5db] px-2 text-[12px] text-[var(--color-text-on-light)] outline-none focus:border-[#6662ff]"
                          />
                          {item.minAmount > 0 ? <span className="text-[10px] text-[#9ca3af]">min {money(item.minAmount, item.currency)}</span> : null}
                        </div>
                      </div>
                    ) : null}
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex items-center rounded border border-[#d1d5db]">
                        <button type="button" aria-label="Decrease quantity" disabled={busyId !== null} onClick={() => changeQuantity(item, item.quantity - 1)} className="px-2 py-1 text-[13px] text-[#5b6475] hover:text-[#6662ff] disabled:opacity-50">−</button>
                        <span className="min-w-5 text-center text-[12px] text-[var(--color-text-on-light)]">{item.quantity}</span>
                        <button type="button" aria-label="Increase quantity" disabled={busyId !== null} onClick={() => changeQuantity(item, item.quantity + 1)} className="px-2 py-1 text-[13px] text-[#5b6475] hover:text-[#6662ff] disabled:opacity-50">+</button>
                      </div>
                      <button type="button" disabled={busyId !== null} onClick={() => remove(item)} className="ml-auto text-[11px] text-[#9ca3af] hover:text-red-600 disabled:opacity-50">Remove</button>
                    </div>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.items.length > 0 ? (
          <div className="shrink-0 border-t border-[var(--color-border)] bg-white px-5 py-4">
            <div className="mb-1 flex items-center justify-between text-[13px] text-[#5b6475]">
              <span>Subtotal ({cart.count} {cart.count === 1 ? 'item' : 'items'})</span>
              <span className="font-semibold text-[var(--color-text-on-light)]">
                {paidItems.length ? money(cart.subtotal, cart.currency) : 'FREE'}
              </span>
            </div>
            <p className="mb-3 text-[11px] text-[#9ca3af]">
              {paidItems.length ? 'Free items are granted instantly at checkout.' : 'Everything here is free or already in your library.'}
            </p>
            {paidItems.length ? (
              <button
                type="button"
                onClick={checkout}
                disabled={checkingOut || busyId !== null}
                className="h-[46px] w-full rounded-[5px] bg-[#6662ff] text-[14px] font-semibold text-white hover:bg-[#5753f0] disabled:opacity-60"
              >
                {checkingOut ? 'Starting checkout…' : 'Continue to checkout'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => { onClose(); router.push('/dashboard/courses') }}
                className="h-[46px] w-full rounded-[5px] bg-[#12805c] text-[14px] font-semibold text-white hover:bg-[#0f6a4b]"
              >
                Go to Dashboard →
              </button>
            )}
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  )
}
