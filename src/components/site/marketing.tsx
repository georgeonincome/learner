import Link from 'next/link'
import type { ReactNode } from 'react'
import { CONTAINER } from '@/lib/layout'

/**
 * Reusable, explicitly implemented marketing components for the native public
 * site. Each one is a real React component with typed props — no captured
 * block tree is involved.
 */

export function HeroSection({
  eyebrow, title, description, background, children, align = 'left', overlay = false,
}: {
  eyebrow?: string
  title: ReactNode
  description?: string
  background?: string
  children?: ReactNode
  align?: 'left' | 'center'
  /** Dark left-to-right scrim for wide photographic backgrounds. */
  overlay?: boolean
}) {
  return (
    <section
      className="relative border-b border-[#1d2540] bg-[#090e21] bg-cover bg-center py-[60px] md:py-[100px]"
      style={background ? { backgroundImage: `url(${background})` } : undefined}
    >
      {overlay ? (
        <>
          {/* On narrow screens the wide photo is cropped, so add an even scrim
              before the left-to-right gradient to keep copy legible. */}
          <div className="pointer-events-none absolute inset-0 bg-[#090e21]/55 md:bg-transparent" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090e21] via-[#090e21]/85 to-[#090e21]/10" aria-hidden="true" />
        </>
      ) : null}
      <div className={`${CONTAINER} relative`}>
        <div className={`max-w-3xl ${align === 'center' ? 'mx-auto text-center' : ''}`}>
          {eyebrow ? <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#00a3ff]">{eyebrow}</p> : null}
          <h1 className="font-hero text-[28px] font-bold leading-tight text-[#f8f7f7] md:text-[40px] lg:text-[50px]">{title}</h1>
          {description ? <p className="mt-5 max-w-2xl text-base leading-7 text-[#d1d5db] md:text-[25px] md:leading-[48px]">{description}</p> : null}
          {children}
        </div>
      </div>
    </section>
  )
}

export function SectionHeading({
  eyebrow, title, description, light = false, center = false,
}: {
  eyebrow?: string
  title: ReactNode
  description?: string
  light?: boolean
  center?: boolean
}) {
  return (
    <div className={center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      {eyebrow ? (
        <p className={`text-xs font-semibold uppercase tracking-[0.14em] ${light ? 'text-[#00a3ff]' : 'text-[var(--color-text-on-light)]'}`}>{eyebrow}</p>
      ) : null}
      <h2 className={`mt-2 font-hero text-[28px] font-bold leading-tight md:text-[36px] ${light ? 'text-white' : 'text-[var(--color-text-on-light)]'}`}>{title}</h2>
      {description ? <p className={`mt-3 text-sm md:text-base ${light ? 'text-[#d1d5db]' : 'text-[#5b6475]'}`}>{description}</p> : null}
    </div>
  )
}

export function PathCard({ title, description, button, href }: {
  title: string; description: string; button: string; href: string
}) {
  return (
    <article className="flex h-full flex-col rounded-[10px] bg-white p-5 shadow-[0_1px_3px_rgba(16,27,47,0.08)]">
      <h3 className="font-heading text-base font-bold text-[var(--color-text-on-light)]">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-[#5b6475]">{description}</p>
      <Link
        href={href}
        className="mt-5 inline-flex items-center justify-center rounded-[5px] bg-[#00a3ff] px-4 py-2 text-sm font-semibold text-[#151515] no-underline transition-colors hover:bg-[#6662ff] hover:text-white"
      >
        {button}
      </Link>
    </article>
  )
}

export function TestimonialCard({ name, role, segment, quote, result, image }: {
  name: string; role: string; segment: string; quote: string; result: string; image: string
}) {
  return (
    <article className="flex h-full flex-col rounded-[5px] bg-white p-5 shadow-sm ring-1 ring-[var(--color-border)]">
      <div className="flex gap-4">
        <img src={image} alt={name} className="h-16 w-16 shrink-0 rounded-full object-cover" loading="lazy" />
        <div className="min-w-0 flex-1 text-left">
          <p className="text-sm font-semibold text-[var(--color-text-on-light)]">{name}</p>
          <p className="text-xs text-[#5b6475]">{role}</p>
          <p className="mt-1 inline-block rounded-full bg-[#e6f1fb] px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-[#16243e]">{segment}</p>
          <p className="mt-2 text-sm leading-6 text-[var(--color-text-on-light)]">“{quote}”</p>
        </div>
      </div>
      <div className="mt-5 rounded-[5px] bg-[#16243e] p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#c9a84c]">The Result</p>
        <p className="mt-1 text-sm leading-6 text-white">{result}</p>
      </div>
    </article>
  )
}

export function CTASection({ title, description, label, href, dark = false }: {
  title?: string; description?: string; label: string; href: string; dark?: boolean
}) {
  return (
    <section className={`py-16 md:py-[100px] ${dark ? 'bg-[#101b2f]' : 'bg-[#d9d9d9]'}`}>
      <div className={`${CONTAINER} text-center`}>
        {title ? <h2 className={`font-hero text-[28px] font-bold md:text-[36px] ${dark ? 'text-white' : 'text-[var(--color-text-on-light)]'}`}>{title}</h2> : null}
        {description ? <p className={`mx-auto mt-4 max-w-xl text-sm md:text-base ${dark ? 'text-[#d1d5db]' : 'text-[#5b6475]'}`}>{description}</p> : null}
        <div className="mt-8 flex justify-center">
          <Link href={href} className="inline-flex items-center justify-center rounded-[50px] bg-[#ff007a] px-8 py-3 text-base font-semibold text-white no-underline transition-colors hover:bg-[#3b3b3b]">
            {label}
          </Link>
        </div>
      </div>
    </section>
  )
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="py-4">
      <ol className="m-0 flex list-none flex-wrap items-center gap-2 p-0 text-xs text-[#5b6475]">
        {items.map((item, i) => (
          <li key={`${item.label}-${i}`} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ? <Link href={item.href} className="no-underline hover:text-[#6662ff]">{item.label}</Link> : <span aria-current="page">{item.label}</span>}
          </li>
        ))}
      </ol>
    </nav>
  )
}

export function Pagination({ page, pages, basePath, search = '' }: {
  page: number; pages: number; basePath: string; search?: string
}) {
  if (pages <= 1) return null
  const suffix = search ? `&q=${encodeURIComponent(search)}` : ''
  return (
    <nav aria-label="Pagination" className="mt-10 flex flex-wrap items-center justify-center gap-2 text-sm">
      {page > 1 ? (
        <Link href={`${basePath}?page=${page - 1}${suffix}`} className="rounded-[6px] border border-[var(--color-border)] bg-white px-4 py-2 text-[var(--color-text-on-light)] no-underline">← Previous</Link>
      ) : null}
      <span className="px-3 text-[#5b6475]">Page {page} of {pages}</span>
      {page < pages ? (
        <Link href={`${basePath}?page=${page + 1}${suffix}`} className="rounded-[6px] border border-[var(--color-border)] bg-white px-4 py-2 text-[var(--color-text-on-light)] no-underline">Next →</Link>
      ) : null}
    </nav>
  )
}

export function SearchBar({ action, placeholder, defaultValue = '', label = 'Search' }: {
  action: string; placeholder: string; defaultValue?: string; label?: string
}) {
  return (
    <form action={action} method="get" role="search" className="flex max-w-xl flex-wrap gap-2">
      <label htmlFor="site-search" className="sr-only">{label}</label>
      <input
        id="site-search" name="q" type="search" defaultValue={defaultValue} placeholder={placeholder}
        className="min-w-[220px] flex-1 rounded-[8px] border border-[var(--color-border)] bg-white px-4 py-3 text-sm text-[var(--color-text-on-light)]"
      />
      <button type="submit" className="rounded-[8px] bg-[#00a3ff] px-6 py-3 text-sm font-semibold text-[#151515] hover:bg-[#6662ff] hover:text-white">
        {label}
      </button>
    </form>
  )
}

export function PricingCard({ title, price, currency = 'USD', features, cta, href, highlighted = false }: {
  title: string; price: number; currency?: string; features: string[]; cta: string; href: string; highlighted?: boolean
}) {
  return (
    <article className={`flex h-full flex-col rounded-[10px] border p-6 ${highlighted ? 'border-[#ff007a] bg-[#101b2f] text-white' : 'border-[var(--color-border)] bg-white text-[var(--color-text-on-light)]'}`}>
      <h3 className="font-heading text-lg font-bold">{title}</h3>
      <p className="mt-4 font-hero text-3xl font-bold">{price > 0 ? `${currency} ${price.toFixed(2)}` : 'Free'}</p>
      <ul className="mt-5 flex-1 space-y-2 text-sm">
        {features.map((feature) => <li key={feature}>✓ {feature}</li>)}
      </ul>
      <Link href={href} className={`mt-6 inline-flex justify-center rounded-[5px] px-5 py-2.5 text-sm font-semibold no-underline ${highlighted ? 'bg-[#ff007a] text-white' : 'bg-[#00a3ff] text-[#151515]'}`}>
        {cta}
      </Link>
    </article>
  )
}

/** Lead/newsletter form — posts to the real lead-capture API. */
export function NewsletterForm({ title = 'Join our mailing list', slug = 'newsletter', buttonLabel = 'Sign me up' }: {
  title?: string; slug?: string; buttonLabel?: string
}) {
  return (
    <section className="bg-[#16243e] py-10 text-white">
      <div className={`${CONTAINER} max-w-2xl`}>
        <h2 className="font-heading text-xl font-bold">{title}</h2>
        <p className="mt-1 text-sm text-[#d1d5db]">Practical tips on digital skills, marketing and growing your business.</p>
        <form action="/api/forms/submit" method="post" className="mt-5 flex flex-wrap gap-2">
          <label htmlFor={`newsletter-${slug}`} className="sr-only">Email address</label>
          <input id={`newsletter-${slug}`} name="email" type="email" required placeholder="you@example.com" className="min-w-[220px] flex-1 rounded-[6px] border-0 px-4 py-3 text-sm text-[var(--color-text-on-light)]" />
          <input type="hidden" name="slug" value={slug} />
          <button type="submit" className="rounded-[6px] bg-[#ff007a] px-6 py-3 text-sm font-semibold text-white">{buttonLabel}</button>
        </form>
      </div>
    </section>
  )
}
