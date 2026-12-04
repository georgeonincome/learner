import Link from 'next/link'
import type { ReactNode } from 'react'
import { CONTAINER } from '@/lib/layout'
import { SmartImage } from '@/components/site/SmartImage'

/**
 * PageKit — the shared design system for the standalone landing pages.
 * It mirrors the native homepage: dark #090e21 hero, blue #00a3ff eyebrow,
 * #ff007a accent, light alternating sections, and rounded white cards.
 * Every piece is an explicitly typed component; no captured block trees.
 */

export type Tone = 'white' | 'gray' | 'dark'
export type Cta = { label: string; href: string; variant?: 'primary' | 'pink' | 'outline' | 'dark' }

const ctaStyles: Record<string, string> = {
  primary: 'bg-[#00a3ff] text-[#151515] hover:bg-[#6662ff] hover:text-white',
  pink: 'bg-[#ff007a] text-white hover:bg-[#d90069]',
  outline: 'border border-white/40 text-white hover:bg-white hover:text-[#101b2f]',
  dark: 'bg-[#101b2f] text-white hover:bg-[#1d2540]',
}

/** Consistent CTA button used across heroes, sections and CTA bands. */
export function LandingButton({ label, href, variant = 'primary', className = '' }: Cta & { className?: string }) {
  const external = /^https?:\/\//.test(href)
  const cls = `inline-flex items-center justify-center rounded-[50px] px-6 py-3 text-sm font-semibold no-underline transition-colors ${ctaStyles[variant]} ${className}`
  if (external) {
    return <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>{label}</a>
  }
  return <Link href={href} className={cls}>{label}</Link>
}

