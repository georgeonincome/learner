'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import brand from '@/content/brand.json'
import homeData from '@/content/home.json'

/**
 * Reference header: sticky 75px bar, white/translucent with border + shadow,
 * logo left, centred nav, auth actions right (docs/VISUAL_SPECIFICATION.md §5).
 */

const NAV = (homeData as { nav: { label: string; href: string }[] }).nav

const LINK = 'no-underline rounded-md px-2.5 py-2 text-base font-medium text-[#5b6475] transition-colors hover:text-[#212529] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6662ff]'
const LINK_ACTIVE = 'no-underline rounded-md px-2.5 py-2 text-base font-semibold text-[#212529] transition-colors'
const BTN = 'no-underline inline-flex items-center justify-center rounded-[5px] px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6662ff]'

export function Header({ user = null, cartCount = 0 }: {
  user?: { name?: string; email?: string } | null
  cartCount?: number
}) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => setOpen(false), [pathname])

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/')
  const initial = (user?.name || user?.email || 'S').trim().charAt(0).toUpperCase()

  return (
    <header className="sticky left-0 top-0 z-40 w-full border-b border-gray-100 bg-white/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-[75px] w-full max-w-[1320px] items-center justify-between gap-4 px-2.5 sm:px-5">
        <Link href="/" className="flex h-full shrink-0 items-center no-underline" aria-label={`${brand.name} home`}>
          <img src={brand.logo} alt="Logo" className="h-auto max-w-[160px] object-contain" />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={isActive(item.href) ? LINK_ACTIVE : LINK}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/cart" className={`${LINK} relative hidden sm:block`} aria-label={`Cart, ${cartCount} items`}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {cartCount > 0 ? (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff007a] px-1 text-[10px] font-bold text-white">{cartCount}</span>
            ) : null}
          </Link>

          {user ? (
            <>
              <Link href="/dashboard" className={`${BTN} hidden border border-gray-200 text-[#212529] hover:bg-gray-50 sm:inline-flex`}>Dashboard</Link>
              <Link href="/user" aria-label="Account" className={`${BTN} bg-[#6662ff] text-white hover:bg-[#3a34df]`}>{initial}</Link>
            </>
          ) : (
            <>
              <Link href="/signin" className={`${BTN} hidden border border-gray-200 text-[#212529] hover:bg-gray-50 sm:inline-flex`}>STUDENT LOGIN</Link>
              <Link href="/signup" className={`${BTN} hidden border border-gray-200 text-[#212529] hover:bg-gray-50 md:inline-flex`}>Sign up</Link>
              <Link href="/login" className={`${BTN} bg-[#00a3ff] text-[#151515] hover:bg-[#3b3b3b] hover:text-white`}>Login</Link>
            </>
          )}

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-[#212529] lg:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              {open ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open ? (
        <nav aria-label="Mobile" className="border-t border-gray-100 bg-white px-4 py-3 lg:hidden">
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {NAV.map((item) => (
              <li key={item.label}>
                <Link href={item.href} aria-current={isActive(item.href) ? 'page' : undefined}
                  className={`${LINK} block ${isActive(item.href) ? 'font-semibold text-[#212529]' : ''}`}>
                  {item.label}
                </Link>
              </li>
            ))}
            <li><Link href="/cart" className={`${LINK} block`}>Cart ({cartCount})</Link></li>
          </ul>
        </nav>
      ) : null}
    </header>
  )
}
