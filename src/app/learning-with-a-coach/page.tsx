import type { Metadata } from 'next'
import { PublicShell } from '@/components/site/PublicShell'
import { pageMeta } from '@/lib/page-metadata'
import { LandingHero, LandingSection, SectionIntro, LandingButton, FeatureCard, CtaBand } from '@/components/site/PageKit'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('learning-with-a-coach')
}

const offers = [
  {
    eyebrow: 'Digital Skills Program only · 3 months of support',
    title: 'Learn with a tutor',
    description: 'Study the recorded lessons at your own pace. Get feedback on your assignments and answers to your questions via WhatsApp.',
    bullets: ['No live classes', '3 months of support', 'Assignment feedback', 'Questions via WhatsApp', 'Tutor replies when available'],
    price: 'K1,500  [$75]',
    cta: { label: 'Enroll', href: '/courses', variant: 'primary' as const },
  },
  {
    eyebrow: 'Other Programs · 1 session + 4 weeks of support',
    title: 'Learn with a coach',
    description: 'Get personalised guidance on a specific business challenge after completing the free course.',
    bullets: ['One 2-hour online session', '4 weeks of WhatsApp support', 'Come with a specific issue', 'Complete the free course first', 'Non-refundable'],
    price: 'K5,000  [$250]',
    cta: { label: 'Get Started', href: '#booking', variant: 'primary' as const },
  },
  {
    eyebrow: 'Individual digital skills instruction · 4 hours of instruction',
    title: 'Get Private Lessons',
    description: 'Hands-on teaching tailored to your learning needs, using existing SavvyPro materials.',
    bullets: ['Online: 4 × 1-hour sessions', 'In person: 2 sessions', 'One learner per booking', 'Teams require a quotation', 'In-person logistics charged separately'],
    price: 'K5,000  [$250]',
    cta: { label: 'Make a Booking', href: '#booking', variant: 'primary' as const },
  },
  {
    eyebrow: 'Hands-on transformation assistance · 30-day engagement',
    title: 'Corporate Transformation',
    description: 'Business, digital transformation and leadership support built around agreed milestones and organisational needs.',
    bullets: ['Custom scope and plan', 'Payment upfront', 'Renewable monthly', 'Defined deliverables and milestones', 'Designed for teams and organisations'],
    price: 'K25,000  [$1,250]',
    cta: { label: 'Start Now', href: '#booking', variant: 'primary' as const },
  },
]

const paths = [
  { eyebrow: 'Learning', title: 'Learn to do it yourself.', description: 'Courses, programs and practical resources to build the skills and knowledge you need.' },
  { eyebrow: 'Coaching', title: 'Get expert guidance.', description: 'Coaching, feedback and strategic support to help you make better decisions and move forward.' },
  { eyebrow: 'Hire hands-on help', title: 'Bring in an expert.', description: 'Hands-on consulting and implementation support for bigger problems, bigger businesses and bigger moves.' },
]

export default function Page() {
  return (
    <PublicShell page="learning-with-a-coach">
      <LandingHero
        eyebrow="Learning with a Coach"
        title={<>Real support for <span className="text-[#00a3ff]">real progress</span><span className="text-[#ff007a]">.</span></>}
        description="All our courses, ebooks and audiobooks are free. When you’re ready for more personalised support, choose from guided learning, private lessons and business transformation services designed around your goals."
        ctas={[{ label: 'Explore Guided Offers', href: '#guided-offers', variant: 'pink' }]}
        stats={[
          { value: '3,000+', label: 'Students' },
          { value: '12+', label: 'Countries' },
          { value: '30+', label: 'Corporate clients' },
          { value: '14+', label: 'Years of real results' },
        ]}
      />

      <LandingSection id="guided-offers">
        <SectionIntro eyebrow="Guided offers" title="Our Guided Offers" description="Pick the level of support that fits where you are — from self-paced tutor feedback to hands-on transformation." />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {offers.map((o) => <FeatureCard key={o.title} {...o} />)}
        </div>
      </LandingSection>

      <LandingSection tone="dark">
        <SectionIntro eyebrow="Free or paid option" title="Practical ways to build your digital capacity" description="Start free, then add the support you need when you need it." light />
        <div className="grid gap-6 md:grid-cols-3">
          {paths.map((p) => <FeatureCard key={p.title} {...p} tone="dark" />)}
        </div>
      </LandingSection>

      <LandingSection tone="gray" id="booking">
        <SectionIntro eyebrow="Next step" title="Tell us where you are" description="You don’t have to figure everything out before you get started. Tell us where you are, and we’ll help you find your path." center />
        <div className="flex flex-wrap justify-center gap-3">
          <LandingButton label="Find My Path" href="/" variant="pink" />
          <LandingButton label="Chat on WhatsApp" href="https://wa.me/260777228827" variant="dark" />
        </div>
      </LandingSection>

      <LandingSection>
        <SectionIntro eyebrow="Explore" title="SavvyPro" description="Already have an account? Log in. Something else? Contact us." center />
        <div className="flex flex-wrap justify-center gap-3">
          <LandingButton label="Student Login" href="/signin" variant="primary" />
          <LandingButton label="Contact Us" href="/contact-us" variant="dark" />
        </div>
      </LandingSection>

      <CtaBand
        title="Ready for real support?"
        description="Choose a guided offer and start making progress with people beside you."
        ctas={[
          { label: 'Explore Guided Offers', href: '#guided-offers', variant: 'dark' },
          { label: 'Find My Path', href: '/', variant: 'outline' },
        ]}
      />
    </PublicShell>
  )
}
