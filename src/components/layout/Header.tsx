'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import brand from '@/content/brand.json'
import { CartDrawer } from '@/components/commerce/CartDrawer'

/**
 * SavvyPro reference navbar — reconstructed 1:1 from the captured EzyCourse
 * header (markup + stylesheet). The DOM uses the reference's own class names
 * (`_stMenu*`, `sys-*`, `_menu_*`); their exact rules live in
 * src/styles/navbar-ref.css (extracted verbatim from the reference CSS).
 *
 * Two distinct menus, exactly as captured:
 *  - Logged OUT: Home · Starting a Business · Learn Digital Skills · Grow My
 *    Business · Build Your Expert Business · Business Solutions · Books ·
 *    Contact Us · STUDENT LOGIN, then a filled dark "Sign up" + outlined
 *    "Login" and the hamburger (shown <1200px by the reference CSS).
 *  - Logged IN: Home · Courses · Learn Digital Skills · Private Lessons ·
 *    Books · CMO Services · Contact Us · STUDENT LOGIN, then the authenticated
 *    rail (Messages, Notifications, profile → Account/Logout, Cart).
 */
type NavItem = { label: string; href: string; match?: string[] }
type HeaderUser = { name?: string; email?: string } | null

const NAV_LOGGED_OUT: NavItem[] = [
  { label: 'Starting a Business', href: '/getting-started-page' },
  { label: 'Learn Digital Skills', href: '/learn-digital-skills' },
  { label: 'Grow My Business', href: '/grow-my-business' },
  { label: 'Build Your Expert Business', href: '/build-your-expert-business' },
  { label: 'Business Solutions', href: '/business-solutions' },
  { label: 'Books', href: '/books' },
  { label: 'Contact Us', href: '/contact-us' },
  { label: 'STUDENT LOGIN', href: '/signin', match: ['/signin', '/login'] },
]

