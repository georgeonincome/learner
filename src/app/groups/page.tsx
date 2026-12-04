import type { Metadata } from 'next'
import { PublicShell } from '@/components/site/PublicShell'
import { pageMeta } from '@/lib/page-metadata'
import { LandingHero, LandingSection, SectionIntro, LandingButton, FeatureCard, CtaBand, CheckList } from '@/components/site/PageKit'
import { LandingFaq } from '@/components/site/LandingFaq'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('groups')
}

const whatsapp = 'https://wa.me/260777228827'

const skills = [
  'Digital Marketing Strategy Creation', 'Artificial Intelligence Tools', 'Content Creation', 'Graphics Design',
  'Facebook Page Management', 'CRM Management', 'Landing Page Design', 'Sales Funnel Design',
  'Personal Branding Building', 'Social Media Audience', 'Email Marketing', 'Search Engine Marketing', 'SEO',
]

const reasons = [
  { eyebrow: 'Simple', title: 'We keep it simple', description: 'We keep all our lessons simple and easy to understand. We remove the fluff from the real stuff so you can avoid confusion.' },
  { eyebrow: 'Practical', title: 'We keep it practical', description: 'We have no time for theories. Get lessons from real-life experience and businesses.' },
  { eyebrow: 'Mentorship', title: 'You are not alone', description: 'Get mentored by peers, mentors and coaches so the journey does not feel alone or lost.' },
]

const benefits = [
  { eyebrow: 'Knowledge', title: 'Get knowledge', description: 'Learn how to get started and run your business. Learn how to market, sell, grow your audience and much more. Acquire practical knowledge to build your business.' },
  { eyebrow: 'Mentorship', title: 'Get guidance', description: 'The worst ignorance is not knowing what you don’t know. We provide blueprints that guide you on the path to entrepreneurship.' },
  { eyebrow: 'Community', title: 'Get community', description: 'Entrepreneurship can be hard and lonely. Join fellow entrepreneurs to share triumphs and challenges with people on the same journey.' },
]

const testimonials = [
  {
    quote: 'As a results-driven person I was impressed that the knowledge you provide is simple, straightforward and very practical. It has helped me grow and sustain my business for the past 5 years. I was very shy and introverted in the beginning but your material helped me to be more outgoing for the sake of the business.',
    name: 'Dr. Choolwe Sasa', role: 'Founder, PRIMECARE VETERINARY SERVICES',
  },
  {
    quote: 'All the content Susan shares is unique, practical and relevant and I love that every course she introduces has its own unique approach and style. The insights I’ve gained from my one-on-one sessions are unmatched. Very professional, goes to the main issues without adding any fluff. Kudos Susan, you are definitely doing the most!',
    name: 'Misozi Zondi', role: 'Co-founder, The Cake Junction',
  },
  {
    quote: 'For me it’s 4 things: relevance to the entrepreneurial journey in today’s fast-growing digital ecosystem; useful and user-friendly packaging of high-level professional consulting into a teaching manual; experience serving the kind of clients I aspire to be like; and the use of books to make it accessible and simple. I have had a good customer experience.',
    name: 'Munyumba Mutwala', role: 'Licensed Investment Advisor, Cofounder Zatu Financial Consultants',
  },
]

const topics = [
  'Business Strategy', 'Digital Marketing', 'Marketing', 'Increasing Sales', 'Social Media Marketing',
  'Pricing', 'Personal Productivity', 'Growth 101', 'Email Marketing', 'SEO', 'Content Marketing',
]

const faqs = [
  ['Is this only for online businesses?', 'In a digital world, digital entrepreneurship and digital marketing are relevant to everyone. In our programme you learn more than just digital marketing — you learn strategy, operations and how digitisation can help your business.'],
  ['I don’t have a business, can I still join?', 'Do you have dreams of making money? Then yes, you should join whether you already have a business or not. The curriculum covers how to get started with a brand new offer or enhance your current offer, and different ways to get started without your own product.'],
  ['Is there a certificate?', 'Yes. You will be given a certificate of attendance upon completion of the programme.'],
  ['Can I pay in instalments?', 'We have removed that option since the price has been drastically reduced.'],
] as const

