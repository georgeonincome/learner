import type { Metadata } from 'next'
import Link from 'next/link'
import { PublicShell } from '@/components/site/PublicShell'
import { pageMeta } from '@/lib/page-metadata'
import { listMarketplaceCourses, listBookCards } from '@/lib/content'
import { LandingHero, LandingSection, SectionIntro, LandingButton, CtaBand, CheckList } from '@/components/site/PageKit'
import { SmartImage } from '@/components/site/SmartImage'
import { CONTAINER } from '@/lib/layout'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('learning-hub')
}

type Path = {
  key: string
  title: string
  audience: string
  description: string
  bullets: string[]
  match: (title: string) => boolean
  href: string
  cta: string
}

const PATHS: Path[] = [
  {
    key: 'start',
    title: 'Start a business',
    audience: 'Complete beginners',
    description: 'If you are ready to learn how to start and grow a business from the ground up, start here.',
    bullets: ['Business foundations', 'Find your first offer', 'Simple digital systems'],
    match: (t) => /start|business|beginner|entrepreneur/i.test(t),
    href: '/courses',
    cta: 'Browse beginner courses',
  },
  {
    key: 'digital',
    title: 'Build digital skills',
    audience: 'Freelancers & career builders',
    description: 'Learn hands-on digital skills to start freelancing, grow your career, or build your brand.',
    bullets: ['Content creation', 'Social media & WhatsApp', 'Paid ads basics'],
    match: (t) => /content|social|whatsapp|ads|digital|skill|freelanc/i.test(t),
    href: '/learn-digital-skills',
    cta: 'Explore digital skills',
  },
  {
    key: 'expert',
    title: 'Share your expertise',
    audience: 'Coaches & creators',
    description: 'Good at something? Learn to teach, coach, or build a business around your expertise.',
    bullets: ['Package your knowledge', 'Teach & coach online', 'Build a signature offer'],
    match: (t) => /coach|teach|expert|course|creat/i.test(t),
    href: '/learning-with-a-coach',
    cta: 'See coaching options',
  },
]

export default async function LearningHubPage() {
  const [courses, books] = await Promise.all([
    listMarketplaceCourses().catch(() => []),
    listBookCards().catch(() => []),
  ])

  // Rank real catalogue products against each path (no fabricated data).
  const ranked = PATHS.map((p) => ({
    path: p,
    courses: courses
      .filter((c) => p.match(`${c.title} ${c.category}`))
      .slice(0, 3),
    books: books
      .filter((b) => p.match(`${b.title} ${b.format}`))
      .slice(0, 2),
  }))

  return (
    <PublicShell page="learning-hub">
      <LandingHero
        eyebrow="Learning Hub"
        title={<>Welcome to the <span className="text-[#00a3ff]">Learning</span> <span className="text-[#ff007a]">Hub</span></>}
        description="Every expert was once a beginner. The SavvyPro Learning Hub gives you the tools to build strong digital foundations — skills you can use to grow a career, build a business, or start freelancing."
        ctas={[
          { label: 'Find My Path', href: '#paths', variant: 'pink' },
          { label: 'See All Courses', href: '/courses', variant: 'outline' },
        ]}
        stats={[
          { value: String(courses.length), label: 'Courses' },
          { value: String(books.length), label: 'Books & audiobooks' },
          { value: '3', label: 'Learning paths' },
          { value: 'Free', label: 'To start' },
        ]}
      />

      <LandingSection id="paths" tone="gray">
        <SectionIntro eyebrow="Not sure where to start?" title="Find your path" description="Pick the goal that fits you — we’ll show the most relevant courses and books from the catalogue." />
        <div className="grid gap-6 lg:grid-cols-3">
          {ranked.map(({ path, courses: pc, books: pb }) => (
            <article key={path.key} className="flex h-full flex-col rounded-[12px] border border-[var(--color-border)] bg-white p-6 shadow-[0_4px_20px_rgba(16,27,47,0.05)]">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6662ff]">{path.audience}</p>
              <h3 className="mt-2 font-heading text-xl font-bold text-[var(--color-text-on-light)]">{path.title}</h3>
              <p className="mt-3 text-[14px] leading-7 text-[#5b6475]">{path.description}</p>
              <div className="mt-4"><CheckList items={path.bullets} /></div>

              {pc.length ? (
                <div className="mt-5">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#8b8b93]">Recommended courses</p>
                  <ul className="m-0 list-none space-y-2 p-0">
                    {pc.map((c) => (
                      <li key={c.id}>
                        <Link href={`/course-detail/${c.slug}/${c.id}`} className="flex items-center gap-3 rounded-[8px] border border-[var(--color-border)] p-2 no-underline hover:border-[#6662ff]">
                          <SmartImage src={c.image || ''} alt="" className="h-10 w-10 shrink-0 rounded-[6px] object-cover" fallbackClassName="h-10 w-10 border-0" />
                          <span className="line-clamp-1 text-[13px] font-medium text-[var(--color-text-on-light)]">{c.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {pb.length ? (
                <div className="mt-4">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-[#8b8b93]">Recommended books</p>
                  <ul className="m-0 list-none space-y-2 p-0">
                    {pb.map((b) => (
                      <li key={b.id}>
                        <Link href={`/course-detail/${b.slug}/${b.id}`} className="flex items-center gap-3 rounded-[8px] border border-[var(--color-border)] p-2 no-underline hover:border-[#6662ff]">
                          <SmartImage src={b.image || ''} alt="" className="h-10 w-10 shrink-0 rounded-[6px] object-cover" fallbackClassName="h-10 w-10 border-0" />
                          <span className="line-clamp-1 text-[13px] font-medium text-[var(--color-text-on-light)]">{b.title}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="mt-auto pt-6"><LandingButton label={path.cta} href={path.href} variant="primary" className="w-full" /></div>
            </article>
          ))}
        </div>
      </LandingSection>

      <LandingSection>
        <SectionIntro eyebrow="Self-paced" title="Learn at your own pace" description="Every course is self-paced, and most start free. Upgrade to a tutor or coach only when you want more support." center />
        <div className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
          {[
            { t: 'Free to start', d: 'Begin without paying.' },
            { t: 'Practical skills', d: 'Apply what you learn immediately.' },
            { t: 'Optional support', d: 'Add a tutor or coach anytime.' },
          ].map((f) => (
            <div key={f.t} className="rounded-[10px] border border-[var(--color-border)] bg-[#f6f7f9] p-6 text-center">
              <p className="font-heading text-[15px] font-bold text-[var(--color-text-on-light)]">{f.t}</p>
              <p className="mt-2 text-[13px] leading-6 text-[#5b6475]">{f.d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <LandingButton label="Create Free Account" href="/signup" variant="pink" />
          <LandingButton label="Student Login" href="/signin" variant="dark" />
        </div>
      </LandingSection>

      <CtaBand
        title="Can’t find what you are looking for?"
        description="Tell us where you are and we’ll help you find the right next step."
        ctas={[
          { label: 'Chat With Us On WhatsApp', href: 'https://wa.link/nqf643', variant: 'dark' },
          { label: 'Browse All Courses', href: '/courses', variant: 'outline' },
        ]}
      />
    </PublicShell>
  )
}