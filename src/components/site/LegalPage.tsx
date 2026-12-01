import { PublicShell } from '@/components/site/PublicShell'
import { Breadcrumbs } from '@/components/site/marketing'
import { CONTAINER } from '@/lib/layout'

/** Native legal page layout shared by the policy routes. */
export function LegalPage({ slug, title, paragraphs }: {
  slug: string; title: string; paragraphs: string[]
}) {
  return (
    <PublicShell page={slug}>
      <section className="bg-white py-10 md:py-14">
        <div className={CONTAINER}>
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: title }]} />
          <h1 className="font-hero text-[30px] font-bold text-[var(--color-text-on-light)] md:text-[44px]">{title}</h1>
          <div className="mt-8 max-w-3xl space-y-5">
            {paragraphs.map((text, i) => (
              <p key={i} className="text-[15px] leading-7 text-[#5b6475]">{text}</p>
            ))}
          </div>
        </div>
      </section>
    </PublicShell>
  )
}
