import Link from 'next/link'
import { PublicShell } from '@/components/site/PublicShell'
import { HeroSection, SectionHeading, PathCard, TestimonialCard, CTASection } from '@/components/site/marketing'
import { CONTAINER } from '@/lib/layout'
import { pageMeta } from '@/lib/page-metadata'
import home from '@/content/home.json'
import type { Metadata } from 'next'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('home')
}

/**
 * Native homepage. Section order, palette, copy and imagery follow the captured
 * reference (`_reference/site/www.savvypro.org/index.html`): dark hero → grey
 * path picker → account strip → testimonials → dark pillars → Find My Path CTA.
 * The global footer is supplied once by PublicShell.
 */

const { hero, pathPicker, account, testimonials, pillars } = home

function Headline({ text }: { text: string }) {
  const marker = 'Digital Systems'
  const i = text.indexOf(marker)
  if (i === -1) return <>{text}</>
  const tail = text.slice(i + marker.length)
  return (
    <>
      <span className="text-[#f8f7f7]">{text.slice(0, i)}</span>
      <span className="text-[#00a3ff]">{marker}</span>
      {tail.startsWith('.') ? <span className="text-[#df1488]">.</span> : null}
      <span className="text-[#f8f7f7]">{tail.replace(/^\./, '')}</span>
    </>
  )
}

export default function HomePage() {
  return (
    <PublicShell page="home">
      <HeroSection
        title={<Headline text={hero.headline} />}
        description={hero.sub}
        background="/assets/hero.png"
      >
        <dl className="mb-8 mt-7 flex max-w-2xl flex-wrap gap-x-8 gap-y-2">
          {hero.stats.map((stat) => (
            <div key={stat.label} className="flex items-baseline gap-1">
              <dt className="font-hero text-[13px] font-bold text-white">{stat.value}</dt>
              <dd className="text-[12px] text-[#d1d5db]">{stat.label}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-3">
          {hero.ctas.map((cta) => (
            <Link
              key={cta.label}
              href={cta.href}
              className={`no-underline inline-flex items-center justify-center rounded-[5px] px-5 py-2.5 text-sm font-semibold transition-colors ${cta.variant === 'magenta'
                ? 'rounded-[50px] bg-[#ff007a] px-8 py-3 text-base text-white hover:bg-[#3b3b3b]'
                : 'bg-[#00a3ff] text-[#151515] hover:bg-white'}`}
            >
              {cta.label}
            </Link>
          ))}
        </div>
      </HeroSection>

      <section className="bg-[#d9d9d9] pb-[50px] pt-10 md:pt-[50px]">
        <div className={CONTAINER}>
          <h2 className="font-hero text-[30px] font-bold leading-tight text-[var(--color-text-on-light)] md:text-[53px]">{pathPicker.heading}</h2>
          <div className="mt-8 grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {pathPicker.paths.map((path) => (
              <PathCard key={path.id} title={path.title} description={path.sub} button={path.button} href={path.href} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#d9d9d9] py-5">
        <div className={`${CONTAINER} grid gap-8 md:grid-cols-2`}>
          <div>
            <h3 className="font-hero text-lg font-bold text-[var(--color-text-on-light)]">{account.heading}</h3>
            <p className="mt-1 text-sm text-[#5b6475]">{account.text}</p>
            <Link href={account.loginHref} className="mt-2 inline-block font-heading text-base font-bold text-[var(--color-text-on-light)] underline">{account.loginLabel}</Link>
          </div>
          <div>
            <h3 className="font-hero text-lg font-bold text-[var(--color-text-on-light)]">{account.altHeading}</h3>
            <p className="mt-1 text-sm text-[#5b6475]">{account.altText}</p>
            <Link href={account.altHref} className="mt-2 inline-block font-heading text-base font-bold text-[var(--color-text-on-light)] underline">{account.altLabel}</Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-5 md:py-[30px]">
        <div className={CONTAINER}>
          <SectionHeading eyebrow={testimonials.eyebrow} title={testimonials.heading} description={testimonials.sub} />
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {testimonials.items.map((item) => (
              <TestimonialCard key={item.name} {...item} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#101b2f] py-10 md:py-[30px]">
        <div className={`${CONTAINER} grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] md:items-center`}>
          <SectionHeading eyebrow={pillars.eyebrow} title={pillars.sub} light />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.items.map((pillar) => (
              <div key={pillar.title} className="rounded-[10px] bg-[#110011] p-5 text-white">
                <h3 className="font-heading text-base font-bold text-[#00a3ff]">{pillar.title}</h3>
                <p className="mt-1 text-sm font-medium text-white">{pillar.sub}</p>
                <p className="mt-3 text-[13px] leading-6 text-[#d1d5db]">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CTASection label={pillars.cta.label} href={pillars.cta.href} />
    </PublicShell>
  )
}
