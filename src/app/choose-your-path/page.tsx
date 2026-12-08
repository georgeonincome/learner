import type { Metadata } from 'next'
import { PublicShell } from '@/components/site/PublicShell'
import { LandingHero, LandingSection, SectionIntro, LandingButton, CtaBand } from '@/components/site/PageKit'
import { SmartImage } from '@/components/site/SmartImage'
import { pageMeta } from '@/lib/page-metadata'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('choose-your-path')
}

/**
 * Choose your path. Copy and imagery come from the captured page; the three
 * "More Info" buttons had no destination in the source capture, so each one
 * now opens the real learning/commerce flow that matches the visitor's stage.
 */
type Path = {
  id: string
  title: string
  description: string
  image: string
  imageAlt: string
  actions: { label: string; href: string; variant?: 'primary' | 'pink' | 'dark' | 'outline' }[]
}

const PATHS: Path[] = [
  {
    id: 'beginner',
    title: 'Total beginner Googling “how to make money online”?',
    description: 'Start where you are, using what you have. Pick a free beginner book or course and leave with your next step.',
    image: '/media/cdn/4db4f8563abb.webp',
    imageAlt: 'Learning digital skills on a laptop',
    actions: [
      { label: 'Start Here Free', href: '/getting-started-page', variant: 'pink' },
      { label: 'Browse Courses', href: '/courses', variant: 'dark' },
    ],
  },
  {
    id: 'clients',
    title: 'Started a digital business but not getting clients?',
    description: 'Learn hands-on digital skills to start freelancing, grow your career, or build your brand.',
    image: '/media/cdn/e7c756996abc.webp',
    imageAlt: 'Digital marketing and client acquisition',
    actions: [
      { label: 'Learn Digital Skills', href: '/learn-digital-skills', variant: 'pink' },
      { label: 'WhatsApp Marketing', href: '/whatsapp-marketing-for-smes', variant: 'dark' },
    ],
  },
  {
    id: 'growth',
    title: 'Business owner who wants to use digital skills and tools for growth?',
    description: 'Find what is holding back your digital growth, then build the systems, the team and the capability to fix it.',
    image: '/media/cdn/6c7428e4eb8d.webp',
    imageAlt: 'Growing a business with digital tools',
    actions: [
      { label: 'Explore Business Solutions', href: '/business-solutions', variant: 'pink' },
      { label: 'Book a Consultation', href: '/appointment', variant: 'dark' },
    ],
  },
]

export default function Page() {
  return (
    <PublicShell page="choose-your-path">
      <LandingHero
        eyebrow="Choose Your Path"
        title="Where are you right now?"
        description="I have something for you! Pick the option that describes where you are right now!"
        ctas={[
          { label: 'Find My Path', href: '#paths', variant: 'primary' },
          { label: 'See All Courses', href: '/courses', variant: 'outline' },
        ]}
      />

      <LandingSection id="paths" tone="gray">
        <SectionIntro
          eyebrow="Pick your starting point"
          title="I have something for you!"
          description="Pick the option that describes where you are right now!"
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {PATHS.map((path, i) => (
            <article key={path.id} className="flex h-full flex-col overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white shadow-[0_4px_20px_rgba(16,27,47,0.06)]">
              <div className="h-48 overflow-hidden bg-[#eef0ff]">
                <SmartImage src={path.image} alt={path.imageAlt} className="h-full w-full object-cover" fallbackClassName="h-full w-full" />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6662ff]">Path {String(i + 1).padStart(2, '0')}</p>
                <h3 className="mt-2 font-heading text-lg font-bold leading-snug text-[var(--color-text-on-light)]">{path.title}</h3>
                <p className="mt-3 flex-1 text-[14px] leading-7 text-[#5b6475]">{path.description}</p>
                <div className="mt-6 flex flex-col gap-2">
                  {path.actions.map((a) => (
                    <LandingButton key={a.href} label={a.label} href={a.href} variant={a.variant ?? 'primary'} className="w-full" />
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </LandingSection>

      <CtaBand
        title="Not sure which path fits?"
        description="You don’t have to figure everything out before you get started. Tell us where you are, and we’ll help you find your path."
        ctas={[
          { label: 'Find My Path', href: '/learning-hub', variant: 'dark' },
          { label: 'Chat With Us On WhatsApp', href: 'https://wa.link/nqf643', variant: 'outline' },
        ]}
      />
    </PublicShell>
  )
}
