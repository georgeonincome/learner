import type { Metadata } from 'next'
import { PublicShell } from '@/components/site/PublicShell'
import { LandingHero, LandingSection, SectionIntro, LandingButton, CtaBand } from '@/components/site/PageKit'
import { SmartImage } from '@/components/site/SmartImage'
import { buildMetadata } from '@/lib/seo'

export const revalidate = 3600

export const metadata: Metadata = buildMetadata({
  title: 'Get the Freelancer Bundle',
  description: 'Buy the book bundle and access it through our website and mobile app. Ask on WhatsApp to purchase the Social Media Manager bundle.',
  path: '/freelancer-bundle/buy',
})

/**
 * The captured bundle page linked to a payment page whose price/order data is
 * not available in this catalogue. Rather than invent an amount or send the
 * buyer to a generic book list, this page presents the real included books and
 * the captured WhatsApp purchase inquiry route.
 */
const books = [
  {
    title: 'Freelancing — from basics to well-paid',
    image: '/media/cdn/559b05701379.webp',
    href: '/course-detail/zero-to-hero-social-media-manager-book/49792',
  },
  {
    title: 'Content Creation',
    image: '/media/cdn/a4385a6bda71.webp',
    href: '/course-detail/social-media-content-creation-ebook-copy-1792214265244/49796',
  },
  {
    title: 'WhatsApp Marketing',
    image: '/media/cdn/3fdf5078e9f0.webp',
    href: '/course-detail/ebook-whatsapp-marketing-for-smes-copy-1792214385987/49798',
  },
]

const whatsapp = 'https://wa.me/260777228827'

export default function Page() {
  return (
    <PublicShell page="freelancer-bundle-buy">
      <LandingHero
        eyebrow="Freelancer Bundle"
        title="Get the Social Media Manager Bundle"
        description="Buy the book bundle and access it through our website and mobile app. Send a WhatsApp message to complete your purchase."
        ctas={[
          { label: 'Inquire on WhatsApp', href: whatsapp, variant: 'pink' },
          { label: 'Browse All Books', href: '/books', variant: 'outline' },
        ]}
      />

      <LandingSection tone="gray">
        <SectionIntro eyebrow="What is included" title="Three books, one bundle" description="Start with the foundations, build your content skills, then scale with WhatsApp marketing." center />
        <div className="grid gap-6 md:grid-cols-3">
          {books.map((b) => (
            <article key={b.title} className="flex h-full flex-col overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white shadow-[0_4px_20px_rgba(16,27,47,0.06)]">
              <div className="h-48 overflow-hidden bg-[#eef0ff]">
                <SmartImage src={b.image} alt={b.title} className="h-full w-full object-cover" fallbackClassName="h-full w-full" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h2 className="font-heading text-lg font-bold leading-snug text-[var(--color-text-on-light)]">{b.title}</h2>
                <div className="mt-auto pt-6">
                  <LandingButton label="View Book Details" href={b.href} variant="dark" className="w-full" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </LandingSection>

      <CtaBand
        title="Ready to buy the bundle?"
        description="Message us on WhatsApp and we will help you get access on the website and mobile app."
        ctas={[
          { label: 'Inquire on WhatsApp', href: whatsapp, variant: 'dark' },
          { label: 'Back to the Bundle', href: '/freelancer-bundle', variant: 'outline' },
        ]}
      />
    </PublicShell>
  )
}
