import type { Metadata } from 'next'
import { PublicShell } from '@/components/site/PublicShell'
import { HeroSection } from '@/components/site/marketing'
import { LandingSection, SectionIntro, LandingButton } from '@/components/site/PageKit'
import { SmartImage } from '@/components/site/SmartImage'
import { pageMeta } from '@/lib/page-metadata'
import { getCurrentUserId } from '@/lib/session'
import { dashboardHref, listOwnedIds } from '@/lib/ownership'
import type { Cta } from '@/components/site/PageKit'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('getting-started-page')
}

/**
 * Getting started. All copy, product IDs, links and imagery come from the
 * captured reference page. The old generated tree rendered 1600px book covers
 * at full width and stacked CTAs inconsistently; this rebuild keeps the same
 * choices but presents them as a short, scannable set of cards.
 */

const heroImage = '/media/cdn/39f7ab88412f.webp'

type Option = {
  id: string
  eyebrow: string
  title: string
  description: string
  image: string
  imageAlt: string
  primary: Cta
  secondary?: Cta
  tertiary?: Cta
  productIds: number[]
}

const books: Option[] = [
  {
    id: 'business',
    eyebrow: 'Get Started',
    title: 'Start a Product or Service Business',
    description: 'Start where you are, using what you have. Use this as a step-by-step guide.',
    image: '/media/cdn/3a006f3be2dc.webp',
    imageAlt: 'Start Where You Are book cover',
    primary: { label: 'Read Online Free', href: '/checkout?product_id=50150&product_type=course', variant: 'primary' },
    secondary: { label: 'Listen Online Free', href: '/checkout?product_id=50151&product_type=course', variant: 'dark' },
    productIds: [50150, 50151],
  },
  {
    id: 'freelancing',
    eyebrow: 'Become a Social Media Freelancer',
    title: 'Start Freelancing',
    description: 'Build a freelancing business as a social media manager starting from zero.',
    image: '/media/cdn/559b05701379.webp',
    imageAlt: 'Zero to Hero Social Media Manager book cover',
    primary: { label: 'Read Online Free', href: '/checkout?product_id=49792&product_type=course', variant: 'primary' },
    secondary: { label: 'Listen Online Free', href: '/checkout?product_id=49793&product_type=course', variant: 'dark' },
    productIds: [49792, 49793],
  },
  {
    id: 'expert',
    eyebrow: 'Turn Your Expertise Into a Business',
    title: 'Build an Expert Business',
    description: 'Start here if you have knowledge, skills or experience you want to build a brand and business around.',
    image: '/media/cdn/6a140065e84c.webp',
    imageAlt: 'Infopreneur Roadmap book cover',
    primary: { label: 'Read Online Free', href: '/checkout?product_id=49795&product_type=course', variant: 'primary' },
    secondary: { label: 'Listen Online Free', href: '/checkout?product_id=49794&product_type=course', variant: 'dark' },
    productIds: [49795, 49794],
  },
]

const courses: Option[] = [
  {
    id: 'start-small',
    eyebrow: 'Start Small Think Big',
    title: 'Starting a new business?',
    description: 'If you are a complete beginner ready to learn how to start and grow a business, start here.',
    image: '/media/cdn/e801279d1278.webp',
    imageAlt: 'Start Small Think Big course bundle',
    primary: { label: 'Enroll for Free', href: '/course-detail/start-smallthink-big/49186', variant: 'pink' },
    secondary: { label: 'Learn with a coach', href: '/learning-with-a-coach', variant: 'outline' },
    productIds: [49186],
  },
  {
    id: 'digital-skills',
    eyebrow: 'Digital Skills Program',
    title: 'Learn hands-on digital skills',
    description: 'Learn hands-on digital skills to start freelancing, grow your career, or build your brand.',
    image: '/media/cdn/3ece5ec930c0.webp',
    imageAlt: 'Digital Skills Program',
    primary: { label: 'Enroll for Free', href: '/course-detail/content-creation-school-2026-copy-1790672869460/49068', variant: 'pink' },
    secondary: { label: 'Learn with a tutor', href: '/payforcontentcreationschool', variant: 'outline' },
    tertiary: { label: 'Get Private Lessons', href: '/learning-with-a-coach', variant: 'outline' },
    productIds: [49068],
  },
  {
    id: 'expert-business',
    eyebrow: 'Launch Your Expert Business',
    title: 'Build a business around your expertise',
    description: 'Good at something? Learn to teach, coach, or build a business around your expertise.',
    image: '/media/cdn/94f6d815d63a.webp',
    imageAlt: 'Launch Your Expert Business',
    primary: { label: 'Enroll for Free', href: '/checkout?product_id=49802&product_type=course', variant: 'pink' },
    secondary: { label: 'Learn with a coach', href: '/learning-with-a-coach', variant: 'outline' },
    productIds: [49802],
  },
]

