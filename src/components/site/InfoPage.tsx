import Link from 'next/link'
import { PublicShell } from '@/components/site/PublicShell'
import { Breadcrumbs } from '@/components/site/marketing'
import { CONTAINER } from '@/lib/layout'

/** Simple native page for reference routes that carry only a short message. */
export function InfoPage({ slug, title, description, action }: {
  slug: string
  title: string
  description: string
  action?: { label: string; href: string }
}) {
  return (
    <PublicShell page={slug}>
      <section className="bg-white py-14 md:py-20">
        <div className={CONTAINER}>
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: title }]} />
          <h1 className="font-hero text-[30px] font-bold text-[var(--color-text-on-light)] md:text-[44px]">{title}</h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#5b6475]">{description}</p>
          {action ? (
            <Link href={action.href} className="mt-8 inline-flex rounded-[5px] bg-[#00a3ff] px-5 py-2.5 text-sm font-semibold text-[#151515] no-underline">
              {action.label}
            </Link>
          ) : null}
        </div>
      </section>
    </PublicShell>
  )
}
