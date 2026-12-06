'use client'

import { SmartImage } from '@/components/site/SmartImage'
import { useCallback, useEffect, useState } from 'react'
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
  available: boolean
}
interface CartData { items: CartItem[]; count: number; subtotal: number; currency: string }

const money = (amount: number, currency: string) => `${currency.toUpperCase()} ${amount.toFixed(2)}`

/** Full cart page wired to the same Turso-backed service as the drawer. */
export function CartPanel() {
  const router = useRouter()
  const [cart, setCart] = useState<CartData>({ items: [], count: 0, subtotal: 0, currency: 'USD' })
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/cart', { cache: 'no-store' })
      const json = await res.json().catch(() => ({}))
      setCart({ items: json.items ?? [], count: Number(json.count ?? 0), subtotal: Number(json.subtotal ?? 0), currency: json.currency ?? 'USD' })
    } catch { setError('Could not load your cart.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => { void load() }, [load])

  async function mutate(path: string, init: RequestInit) {
    setBusy(true); setError('')
    try {
      const res = await fetch(path, init)
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error ?? 'Could not update your cart.')
      setCart({ items: json.items ?? [], count: Number(json.count ?? 0), subtotal: Number(json.subtotal ?? 0), currency: json.currency ?? 'USD' })
      router.refresh()
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not update your cart.') }
    finally { setBusy(false) }
  }

  async function checkout() {
    setBusy(true); setError('')
    try {
      const res = await fetch('/api/checkout/cart', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error ?? 'Could not start checkout.')
      if (json.url) { window.location.assign(json.url); return }
      if (json.redirect) { router.push(json.redirect); router.refresh(); return }
      throw new Error('No checkout destination was returned.')
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not start checkout.'); setBusy(false) }
  }

  if (loading) return <div className="rounded-[10px] bg-white px-6 py-16 text-center text-sm text-[#8b8b93]">Loading your cart…</div>

  if (!cart.items.length) {
    return (
      <div className="flex min-h-[440px] flex-col items-center justify-center rounded-[10px] bg-white px-6 py-12 text-center shadow-[0_1px_3px_rgba(16,27,47,0.04)]">
        <div className="mb-6 flex h-[110px] w-[110px] items-center justify-center rounded-full bg-[#f4f4f6]">
          <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#c9c9d1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
        </div>
        <p className="text-[15px] font-bold text-[var(--color-text-on-light)]">Your cart is empty</p>
        <p className="mt-2 text-[13px] text-[#8b8b93]">Add courses and books to get started.</p>
        <Link href="/courses" className="mt-8 inline-flex items-center justify-center rounded-[5px] border border-[#6662ff] bg-white px-6 py-2.5 text-[13px] font-medium text-[#6662ff] no-underline hover:bg-[#f5f5ff]">Continue Browsing</Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {error ? <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p> : null}
      {cart.items.map((item) => (
        <div key={item.id} className="flex flex-wrap items-center gap-4 rounded-[10px] border border-[#e6e6ea] bg-white p-4">
          <Link href={item.href} className="shrink-0">
            {item.image ? <SmartImage src={item.image} alt="" className="h-20 w-20 rounded-md object-cover" fallbackClassName="h-20 w-20 rounded-md border-0" /> : <span className="flex h-20 w-20 items-center justify-center rounded-md bg-[#f1f2f6] text-[11px] font-semibold uppercase text-[#8b8b93]">{item.productType}</span>}
          </Link>
          <div className="min-w-[180px] flex-1">
            <Link href={item.href} className="text-[15px] font-semibold text-[var(--color-text-on-light)] no-underline hover:text-[#6662ff]">{item.title}</Link>
            <p className="mt-0.5 text-[12px] capitalize text-[#8b8b93]">{item.productType}</p>
          </div>
          <div className="flex items-center rounded border border-[#d1d5db]">
            <button type="button" aria-label="Decrease quantity" disabled={busy} onClick={() => mutate('/api/cart', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ itemId: item.id, quantity: item.quantity - 1 }) })} className="px-3 py-1.5 text-[14px] text-[#5b6475] hover:text-[#6662ff] disabled:opacity-50">−</button>
            <span className="min-w-6 text-center text-[13px]">{item.quantity}</span>
            <button type="button" aria-label="Increase quantity" disabled={busy} onClick={() => mutate('/api/cart', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ itemId: item.id, quantity: item.quantity + 1 }) })} className="px-3 py-1.5 text-[14px] text-[#5b6475] hover:text-[#6662ff] disabled:opacity-50">+</button>
          </div>
          <p className="w-24 text-right text-[14px] font-bold text-[#6662ff]">{item.free ? 'FREE' : money(item.lineTotal, item.currency)}</p>
          <button type="button" disabled={busy} onClick={() => mutate(`/api/cart?itemId=${encodeURIComponent(item.id)}`, { method: 'DELETE' })} className="text-[12px] text-[#9ca3af] hover:text-red-600 disabled:opacity-50">Remove</button>
        </div>
      ))}
      <div className="rounded-[10px] border border-[#e6e6ea] bg-white p-5">
        <div className="flex items-center justify-between text-[16px] font-bold text-[var(--color-text-on-light)]">
          <span>Subtotal ({cart.count} {cart.count === 1 ? 'item' : 'items'})</span>
          <span>{cart.subtotal > 0 ? money(cart.subtotal, cart.currency) : 'FREE'}</span>
        </div>
        <button type="button" onClick={checkout} disabled={busy} className="mt-5 h-[46px] w-full rounded-[5px] bg-[#6662ff] text-[14px] font-semibold text-white hover:bg-[#5753f0] disabled:opacity-60">
          {busy ? 'Processing…' : 'Continue to checkout'}
        </button>
      </div>
    </div>
  )
}
