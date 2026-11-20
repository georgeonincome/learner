import Link from 'next/link'
import brand from '@/lib/brand'
import homeData from '@/content/home.json'

/**
 * Reference footer (docs/VISUAL_SPECIFICATION.md §6): dark #122637 band with the
 * brand line, "Learn · Get Guidance · Get Hands-On Help", and the
 * login / contact strip.
 */
export function Footer() {
  const year = new Date().getFullYear()
  const f = (homeData as { footer: { heading: string; tagline: string; line1: string; line2: string; loginLabel: string; login: string; loginHref: string; altLabel: string; alt: string; altHref: string } }).footer
  return (
    <footer data-layout-section className="bg-[#122637] text-white">
      <div className="mx-auto max-w-[1320px] px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-2">
          <div>
            <p className="font-heading text-lg font-bold">{f.heading}</p>
            <p className="mt-3 max-w-md text-sm leading-6 text-[#d1d5db]">{f.line1}</p>
          </div>
          <div>
            <p className="text-sm text-[#94a3b8]">{f.line2}</p>
            <div className="mt-4 flex flex-wrap gap-6 text-sm">
              <span className="text-[#d1d5db]">{f.loginLabel}</span>
              <Link href={f.loginHref} className="font-semibold text-white underline underline-offset-4 hover:text-[#00a3ff]">{f.login}</Link>
              <span className="text-[#d1d5db]">{f.altLabel}</span>
              <Link href={f.altHref} className="font-semibold text-white underline underline-offset-4 hover:text-[#00a3ff]">{f.alt}</Link>
            </div>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-[#94a3b8]">
          <p className="m-0">© {year} {brand.legalName}. All rights reserved.</p>
          <p className="m-0">
            <Link href="/terms-and-conditions" className="text-[#d1d5db] no-underline hover:text-white">Terms</Link>
            {' · '}
            <Link href="/privacy-policy" className="text-[#d1d5db] no-underline hover:text-white">Privacy</Link>
            {' · '}
            <Link href="/refund-policy" className="text-[#d1d5db] no-underline hover:text-white">Refunds</Link>
          </p>
        </div>
      </div>
    </footer>
  )
}