const NAV_LOGGED_IN: NavItem[] = [
  { label: 'Courses', href: '/courses' },
  { label: 'Learn Digital Skills', href: '/learn-digital-skills' },
  { label: 'Private Lessons', href: '/learning-with-a-coach' },
  { label: 'Books', href: '/books' },
  { label: 'CMO Services', href: '/business-solutions' },
  { label: 'Contact Us', href: '/contact-us' },
  // Logged-in users get Dashboard where logged-out users see STUDENT LOGIN.
  { label: 'Dashboard', href: '/dashboard', match: ['/dashboard'] },
]

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]'
const ICON_BTN =
  'relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#e2e2ea] bg-white text-[var(--color-primary)] transition-colors hover:bg-[var(--color-light-gray)]'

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
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [cartOpen, setCartOpen] = useState(false)
  const [messagesOpen, setMessagesOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)
  const [inbox, setInbox] = useState<{ id: string; title?: string; message?: string; body?: string; created_at?: string }[]>([])

  useEffect(() => {
    setOpen(false)
    setMessagesOpen(false)
    setNotificationsOpen(false)
    setProfileOpen(false)
  }, [pathname])

  // Real notification inbox (only for signed-in users).
  useEffect(() => {
    if (!notificationsOpen || !user) return
    void fetch('/api/notifications?limit=5', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setInbox(d.items ?? []))
      .catch(() => setInbox([]))
  }, [notificationsOpen, user])

  async function logout() {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
    } catch {
      /* ignore network error — cookie is cleared server-side regardless */
    }
    setProfileOpen(false)
    router.push('/')
    router.refresh()
  }

  const navItems = user ? NAV_LOGGED_IN : NAV_LOGGED_OUT

  // Pick the longest matching href so nested routes stay on the most specific
  // item and there is only ever ONE active highlight.
  const activeHref = navItems
    .filter((item) => isMatch(item, pathname))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href

  const notificationsHref = '/dashboard/notifications'
  const messagesHref = '/dashboard/community'
  const profileHref = '/dashboard/profile'
  const accountHref = '/dashboard'

  return (
    <header className="navbar-ref _stMenu sticky left-0 top-0 z-[1000] w-full border-b border-gray-100 sys-navbar-bg">
      <div className="container mx-auto px-2.5 sm:px-5">
        <div className="_stMenu_inr grid h-[75px] w-full grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-x-6">
          {/* Logo — compact round mark + wordmark keeps the nav from colliding
              with a square masthead at wide breakpoints. */}
          <div className="_stMenu_logo h-full shrink-0">
            <Link href="/" aria-label={`${brand.name} home`} className="_stMenu_logo_lnk flex h-full items-center gap-2.5 no-underline">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/logo.png" alt="" className="h-8 w-8 shrink-0 rounded-full object-contain" />
              <span className="hidden font-hero text-[16px] font-extrabold tracking-tight text-[#101b2f] min-[480px]:inline">
                {brand.name.slice(0, -2)}<span className="text-[#ff007a]">{brand.name.slice(-2)}</span>
              </span>
            </Link>
          </div>

          {/* Primary menu (hidden <1200px and replaced by the hamburger via the reference CSS) */}
          <div className="_stMenu_mdl_all">
            <div className="_stMenu_mdl flex-1">
              <ul className="_stMenu_mdl_ul d-flex flex mx-auto">
                {navItems.map((item) => {
                  const active = item.href === activeHref
                  return (
                    <li key={item.label} className="_stMenu_mdl_li1">
                      <span className="_stMenu_mdl_li1_span">
                        <Link href={item.href} aria-current={active ? 'page' : undefined} className={`_stMenu_mdl_txt nv-link${active ? ' nv-active' : ''}`}>
                          {item.label}
                        </Link>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>

          {/* Right side */}
          {!user ? (
            <ul className="_stMenu_mdl_r8_ul d-flex flex align-items-center h-full gap-x-2.5">
              <li className="_stMenu_mdl_r8_li _stMenu_signUp">
                <span>
                  <Link href="/signup" className="_stMenu_mdl_r8_li_lnk flex h-9 items-center justify-center rounded-[8px] border border-[#6662ff] bg-[#6662ff] px-5 text-[13px] font-semibold text-white no-underline transition-colors hover:border-[#3a34df] hover:bg-[#3a34df]">Sign up</Link>
                </span>
              </li>
              <li className="_stMenu_mdl_r8_li _stMenu_logIn">
                <span>
                  <Link href="/login" className="_stMenu_mdl_r8_li_lnk flex h-9 items-center justify-center rounded-[8px] border border-[#d9d9e6] bg-white px-5 text-[13px] font-semibold text-[#101b2f] no-underline transition-colors hover:bg-[#f6f7f9]">Login</Link>
                </span>
              </li>
            </ul>
          ) : (
            <div className="hidden min-[1200px]:flex items-center gap-2">
              <div className="relative">
                <button
                  type="button"
                  aria-label="Messages"
                  aria-expanded={messagesOpen}
                  onClick={() => { setMessagesOpen((v) => !v); setNotificationsOpen(false); setProfileOpen(false) }}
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

              <div className="relative">
                <button
                  type="button"
                  aria-label="Notifications"
                  aria-expanded={notificationsOpen}
                  onClick={() => { setNotificationsOpen((v) => !v); setMessagesOpen(false); setProfileOpen(false) }}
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

              {/* Profile image → dropdown (Account / Logout), as captured. */}
              <div className="relative">
                <button
                  type="button"
                  aria-label="Account menu"
                  aria-expanded={profileOpen}
                  onClick={() => { setProfileOpen((v) => !v); setMessagesOpen(false); setNotificationsOpen(false) }}
                  className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border border-[#e2e2ea] bg-[var(--color-light-gray)] text-[var(--color-primary)] transition-colors hover:bg-[#e9e9f2]"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                    <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zm0 2c-4.4 0-8 2.2-8 5v1h16v-1c0-2.8-3.6-5-8-5z" />
                  </svg>
                </button>
                {profileOpen ? (
                  <div className="absolute right-0 top-[46px] w-[220px] overflow-hidden rounded-md border border-[var(--color-border)] bg-white shadow-xl">
                    <div className="border-b border-[var(--color-border)] px-4 py-3">
                      <p className="truncate text-sm font-semibold text-[var(--color-text-on-light)]">{user.name || 'My account'}</p>
                      {user.email ? <p className="truncate text-[11px] text-[#9ca3af]">{user.email}</p> : null}
                    </div>
                    <Link href={accountHref} onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-sm font-medium text-[var(--color-text-on-light)] no-underline hover:bg-[var(--color-light-gray)]">Account</Link>
                    <Link href={profileHref} onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-sm font-medium text-[var(--color-text-on-light)] no-underline hover:bg-[var(--color-light-gray)]">My profile</Link>
                    <button type="button" onClick={logout} disabled={loggingOut} className="block w-full border-t border-[var(--color-border)] px-4 py-2.5 text-left text-sm font-medium text-[var(--color-danger)] no-underline hover:bg-[var(--color-light-gray)] disabled:opacity-60">
                      {loggingOut ? 'Logging out…' : 'Logout'}
                    </button>
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label={`Open cart, ${cartCount} items`}
                className="relative flex items-center gap-1.5 rounded-lg px-1.5 py-1 text-[var(--color-text-on-light)] transition-colors hover:text-[var(--color-primary)]"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
                  <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                </svg>
                <span className="hidden text-[13px] font-medium sm:inline">Cart</span>
                {cartCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff007a] px-1 text-[10px] font-bold text-white">{cartCount}</span>
                ) : null}
              </button>
            </div>
          )}

          {/* Hamburger (shown <1400px by the reference CSS; the full menu has
              eight long labels and cannot fit beside the account buttons). */}
          <div className="stMenu_mbl_hmbrg !ml-1 flex items-center min-[480px]:!ml-2.5">
            <button
              type="button"
              className="_landng_mobile_nav_button flex h-9 w-9 items-center justify-center rounded-[8px] transition-colors hover:bg-[#f6f7f9]"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <span className="inline-flex text-2xl text-[var(--color-primary)]">
                <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  {open ? <path d="M18 6 6 18M6 6l12 12" /> : <><path d="M4 12h16" /><path d="M4 18h16" /><path d="M4 6h16" /></>}
                </svg>
              </span>
            </button>
          </div>
        </div>

        {open ? (
          <nav aria-label="Mobile" className="border-t border-gray-100 bg-white px-4 py-3 min-[1400px]:hidden">
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {navItems.map((item) => {
                const active = item.href === activeHref
                return (
                  <li key={item.label}>
                    <Link href={item.href} aria-current={active ? 'page' : undefined} className={`block rounded-md px-2 py-2 text-[15px] no-underline ${active ? 'font-semibold text-[#3a34df]' : 'font-medium text-[var(--color-text-on-light)]'}`}>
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
                  <li><button type="button" onClick={() => { setOpen(false); setCartOpen(true) }} className="block w-full rounded-md px-2 py-2 text-left text-[15px] font-medium text-[var(--color-text-on-light)] no-underline">Cart ({cartCount})</button></li>
                  <li><button type="button" onClick={logout} disabled={loggingOut} className="block w-full rounded-md px-2 py-2 text-left text-[15px] font-medium text-[var(--color-danger)] no-underline disabled:opacity-60">{loggingOut ? 'Logging out…' : 'Logout'}</button></li>
                </>
              ) : (
                <>
                  <li><Link href="/signup" className="block rounded-md px-2 py-2 text-[15px] font-medium text-[var(--color-text-on-light)] no-underline">Sign up</Link></li>
                  <li><Link href="/login" className="block rounded-md px-2 py-2 text-[15px] font-medium text-[var(--color-text-on-light)] no-underline">Login</Link></li>
                </>
              )}
            </ul>
          </nav>
        ) : null}
      </div>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </header>
  )
}