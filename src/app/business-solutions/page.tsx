import type { Metadata } from 'next'
import { PublicShell } from '@/components/site/PublicShell'
import { pageMeta } from '@/lib/page-metadata'
import { LandingHero, LandingSection, SectionIntro, LandingButton, FeatureCard, LandingImage, CtaBand } from '@/components/site/PageKit'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('business-solutions')
}

const diagnosis = 'https://wa.link/9cmrlk'

const pains = [
  'I have hired digital marketers, nothing has moved',
  'We have done big projects and nobody seems to know about it',
  'Our online presence makes us look smaller than we are',
]

const series = [
  {
    part: 'CEO Series · Part 1: People',
    title: 'Why Isn’t Your Digital Marketer Delivering?',
    description: 'Your marketer is busy, but sales aren’t moving. It’s rarely effort. Find out what your business has been hiring for, and what it’s been missing.',
    image: 'https://ezycourse.b-cdn.net/1887/cmvgk6hbl5z2v01zb49d2ephv.png',
    read: 'https://canva.link/j6ae0ji4uu459a4',
  },
  {
    part: 'CEO Series · Part 2: Money',
    title: 'What Can Your Marketing Budget Actually Buy?',
    description: 'Five budget levels, from DIY to Marketing Director, and what each one realistically delivers in the Zambian market. Find out whether your marketer is failing, or your expectations are above your budget.',
    image: 'https://ezycourse.b-cdn.net/1887/cmvgki11a68ym01zg96hocq4v.png',
    read: 'https://canva.link/gbsubkblx0f37q5',
  },
  {
    part: 'CEO Series · Part 3: Leadership',
    title: 'Why Is a Smaller Competitor More Visible Than You?',
    description: 'You’ve earned your place in the market, but online, smaller competitors look bigger. Take the 10-question checklist and find out whether your visibility problem is really a leadership gap.',
    image: 'https://ezycourse.b-cdn.net/1887/cmvnesbn9vdjq01ze230m0tb2.png',
    read: 'https://canva.link/aqxyfz6qol5a0il',
  },
]

const engagements = [
  {
    eyebrow: 'Diagnostic',
    title: 'Find the real bottleneck',
    description: 'Before you spend another kwacha on marketing, we find out what’s actually holding your growth back: the people, the budget or the leadership.',
    bullets: ['Visibility, team and systems review', 'A clear written plan of action', 'Fee credited to any engagement that follows'],
    cta: { label: 'Book a Diagnostic Session · K7,500 [$370]', href: diagnosis, variant: 'primary' as const },
  },
  {
    eyebrow: 'Team Capacity',
    title: 'Equip Your Team',
    description: 'Practical training in content, digital marketing and sales for your existing staff, either online or at your premises. Your people stay; their skills catch up.',
    bullets: ['Training built around your diagnostic findings', 'Online classes or on-site sessions', 'SOPs your team keeps using after we leave'],
    cta: { label: 'Book a Diagnostic Session · K7,500 [$370]', href: diagnosis, variant: 'primary' as const },
  },
  {
    eyebrow: 'Fractional CMO',
    title: 'Hire Me Part-time',
    description: 'I step in as your CMO, build the marketing department, systems and lead generation, deliver traction within 90 days, then hand over to your in-house team.',
    bullets: ['Strategy, KPIs and systems set up', 'Hiring and onboarding for missing roles', 'Structured handover to your team'],
    cta: { label: 'Book a Diagnostic Session · K7,500 [$370]', href: diagnosis, variant: 'primary' as const },
  },
]

