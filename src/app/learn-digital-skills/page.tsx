// Hand-tuned native page rebuilt from the captured reference content.
// Copy, links and imagery are the real captured data — reorganised into a
// planned, consistent layout using the shared PageKit design system.
import type { Metadata } from 'next'
import { PublicShell } from '@/components/site/PublicShell'
import { pageMeta } from '@/lib/page-metadata'
import { LandingHero, LandingSection, SectionIntro, LandingButton, LandingImage, CtaBand, CheckList } from '@/components/site/PageKit'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('learn-digital-skills')
}

type Cta = { label: string; href: string; variant?: 'primary' | 'pink' | 'outline' | 'dark' }

const skills = [
  {
    eyebrow: 'Content Creation',
    title: 'Content Creation',
    description: 'Learn how to build a social media following that trusts you and buys from you. Practical content ideas you can start using today — 300+ ideas ready to use.',
    image: 'https://ezycourse.b-cdn.net/1887/cmuuwvrvg0sqw01z71ecca883.png',
    ctas: [
      { label: 'Read Online Free', href: '/course-detail/social-media-content-creation-ebook-copy-1792214265244/49796', variant: 'primary' as const },
      { label: 'Listen Online Free', href: '/course-detail/audiobook-social-media-content-creation-copy-1792214327806/49797', variant: 'dark' as const },
    ],
  },
  {
    eyebrow: 'WhatsApp Marketing',
    title: 'WhatsApp Marketing',
    description: 'Turn WhatsApp into a sales tool for your business. Learn how to use status, broadcasts and catalogues to reach customers and close more sales.',
    image: 'https://ezycourse.b-cdn.net/1887/cmuuxowwl153501z2b8amca7x.png',
    ctas: [
      { label: 'Read Online Free', href: '/checkout?product_id=49798&product_type=course', variant: 'primary' as const },
      { label: 'Listen Online Free', href: '/checkout?product_id=49799&product_type=course', variant: 'dark' as const },
    ],
  },
  {
    eyebrow: 'Paid Ads',
    title: 'Paid Ads',
    description: 'Learn how to get new customers consistently and profitably with online ads, even on a small budget. A beginner-friendly step-by-step guide.',
    image: 'https://ezycourse.b-cdn.net/1887/cmuuwyilp0ude01zd1j0iaoh9.png',
    ctas: [
      { label: 'Read Online Free', href: '/checkout?product_id=49800&product_type=course', variant: 'primary' as const },
      { label: 'Listen Online Free', href: '/checkout?product_id=49800&product_type=course', variant: 'dark' as const },
    ],
  },
]

const paths = [
  {
    eyebrow: 'Start Here',
    title: 'Starting a business',
    description: 'If you are a complete beginner ready to learn how to start and grow a business, start here.',
    image: 'https://ezycourse.b-cdn.net/1887/cmup8f3p708k501xqa1d00pf3.png',
    ctas: [
      { label: 'Enroll for Free', href: '/course-detail/start-smallthink-big/49186', variant: 'primary' as const },
      { label: 'Learn with a coach · $250', href: '/learning-with-a-coach', variant: 'outline' as const },
    ],
  },
  {
    eyebrow: 'Build Digital Skills',
    title: 'Freelance, career or brand',
    description: 'Learn hands-on digital skills to start freelancing, grow your career, or build your brand.',
    image: 'https://ezycourse.b-cdn.net/1887/cmup935550igq01y3efim4r9w.png',
    ctas: [
      { label: 'Enroll for Free', href: '/course-detail/content-creation-school-2026-copy-1790672869460/49068', variant: 'primary' as const },
      { label: 'Learn with a tutor · $75', href: '/payforcontentcreationschool', variant: 'outline' as const },
      { label: 'Private Lessons · $250', href: '/learning-with-a-coach', variant: 'outline' as const },
    ],
  },
  {
    eyebrow: 'Share Your Expertise',
    title: 'Teach, coach or build',
    description: 'Good at something? Learn to teach, coach, or build a business around your expertise.',
    image: 'https://ezycourse.b-cdn.net/1887/cmup8my0f0d5f01y33jsthcj9.png',
    ctas: [
      { label: 'Enroll for Free', href: '/checkout?product_id=49802&product_type=course', variant: 'primary' as const },
      { label: 'Learn with a coach · $250', href: '/learning-with-a-coach', variant: 'outline' as const },
    ],
  },
]

const explore = [
  { label: 'Learn', description: 'Free courses and practical resources.', href: '/courses' },
  { label: 'Get Guidance', description: 'Coaching, feedback and a tutor beside you.', href: '/learning-with-a-coach' },
  { label: 'Get Hands-On Help', description: 'Expert implementation support for bigger moves.', href: '/business-solutions' },
]