function OptionCard({ option, owned, dark = false, kind = 'course' }: {
  option: Option; owned: boolean; dark?: boolean; kind?: 'book' | 'course'
}) {
  const actions = [option.primary, option.secondary, option.tertiary].filter(Boolean) as Cta[]
  return (
    <article className={`flex h-full flex-col overflow-hidden rounded-[12px] border ${dark ? 'border-white/10 bg-[#16243e] text-white' : 'border-[var(--color-border)] bg-white text-[var(--color-text-on-light)] shadow-[0_4px_20px_rgba(16,27,47,0.06)]'}`}>
      <div className={`flex h-48 items-center justify-center overflow-hidden p-4 sm:h-52 ${dark ? 'bg-[#101b2f]' : 'bg-[#f6f7f9]'}`}>
        <SmartImage
          src={option.image}
          alt={option.imageAlt}
          label={option.imageAlt}
          className="max-h-full w-auto max-w-full object-contain"
          fallbackClassName="h-full w-full"
        />
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className={`text-[11px] font-bold uppercase tracking-[0.14em] ${dark ? 'text-[#00a3ff]' : 'text-[#6662ff]'}`}>{option.eyebrow}</p>
        <h3 className={`mt-2 font-heading text-lg font-bold leading-snug ${dark ? 'text-white' : 'text-[var(--color-text-on-light)]'}`}>{option.title}</h3>
        <p className={`mt-3 flex-1 text-[14px] leading-7 ${dark ? 'text-[#d1d5db]' : 'text-[#5b6475]'}`}>{option.description}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {owned ? (
            <LandingButton label="Go to Dashboard" href={dashboardHref(kind)} variant="primary" className="w-full" />
          ) : actions.map((cta) => (
            <LandingButton key={`${cta.label}-${cta.href}`} {...cta} />
          ))}
        </div>
      </div>
    </article>
  )
}

export default async function Page() {
  const uid = await getCurrentUserId()
  // The reference IDs are books in the CMS but were captured as course-type
  // checkout links. Check both ownership sources so a claimed book hides its
  // action just like an enrolled course.
  const ids = [...books, ...courses].flatMap((o) => o.productIds)
  const owned = uid
    ? new Set<number>([
      ...await listOwnedIds(uid, 'course', ids),
      ...await listOwnedIds(uid, 'book', ids),
    ])
    : new Set<number>()
  const owns = (option: Option) => option.productIds.some((id) => owned.has(id))

  return (
    <PublicShell page="getting-started-page">
      <HeroSection
        eyebrow="Start Here"
        title={<>Starting a new business<span className="text-[#ff007a]">?</span></>}
        description="Pick the way you like to learn: a free beginner course, or a beginner book you can read or listen to at your own pace. Either way, you'll leave with your next step."
        background={heroImage}
        overlay
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <LandingButton label="Read a Free Beginner Book" href="#free-books" variant="primary" />
          <LandingButton label="Start a Free Beginner Course" href="#free-courses" variant="pink" />
        </div>
      </HeroSection>

      <LandingSection id="free-books" tone="gray">
        <SectionIntro
          eyebrow="Get Started"
          title="Read a Free Beginner Book"
          description="Start where you are, using what you have."
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => <OptionCard key={book.id} option={book} owned={owns(book)} kind="book" />)}
        </div>
      </LandingSection>

      <LandingSection id="free-courses" tone="dark">
        <SectionIntro
          eyebrow="Learn Your Way"
          title="Start a Free Beginner Course"
          description="Pick the way you like to learn."
          light
        />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => <OptionCard key={course.id} option={course} owned={owns(course)} dark />)}
        </div>
      </LandingSection>

      <LandingSection tone="gray">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-hero text-[26px] font-bold text-[var(--color-text-on-light)] md:text-[36px]">Find your next move.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-[15px] leading-7 text-[#5b6475] md:text-[17px]">
            You don’t have to figure everything out before you get started. Tell us where you are, and we’ll help you find your path.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <LandingButton label="Find My Path" href="/learning-hub" variant="pink" />
            <LandingButton label="Explore All Courses" href="/courses" variant="dark" />
          </div>
        </div>
        <div className="mt-14 grid gap-6 border-t border-[var(--color-border)] pt-8 sm:grid-cols-2">
          <div>
            <h3 className="font-heading text-base font-bold text-[var(--color-text-on-light)]">Already have an account?</h3>
            <a href="/signin" className="mt-1 inline-block text-sm font-semibold text-[#6662ff] underline underline-offset-2 hover:text-[#3a34df]">Log in</a>
          </div>
          <div>
            <h3 className="font-heading text-base font-bold text-[var(--color-text-on-light)]">Something else?</h3>
            <a href="/contact-us" className="mt-1 inline-block text-sm font-semibold text-[#6662ff] underline underline-offset-2 hover:text-[#3a34df]">Contact Us</a>
          </div>
        </div>
      </LandingSection>
    </PublicShell>
  )
}
