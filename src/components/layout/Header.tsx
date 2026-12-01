'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import brand from '@/content/brand.json'
import homeData from '@/content/home.json'
import { CONTAINER } from '@/lib/layout'
import { CartDrawer } from '@/components/commerce/CartDrawer'

/**
 * SavvyPro reference navbar.
 *
 * Logged out: public menu + STUDENT LOGIN + Sign up / Login. The authenticated
 * rail (messages, notifications, profile, cart) is NOT rendered at all.
 * Logged in: the same public menu, MY DASHBOARD, and the authenticated rail.
 *
 * Exactly one nav item carries the reference active colour (var(--color-primary-hover)); idle
 * items are var(--color-text-on-light) and hover uses the CTA purple (var(--color-primary)).
 */
type NavItem = { label: string; href: string; match?: string[] }
type HeaderUser = { name?: string; email?: string } | null

const NAV: NavItem[] = (homeData as { nav: { label: string; href: string }[] }).nav

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]'
const IDLE = `no-underline text-center text-base font-medium leading-tight text-black transition-colors hover:text-[var(--color-primary-hover)] ${FOCUS}`
const ACTIVE = `no-underline text-center text-base font-semibold leading-tight text-[var(--color-primary-hover)] ${FOCUS}`
const ICON_BTN =
  'relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e2e2ea] bg-white text-[var(--color-primary)] transition-colors hover:bg-[var(--color-light-gray)]'

const SIGNIN = (callback: string) => `/signin?callbackUrl=${encodeURIComponent(callback)}`

function isMatch(item: NavItem, pathname: string): boolean {
  const targets = item.match?.length ? item.match : [item.href]
  return targets.some((target) =>
    target === '/' ? pathname === '/' : pathname === target || pathname.startsWith(`${target}/`),
  )
}