export default function Page() {
  return (
    <PublicShell page="learn-digital-skills">
      <LandingHero
        eyebrow="Learn Digital Skills"
        title={<>Build the digital skills that <span className="text-[#00a3ff]">build modern businesses</span><span className="text-[#ff007a]">.</span></>}
        description="Learn the skills a modern business needs to grow: content, social media, strategy, paid ads and digital communication systems. Start free, learn at your own pace, and upgrade anytime for a tutor’s support."
        ctas={[
          { label: 'Read a Free Skills Book', href: '#skill-books', variant: 'pink' },
          { label: 'Start a Free Skills Course', href: '#free-courses', variant: 'outline' },
        ]}
        stats={[
          { value: '300+', label: 'Content ideas ready to use' },
          { value: '3', label: 'Core skill tracks' },
          { value: 'Free', label: 'To start learning' },
          { value: 'Anytime', label: 'Upgrade to tutor support' },
        ]}
      />

      <LandingSection id="skill-books" tone="gray">
        <SectionIntro eyebrow="Start with a skill" title="Practical skills you can use today" description="Pick a skill, read or listen for free, and start applying it straight away." />
        <div className="grid gap-6 md:grid-cols-3">
          {skills.map((s) => (
            <article key={s.title} className="flex h-full flex-col overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white shadow-[0_4px_20px_rgba(16,27,47,0.05)]">
              <div className="bg-[#f6f7f9] p-6"><LandingImage src={s.image} alt={s.title} /></div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#00a3ff]">{s.eyebrow}</p>
                <h3 className="mt-2 font-heading text-xl font-bold text-[var(--color-text-on-light)]">{s.title}</h3>
                <p className="mt-3 flex-1 text-[14px] leading-7 text-[#5b6475]">{s.description}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {s.ctas.map((c: Cta) => <LandingButton key={c.label} {...c} />)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </LandingSection>

      <LandingSection id="free-courses" tone="dark">
        <SectionIntro eyebrow="Choose your path" title="Where are you starting from?" description="Free courses to start, with optional tutor, coach and private-lesson support when you want more." light />
        <div className="grid gap-6 lg:grid-cols-3">
          {paths.map((p) => (
            <article key={p.title} className="flex h-full flex-col overflow-hidden rounded-[12px] border border-white/10 bg-[#16243e]">
              <div className="bg-white p-5"><LandingImage src={p.image} alt={p.title} /></div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#00a3ff]">{p.eyebrow}</p>
                <h3 className="mt-2 font-heading text-lg font-bold text-white">{p.title}</h3>
                <p className="mt-3 flex-1 text-[14px] leading-7 text-[#c9d2e0]">{p.description}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {p.ctas.map((c: Cta) => <LandingButton key={c.label} {...c} />)}
                </div>
              </div>
            </article>
          ))}
        </div>
      </LandingSection>

      <LandingSection tone="gray">
        <SectionIntro eyebrow="Why start here" title="Learn at your own pace — upgrade when you’re ready" center />
        <div className="mx-auto max-w-3xl rounded-[12px] border border-[var(--color-border)] bg-white p-8">
          <CheckList items={[
            'Every course and ebook starts free',
            'Practical lessons you can apply immediately',
            'Optional tutor support, private lessons and coaching',
          ]} />
        </div>
      </LandingSection>

      <CtaBand
        title="Find your next move."
        description="You don’t have to figure everything out before you get started. Tell us where you are, and we’ll help you find your path."
        ctas={[
          { label: 'Find My Path', href: '/', variant: 'dark' },
          { label: 'Explore Courses', href: '/courses', variant: 'outline' },
        ]}
      />

      <LandingSection>
        <SectionIntro eyebrow="Explore" title="Learn. Get Guidance. Get Hands-On Help." description="Courses, coaching and expert support for people building what’s next." center />
        <div className="grid gap-5 md:grid-cols-3">
          {explore.map((e) => (
            <article key={e.label} className="rounded-[10px] border border-[var(--color-border)] bg-white p-6 text-center">
              <h3 className="font-heading text-[16px] font-bold text-[var(--color-text-on-light)]">{e.label}</h3>
              <p className="mt-2 text-[13px] leading-6 text-[#5b6475]">{e.description}</p>
              <div className="mt-5"><LandingButton label="Explore" href={e.href} variant="primary" /></div>
            </article>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <LandingButton label="Student Login" href="/signin" variant="dark" />
          <LandingButton label="Contact Us" href="/contact-us" variant="dark" />
        </div>
      </LandingSection>
    </PublicShell>
  )
}