export default function Page() {
  return (
    <PublicShell page="business-solutions">
      <LandingHero
        eyebrow="Business Solutions"
        title={<>You’ve Built a Strong Business. <span className="text-[#00a3ff]">Why is a smaller competitor winning online</span><span className="text-[#ff007a]">?</span></>}
        description="I help established businesses find what’s holding back their digital growth, then build the systems, the teams, capability and leadership to fix it."
        ctas={[
          { label: 'Book a Diagnosis · K7,500 [$370]', href: diagnosis, variant: 'pink' },
          { label: 'Read the Free CEO Guide', href: '#ceo-series', variant: 'outline' },
        ]}
        stats={[
          { value: '12+', label: 'Countries' },
          { value: '30+', label: 'Corporate clients' },
          { value: '14+', label: 'Years of real results' },
          { value: '17+', label: 'Published books' },
        ]}
      />

      <LandingSection tone="gray">
        <SectionIntro eyebrow="The problem behind the problem" title="Your business may be stronger than the world sees." description="Here’s what CEOs tell me:" center />
        <div className="mx-auto grid max-w-5xl gap-4">
          {pains.map((p, i) => (
            <div key={p} className="flex items-center gap-5 rounded-[10px] border border-[var(--color-border)] bg-white p-5 shadow-[0_2px_12px_rgba(16,27,47,0.04)]">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#fff0f8] font-hero text-lg font-bold text-[#ff007a]">0{i + 1}</span>
              <p className="font-heading text-[15px] font-semibold text-[var(--color-text-on-light)] md:text-[17px]">{p}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <LandingButton label="Explore the CEO Series" href="#ceo-series" variant="pink" />
        </div>
      </LandingSection>

      <LandingSection id="ceo-series">
        <SectionIntro eyebrow="The CEO Series" title="Find the gap that is holding you back" description="Three short, practical guides to the people, money and leadership side of digital growth." />
        <div className="grid gap-6 md:grid-cols-3">
          {series.map((s) => (
            <article key={s.part} className="flex h-full flex-col overflow-hidden rounded-[12px] border border-[var(--color-border)] bg-white shadow-[0_4px_20px_rgba(16,27,47,0.06)]">
              <div className="bg-[#f6f7f9] p-6"><LandingImage src={s.image} alt={s.title} /></div>
              <div className="flex flex-1 flex-col p-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#6662ff]">{s.part}</p>
                <h3 className="mt-3 font-heading text-lg font-bold leading-snug text-[var(--color-text-on-light)]">{s.title}</h3>
                <p className="mt-3 flex-1 text-[14px] leading-7 text-[#5b6475]">{s.description}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  <LandingButton label="Read Online Free" href={s.read} variant="primary" />
                  <LandingButton label="Book a Diagnosis" href={diagnosis} variant="dark" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </LandingSection>

      <LandingSection tone="gray">
        <SectionIntro eyebrow="The engagement" title="90 days from diagnosis to a working system" description="A focused, hands-on process to fix what’s not working and build the digital capability fit for your goals." center />
        <div className="mx-auto max-w-2xl rounded-[12px] border border-[var(--color-border)] bg-white p-8 text-center shadow-[0_4px_20px_rgba(16,27,47,0.05)]">
          <p className="text-[16px] leading-8 text-[var(--color-text-on-light)]">
            Diagnosis → plan → capacity → systems → traction → handover. Every engagement is built around agreed milestones and your organisational needs.
          </p>
        </div>
      </LandingSection>

      <LandingSection tone="dark">
        <SectionIntro eyebrow="Three ways I serve clients" title="What does your business need?" description="Before you invest another kwacha, find the real bottleneck — then build the capacity to fix it." light />
        <div className="grid gap-6 lg:grid-cols-3">
          {engagements.map((e) => <FeatureCard key={e.eyebrow} {...e} tone="dark" />)}
        </div>
      </LandingSection>

      <CtaBand
        title="Tell Me About Your Business"
        description="You don’t have to figure everything out before you get started. Tell us where you are, and we’ll help you find your path."
        ctas={[
          { label: 'Book a Diagnosis Session · K7,500 [$370]', href: diagnosis, variant: 'dark' },
          { label: 'Explore SavvyPro', href: '/', variant: 'outline' },
        ]}
      />
    </PublicShell>
  )
}