export default function Page() {
  return (
    <PublicShell page="groups">
      <LandingHero
        eyebrow="SavvyPro Business Academy"
        title={<>Digital Marketing <span className="text-[#00a3ff]">Mastery</span></>}
        description="BEGINNER TO EXPERT. Learn practical Digital Marketing skills and business strategies to help you build a business, get more clients, build your brand and monetize your passion, experience, knowledge and expertise in order to build your dream and spread your impact."
        ctas={[
          { label: 'Enroll Now', href: '/courses', variant: 'pink' },
          { label: 'Chat on WhatsApp', href: whatsapp, variant: 'outline' },
        ]}
        stats={[
          { value: '11+', label: 'Years of experience' },
          { value: '3,000+', label: 'Entrepreneurs trained' },
          { value: '12+', label: 'Published books' },
          { value: 'Beginner → Expert', label: 'Learning path' },
        ]}
      />

      <LandingSection tone="gray">
        <SectionIntro eyebrow="What is included" title="Skills you will learn" center />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {skills.map((s) => (
            <div key={s} className="flex items-center gap-3 rounded-[9px] border border-[var(--color-border)] bg-white px-4 py-4">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#e6f1fb] text-[11px] font-bold text-[#0077b6]">✓</span>
              <span className="text-[13px] font-medium leading-5 text-[var(--color-text-on-light)]">{s}</span>
            </div>
          ))}
        </div>
      </LandingSection>

      <LandingSection>
        <SectionIntro eyebrow="Why join us?" title="Built for real progress" description="Practical learning, honest support and a community beside you." />
        <div className="grid gap-6 md:grid-cols-3">
          {reasons.map((r) => <FeatureCard key={r.eyebrow} {...r} />)}
        </div>
      </LandingSection>

      <LandingSection tone="dark">
        <SectionIntro eyebrow="About us" title="A learning and mentoring platform with a purpose" light description="Savvypro is a learning and mentoring platform with a passion to deliver relevant and practical information aimed at building your dream business, attaining financial freedom and spreading your impact." />
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-[12px] border border-white/10 bg-[#16243e] p-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#00a3ff]">Our Mission</p>
            <p className="mt-3 text-[15px] leading-8 text-[#d1d5db]">To grow small business owners and hustlers and set them on a path to real wealth through entrepreneurship.</p>
          </div>
          <div className="rounded-[12px] border border-white/10 bg-[#16243e] p-7">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#00a3ff]">Our Vision</p>
            <p className="mt-3 text-[15px] leading-8 text-[#d1d5db]">To be the one-stop place that builds entrepreneurs to join the big leagues and create real impact — the go-to place for entrepreneurs in sub-Saharan Africa seeking knowledge, guidance, mentorship and companionship.</p>
          </div>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {benefits.map((b) => <FeatureCard key={b.eyebrow} {...b} tone="dark" />)}
        </div>
      </LandingSection>

      <LandingSection>
        <SectionIntro eyebrow="Do you belong here?" title="If you want to build something of your own — yes." description="If you are a marketer or entrepreneur passionate about building a business and becoming financially capable of spreading impact, you do belong here. If you are looking for practical knowledge to use in your business, you should join." />
        <div className="mx-auto max-w-3xl rounded-[12px] border border-[var(--color-border)] bg-[#f6f7f9] p-8">
          <p className="mb-4 font-heading text-lg font-bold text-[var(--color-text-on-light)]">Meet your principal trainer — Susan</p>
          <p className="text-[15px] leading-8 text-[#5b6475]">11 years of experience in online marketing and entrepreneurship. Trained over 3,000 entrepreneurs in marketing. Students and clients from the UK, USA, Zambia, Zimbabwe, Kenya, Ivory Coast, South Africa and Botswana. Published over 12 books.</p>
          <div className="mt-6"><CheckList items={['Strategy and operations, not just marketing', 'Real-life experience and businesses', 'Mentorship from peers and coaches']} /></div>
        </div>
      </LandingSection>

      <LandingSection tone="gray">
        <SectionIntro eyebrow="Testimonials" title="What our clients say" description="Why they come back to Susan for more." center />
        <div className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <article key={t.name} className="flex h-full flex-col rounded-[12px] border border-[var(--color-border)] bg-white p-6 shadow-[0_4px_20px_rgba(16,27,47,0.05)]">
              <p className="flex-1 text-[14px] leading-7 text-[#5b6475]">“{t.quote}”</p>
              <div className="mt-6 border-t border-[var(--color-border)] pt-4">
                <p className="font-heading text-[14px] font-bold text-[var(--color-text-on-light)]">{t.name}</p>
                <p className="mt-1 text-[12px] text-[#8b8b93]">{t.role}</p>
              </div>
            </article>
          ))}
        </div>
      </LandingSection>

      <LandingSection>
        <SectionIntro eyebrow="Topics included" title="Everything you need to grow" center />
        <div className="flex flex-wrap justify-center gap-2">
          {topics.map((t) => <span key={t} className="rounded-full border border-[var(--color-border)] bg-white px-4 py-2 text-[13px] font-medium text-[var(--color-text-on-light)]">{t}</span>)}
        </div>
      </LandingSection>

      <LandingSection tone="gray">
        <SectionIntro eyebrow="Frequently asked questions" title="Questions & answers" center />
        <LandingFaq items={faqs.map(([q, a]) => ({ q, a }))} />
      </LandingSection>

      <CtaBand
        title="See you in the group!"
        description="Ready to get the skills needed to build and grow a thriving business?"
        ctas={[
          { label: 'Enroll Now', href: '/courses', variant: 'dark' },
          { label: 'Chat on WhatsApp', href: whatsapp, variant: 'outline' },
        ]}
      />
    </PublicShell>
  )
}