/** Dark hero with optional eyebrow, CTAs, stats strip and side image. */
export function LandingHero({
  eyebrow, title, description, ctas = [], stats = [], image, imageAlt = '', children, center = false,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  ctas?: Cta[]
  stats?: { value: string; label: string }[]
  image?: string
  imageAlt?: string
  children?: ReactNode
  center?: boolean
}) {
  return (
    <section className="relative overflow-hidden border-b border-[#1d2540] bg-[#090e21] py-16 md:py-24">
      <div className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full bg-[#00a3ff]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-32 h-[24rem] w-[24rem] rounded-full bg-[#ff007a]/10 blur-3xl" />
      <div className={`${CONTAINER} relative`}>
        <div className={`grid gap-12 ${image ? 'items-center lg:grid-cols-[1.1fr_0.9fr]' : ''}`}>
          <div className={center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
            {eyebrow ? <p className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-[#00a3ff]">{eyebrow}</p> : null}
            <h1 className="font-hero text-[30px] font-bold leading-[1.15] text-[#f8f7f7] md:text-[44px] lg:text-[52px]">{title}</h1>
            {description ? <p className="mt-6 max-w-2xl text-[16px] leading-8 text-[#d1d5db] md:text-[19px] md:leading-9">{description}</p> : null}
            {ctas.length ? (
              <div className={`mt-9 flex flex-wrap gap-3 ${center ? 'justify-center' : ''}`}>
                {ctas.map((c) => <LandingButton key={c.label} {...c} />)}
              </div>
            ) : null}
            {stats.length ? (
              <dl className={`mt-10 grid grid-cols-2 gap-x-6 gap-y-5 border-t border-white/15 pt-8 sm:grid-cols-4 ${center ? 'text-center' : ''}`}>
                {stats.map((s) => (
                  <div key={s.label}>
                    <dt className="font-hero text-2xl font-bold text-white md:text-3xl">{s.value}</dt>
                    <dd className="mt-1 text-xs leading-5 text-[#9aa5b5]">{s.label}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {children}
          </div>
          {image ? (
            <div className="relative">
              <SmartImage src={image} alt={imageAlt} eager className="w-full rounded-[14px] border border-white/10 shadow-2xl" fallbackClassName="aspect-[16/9] border border-white/10" />
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/** Alternating section wrapper with consistent vertical rhythm. */
export function LandingSection({ tone = 'white', id, className = '', children }: {
  tone?: Tone; id?: string; className?: string; children: ReactNode
}) {
  const bg = tone === 'dark' ? 'bg-[#101b2f] text-white' : tone === 'gray' ? 'bg-[#f6f7f9] text-[var(--color-text-on-light)]' : 'bg-white text-[var(--color-text-on-light)]'
  return (
    <section id={id} className={`${bg} py-14 md:py-20 ${className}`}>
      <div className={CONTAINER}>{children}</div>
    </section>
  )
}

/** Eyebrow + heading + optional intro for a section. */
export function SectionIntro({ eyebrow, title, description, center = false, light = false }: {
  eyebrow?: string; title: ReactNode; description?: ReactNode; center?: boolean; light?: boolean
}) {
  return (
    <div className={`${center ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'} mb-10`}>
      {eyebrow ? (
        <p className={`mb-3 text-xs font-bold uppercase tracking-[0.16em] ${light ? 'text-[#00a3ff]' : 'text-[#6662ff]'}`}>{eyebrow}</p>
      ) : null}
      <h2 className={`font-hero text-[26px] font-bold leading-tight md:text-[36px] ${light ? 'text-white' : 'text-[var(--color-text-on-light)]'}`}>{title}</h2>
      {description ? <p className={`mt-4 text-[15px] leading-7 md:text-[17px] ${light ? 'text-[#d1d5db]' : 'text-[#5b6475]'}`}>{description}</p> : null}
    </div>
  )
}

/** Styled checklist. */
export function CheckList({ items, light = false }: { items: string[]; light?: boolean }) {
  return (
    <ul className="m-0 list-none space-y-2.5 p-0">
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className={`flex gap-3 text-[14px] leading-6 ${light ? 'text-[#d1d5db]' : 'text-[#5b6475]'}`}>
          <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${light ? 'bg-[#00a3ff]/20 text-[#00a3ff]' : 'bg-[#e6f1fb] text-[#0077b6]'}`}>✓</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

/** Feature / offer card with a small coloured index badge. */
export function FeatureCard({ eyebrow, title, description, bullets, price, cta, tone = 'light' }: {
  eyebrow?: string; title: string; description?: string; bullets?: string[]; price?: string
  cta?: Cta; tone?: 'light' | 'dark'
}) {
  const dark = tone === 'dark'
  return (
    <article className={`flex h-full flex-col rounded-[12px] border p-6 ${dark ? 'border-white/10 bg-[#16243e]' : 'border-[var(--color-border)] bg-white shadow-[0_4px_20px_rgba(16,27,47,0.05)]'}`}>
      {eyebrow ? <p className={`mb-3 text-[11px] font-bold uppercase tracking-[0.14em] ${dark ? 'text-[#00a3ff]' : 'text-[#6662ff]'}`}>{eyebrow}</p> : null}
      <h3 className={`font-heading text-xl font-bold leading-snug ${dark ? 'text-white' : 'text-[var(--color-text-on-light)]'}`}>{title}</h3>
      {description ? <p className={`mt-3 text-[14px] leading-7 ${dark ? 'text-[#c9d2e0]' : 'text-[#5b6475]'}`}>{description}</p> : null}
      {bullets?.length ? <div className="mt-5 flex-1"><CheckList items={bullets} light={dark} /></div> : <div className="flex-1" />}
      {price ? <p className={`mt-6 font-hero text-2xl font-bold ${dark ? 'text-white' : 'text-[var(--color-primary)]'}`}>{price}</p> : null}
      {cta ? <div className="mt-5"><LandingButton {...cta} variant={cta.variant ?? (dark ? 'primary' : 'pink')} className="w-full" /></div> : null}
    </article>
  )
}

/** Image with rounded corners and subtle shadow. */
export function LandingImage({ src, alt = '', href, caption }: { src: string; alt?: string; href?: string; caption?: string }) {
  const img = <SmartImage src={src} alt={alt} className="w-full rounded-[12px] border border-[var(--color-border)] object-cover shadow-[0_8px_30px_rgba(16,27,47,0.08)]" fallbackClassName="aspect-[4/3]" label={alt || undefined} />
  return (
    <figure className="m-0">
      {href ? <a href={href} className="block no-underline">{img}</a> : img}
      {caption ? <figcaption className="mt-3 text-center text-sm text-[#5b6475]">{caption}</figcaption> : null}
    </figure>
  )
}

/** A responsive grid of images (screenshots, book covers, etc.). */
export function ImageGrid({ images, columns = 2 }: { images: { src: string; alt?: string }[]; columns?: 2 | 3 | 4 }) {
  const cols = columns === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : columns === 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'
  return (
    <div className={`grid grid-cols-1 gap-5 ${cols}`}>
      {images.map((im, i) => <LandingImage key={`${im.src}-${i}`} {...im} />)}
    </div>
  )
}

/** Split image + copy section. */
export function SplitSection({ image, imageAlt, children, reverse = false }: {
  image: string; imageAlt?: string; children: ReactNode; reverse?: boolean
}) {
  return (
    <div className={`grid items-center gap-10 lg:grid-cols-2 ${reverse ? 'lg:[&>*:first-child]:order-2' : ''}`}>
      <LandingImage src={image} alt={imageAlt} />
      <div className="max-w-xl">{children}</div>
    </div>
  )
}

/** A table-of-contents style card with grouped chapters. */
export function TocCard({ title, groups }: { title: string; groups: { heading?: string; items: string[] }[] }) {
  return (
    <article className="rounded-[12px] border border-[var(--color-border)] bg-white p-6 shadow-[0_4px_20px_rgba(16,27,47,0.05)]">
      <h3 className="font-heading text-lg font-bold text-[var(--color-text-on-light)]">{title}</h3>
      <div className="mt-5 space-y-5">
        {groups.map((g, i) => (
          <div key={i}>
            {g.heading ? <p className="mb-2 text-[12px] font-bold uppercase tracking-[0.12em] text-[#6662ff]">{g.heading}</p> : null}
            <ul className="m-0 list-none space-y-1.5 p-0">
              {g.items.map((item, j) => (
                <li key={j} className="flex gap-2 text-[14px] leading-6 text-[#5b6475]">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00a3ff]" />{item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </article>
  )
}

/** Bold closing CTA band. */
export function CtaBand({ title, description, ctas, dark = false }: {
  title: string; description?: string; ctas: Cta[]; dark?: boolean
}) {
  return (
    <section className={`py-14 md:py-20 ${dark ? 'bg-[#101b2f]' : 'bg-[#ff007a]'}`}>
      <div className={`${CONTAINER} text-center`}>
        <h2 className="font-hero text-[26px] font-bold leading-tight text-white md:text-[36px]">{title}</h2>
        {description ? <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-7 text-white/85 md:text-[17px]">{description}</p> : null}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {ctas.map((c) => <LandingButton key={c.label} {...c} variant={dark ? c.variant ?? 'pink' : c.variant ?? 'dark'} />)}
        </div>
      </div>
    </section>
  )
}

/** Simple eyebrow label line. */
export function Eyebrow({ children, light = false }: { children: ReactNode; light?: boolean }) {
  return <p className={`mb-3 text-xs font-bold uppercase tracking-[0.16em] ${light ? 'text-[#00a3ff]' : 'text-[#6662ff]'}`}>{children}</p>
}
