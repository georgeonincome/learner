'use client'

import { useCallback, useEffect, useState } from 'react'
import { Header } from './Header'

/**
 * The reference header reacts to the session and cart. This wrapper resolves
 * the current user and unread notification count from our own APIs, then hands
 * them to the reproduced header so every icon points at a working destination.
 */
export function SiteHeader({
  cartCount = 0,
  initialUser = null,
}: {
  cartCount?: number
  initialUser?: { name?: string; email?: string } | null
}) {
  // Seed from the server-resolved session; the client fetch below only
  // revalidates after focus/route changes and never clears a valid session on
  // a transient network failure.
  const [user, setUser] = useState(initialUser)
  const [unread, setUnread] = useState(0)
  const [count, setCount] = useState(cartCount)

  const loadCount = useCallback(() => {
    void fetch('/api/cart', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { count: 0 }))
      .then((data) => setCount(Number(data.count ?? 0)))
      .catch(() => {})
  }, [])

  useEffect(() => {
    loadCount()
    const onUpdate = () => loadCount()
    window.addEventListener('savvypro:cart-updated', onUpdate)
    return () => window.removeEventListener('savvypro:cart-updated', onUpdate)
  }, [loadCount])

  useEffect(() => {
    let alive = true
    const revalidate = () => {
      void fetch('/api/auth/me', { cache: 'no-store' })
        .then((r) => (r.ok ? r.json() : null))
        .then((me) => {
          if (!alive) return
          // A failed/unavailable probe must not hide a server-verified session.
          if (me) setUser({ name: me.name, email: me.email })
        })
        .catch(() => {})
    }
    revalidate()
    window.addEventListener('focus', revalidate)
    return () => { alive = false; window.removeEventListener('focus', revalidate) }
  }, [])

  useEffect(() => {
    if (!user) { setUnread(0); return }
    let alive = true
    void fetch('/api/notifications', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { unread: 0 }))
      .then((data) => { if (alive) setUnread(Number(data.unread ?? 0)) })
      .catch(() => {})
    return () => { alive = false }
  }, [user])

  return <Header user={user} cartCount={count} unread={unread} />
}