export function Header({ user = null, cartCount = 0, unread = 0 }: {
  user?: HeaderUser
  cartCount?: number
  unread?: number
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [messagesOpen, setMessagesOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [inbox, setInbox] = useState<{ id: string; title?: string; message?: string; body?: string; created_at?: string }[]>([])

  useEffect(() => {
    setOpen(false)
    setMessagesOpen(false)
    setNotificationsOpen(false)
  }, [pathname])

  // Real notification inbox (only for signed-in users).
  useEffect(() => {
    if (!notificationsOpen || !user) return
    void fetch('/api/notifications?limit=5', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setInbox(d.items ?? []))
      .catch(() => setInbox([]))
  }, [notificationsOpen, user])

  // STUDENT LOGIN becomes MY DASHBOARD once authenticated; keep the href as
  // the source of truth for active state (never the label).
  const navItems: NavItem[] = NAV.map((item) =>
    item.label === 'STUDENT LOGIN'
      ? {
          ...item,
          label: user ? 'MY DASHBOARD' : 'STUDENT LOGIN',
          href: user ? '/dashboard' : item.href,
          match: user ? ['/dashboard'] : ['/signin', '/login'],
        }
      : item,
  )

  // Pick the longest matching href so nested routes stay on the most specific
  // item and there is only ever ONE active highlight.
  const activeHref = navItems
    .filter((item) => isMatch(item, pathname))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href

  const notificationsHref = '/dashboard/notifications'
  const messagesHref = '/dashboard/community'
  const profileHref = '/dashboard/profile'

  return (
    <header className="sticky left-0 top-0 z-[1000] w-full bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)]">
      <div className={CONTAINER}>
        <div className="flex h-[75px] w-full items-center justify-between gap-4">
          <Link href="/" aria-label={`${brand.name} home`} className="flex h-full shrink-0 items-center no-underline">
            <img src="/assets/savvypro-logo.jpg" alt="SavvyPro" className="h-auto max-h-[60px] w-auto max-w-[96px] min-[440px]:max-w-[128px] sm:max-w-[160px] object-contain" />
          </Link>

          <nav aria-label="Primary" className="hidden max-w-[720px] flex-1 items-center justify-center xl:flex">
            <ul className="m-0 flex list-none items-center gap-x-5 p-0">
              {navItems.map((item) => {
                const active = item.href === activeHref
                return (
                  <li key={item.href} className="relative">
                    <Link href={item.href} aria-current={active ? 'page' : undefined} className={active ? ACTIVE : IDLE}>
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {!user ? (
              /* Logged-out: reference order is filled Sign up, outlined Login,
                 with the cart visible at every breakpoint. */
              <>
                <div className="hidden items-center gap-2 sm:flex">
                  <Link href="/signup" className="no-underline rounded-lg bg-[var(--color-primary)] px-4 py-2 text-base font-medium text-white transition-colors hover:bg-[var(--color-primary-hover)]">Sign up</Link>
                  <Link href="/login" className="no-underline rounded-lg border border-[var(--color-border)] bg-white px-4 py-2 text-base font-medium text-black transition-colors hover:bg-[var(--color-light-gray)]">Login</Link>
                </div>
                <Link href="/cart" className="relative flex items-center gap-1.5 text-[var(--color-primary)] no-underline hover:text-[var(--color-primary-hover)]" aria-label="Cart">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                  </svg>
                  <span className="hidden text-sm font-semibold sm:inline">Cart</span>
                  {cartCount > 0 ? <span className="absolute -right-2 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff007a] px-1 text-[10px] font-bold text-white">{cartCount}</span> : null}
                </Link>
              </>
            ) : (
              <>
                <div className="relative hidden sm:block">
                  <button
                    type="button"
                    aria-label="Messages"
                    aria-expanded={messagesOpen}
                    onClick={() => { setMessagesOpen((v) => !v); setNotificationsOpen(false) }}
                    className={`${ICON_BTN} bg-[var(--color-primary)]`}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M21 11.5a8.4 8.4 0 0 1-9 8.4 9 9 0 0 1-3.9-.9L3 21l1.9-4.6A8.4 8.4 0 0 1 4 11.5a8.5 8.5 0 0 1 8.5-8.5h.5a8.5 8.5 0 0 1 8 8z" />
                      <path d="M8 11h8M8 14h5" />
                    </svg>
                  </button>
                  {messagesOpen ? (
                    <div className="absolute right-0 top-[46px] w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-md border border-[var(--color-border)] bg-white shadow-xl">
                      <p className="border-b border-[var(--color-border)] px-4 py-3 text-sm font-semibold text-[var(--color-text-on-light)]">Messages</p>
                      <Link href={messagesHref} onClick={() => setMessagesOpen(false)} className="block bg-[var(--color-primary)] py-3 text-center text-sm font-semibold text-white no-underline">Open community messages</Link>
                    </div>
                  ) : null}
                </div>

                <div className="relative hidden sm:block">
                  <button
                    type="button"
                    aria-label="Notifications"
                    aria-expanded={notificationsOpen}
                    onClick={() => { setNotificationsOpen((v) => !v); setMessagesOpen(false) }}
                    className={ICON_BTN}
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
                    </svg>
                    {unread > 0 ? (
                      <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[var(--color-primary)] px-1 text-[10px] font-bold text-white">{unread}</span>
                    ) : null}
                  </button>
                  {notificationsOpen ? (
                    <div className="absolute right-0 top-[46px] w-[360px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-md border border-[var(--color-border)] bg-white shadow-xl">
                      <p className="border-b border-[var(--color-border)] px-4 py-3 text-sm font-semibold text-[var(--color-text-on-light)]">Notification</p>
                      {inbox.length === 0 ? (
                        <p className="px-4 py-8 text-center text-sm text-[#5b6475]">You are all caught up.</p>
                      ) : (
                        <ul className="m-0 max-h-[280px] list-none overflow-auto p-0">
                          {inbox.map((n) => (
                            <li key={n.id} className="border-b border-[var(--color-border)] px-4 py-2.5">
                              <p className="text-[13px] font-medium text-[var(--color-text-on-light)]">{n.title || n.message || n.body}</p>
                              {n.created_at ? <p className="text-[11px] text-[#9ca3af]">{new Date(n.created_at).toLocaleString()}</p> : null}
                            </li>
                          ))}
                        </ul>
                      )}
                      <Link href={notificationsHref} onClick={() => setNotificationsOpen(false)} className="block w-full bg-[var(--color-primary)] py-3 text-center text-sm font-semibold text-white no-underline">See All Notifications</Link>
                    </div>
                  ) : null}
                </div>

                <Link href={profileHref} aria-label="My profile" title="My profile" className={ICON_BTN}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="var(--color-text-muted)" aria-hidden>
                    <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5z" />
                  </svg>
                </Link>

                <div className="relative flex items-center gap-1.5 px-1">
                  <button type="button" onClick={() => setCartOpen(true)} aria-label={`Open cart, ${cartCount} items`} className="flex items-center text-[var(--color-text-on-light)]">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                      <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                    </svg>
                  </button>
                  <Link href="/cart" className="hidden text-[13px] font-medium text-[var(--color-text-on-light)] no-underline hover:text-[var(--color-primary)] sm:inline">Cart</Link>
                  {cartCount > 0 ? (
                    <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff007a] px-1 text-[10px] font-bold text-white">{cartCount}</span>
                  ) : null}
                </div>
              </>
            )}

            <button
              type="button"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[var(--color-text-on-light)] xl:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                {open ? <path d="M18 6 6 18M6 6l12 12" /> : <><path d="M4 12h16" /><path d="M4 18h16" /><path d="M4 6h16" /></>}
              </svg>
            </button>
          </div>
        </div>

        {open ? (
          <nav aria-label="Mobile" className="border-t border-gray-100 bg-white px-4 py-3 xl:hidden">
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {navItems.map((item) => {
                const active = item.href === activeHref
                return (
                  <li key={item.href}>
                    <Link href={item.href} aria-current={active ? 'page' : undefined} className={`block rounded-md px-2 py-2 text-[15px] no-underline ${active ? ACTIVE : 'font-medium text-[var(--color-text-on-light)]'}`}>
                      {item.label}
                    </Link>
                  </li>
                )
              })}
              {user ? (
                <>
                  <li><Link href={messagesHref} className="block rounded-md px-2 py-2 text-[15px] font-medium text-[var(--color-text-on-light)] no-underline">Messages</Link></li>
                  <li><Link href={notificationsHref} className="block rounded-md px-2 py-2 text-[15px] font-medium text-[var(--color-text-on-light)] no-underline">Notifications</Link></li>
                  <li><Link href={profileHref} className="block rounded-md px-2 py-2 text-[15px] font-medium text-[var(--color-text-on-light)] no-underline">My profile</Link></li>
                  <li><Link href="/cart" className="block rounded-md px-2 py-2 text-[15px] font-medium text-[var(--color-text-on-light)] no-underline">Cart ({cartCount})</Link></li>
                </>
              ) : (
                <>
                  <li><Link href="/signup" className="block rounded-md px-2 py-2 text-[15px] font-medium text-[var(--color-text-on-light)] no-underline">Sign up</Link></li>
                  <li><Link href="/login" className="block rounded-md px-2 py-2 text-[15px] font-medium text-[var(--color-text-on-light)] no-underline">Login</Link></li>
                  <li><Link href="/cart" className="block rounded-md px-2 py-2 text-[15px] font-medium text-[var(--color-text-on-light)] no-underline">Cart ({cartCount})</Link></li>
                </>
              )}
            </ul>
          </nav>
        ) : null}
      </div>
      {user ? <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} /> : null}
    </header>
  )
}
