import type { Metadata } from 'next'
import { PublicShell } from '@/components/site/PublicShell'
import { pageMeta } from '@/lib/page-metadata'
import { CatalogGrid } from '@/components/site/CatalogGrid'
import { LandingHero, LandingSection, SectionIntro, LandingButton, TocCard, LandingImage, CtaBand } from '@/components/site/PageKit'
import { LandingFaq } from '@/components/site/LandingFaq'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('freelancer-bundle')
}

const buy = '/books'
const whatsapp = 'https://wa.me/260777228827'

const contents = [
  {
    title: 'Freelancing — from basics to well-paid',
    image: 'https://f.ezycourse.net/1887/cm4phoavg001rem8zfpx78ded.png',
    groups: [
      { heading: 'Section 1 · Beginner Basics', items: ['Chapter 1: Do You Have What It Takes?', 'Chapter 2: Must-Have Knowledge To Make You Stand Out'] },
      { heading: 'Section 2 · Time To Get Your First Client', items: ['Chapter 5: How to Get Your First Client'] },
      { heading: 'Section 3 · Delivering Quality Work', items: ['Chapter 6: Content Creation and Strategy', 'Chapter 7: EEBUS Content Strategy', 'Chapter 8: Growing and Engaging Your Audience', 'Chapter 9: Paid Advertising Basics', 'Chapter 10: Analytics and Reporting'] },
      { heading: 'Section 4 · Becoming Well-Paid', items: ['Chapter 11: Freelancing, Employment, or Digital Products', 'Chapter 12: Finding Clients and Job Opportunities', 'Chapter 13: Setting Your Rates and Pricing', 'Chapter 14: Building Your Portfolio and Credibility', 'Chapter 15: Continuing Education and Staying Ahead'] },
    ],
  },
  {
    title: 'Content Creation',
    image: 'https://f.ezycourse.net/1887/cm4pl97xa00sb789n2g6bhogh.jpg',
    groups: [
      { heading: 'Foundations', items: ['Introduction', 'Chapter 1: How Many Followers Do You Need?', 'Chapter 2: Why Should They Follow You?', 'Chapter 3: A Powerful Weapon Used by All Great Content Creators'] },
      { heading: 'The Content Pillars', items: ['Chapter 4: Expert Content Pillar', 'Chapter 5: Engagement Content Pillar', 'Chapter 6: Bonding Content Pillar', 'Chapter 7: Uplifting Content Pillar', 'Chapter 8: Sales Content'] },
      { heading: 'Put it together', items: ['Chapter 9: The Content Creator’s Toolbox'] },
    ],
  },
  {
    title: 'WhatsApp Marketing',
    image: 'https://f.ezycourse.net/1887/cm4pgxltc02tejs9nf0sk6asn.png',
    groups: [
      { heading: 'The essentials', items: ['Introduction', 'Chapter 1: A Brief History', 'Chapter 2: Some Statistics', 'Chapter 3: Challenges of WhatsApp', 'Chapter 4: WhatsApp Business Features'] },
      { heading: 'Scale & automation', items: ['Chapter 5: How to Send One Message to Ten Thousand Customers', 'Chapter 6: Five Ways to Share Your WhatsApp Inbox', 'Chapter 7: WhatsApp Business Platform and API', 'Chapter 8: Why and How We Use The WhatsApp Business API', 'Chapter 9: How To Get The Official WhatsApp API', 'Chapter 10: Seven WhatsApp Automations You Can Use'] },
      { heading: 'Bonuses', items: ['Bonus 1: Double Your Sales Formula', 'Bonus 2: List of Applications I Recommend', 'Bonus 3: 25-Point Action Checklist', 'Bonus 4: Video Explanations'] },
    ],
  },
]

const faqs = [
  ['How will I access the books? Can I download a PDF?', 'You will access them through our website and mobile app, similar to Amazon ebooks available via Amazon Kindle.'],
  ['Are the books available on Amazon?', 'Yes they are. Here is the link.'],
  ['I am outside Zambia, can I still buy?', 'Yes you can. We have multiple payment options including Flutterwave, Mobile Money, Mukuru, Ria and more.'],
  ['Will I be able to ask questions?', 'Yes, join the SavvyPro Book Club community and you will be able to interact and ask questions.'],
] as const

export default function Page() {
  return (
    <PublicShell page="freelancer-bundle">
      <LandingHero
        eyebrow="Freelancer Bundle"
        title={<>Become a <span className="text-[#00a3ff]">Social Media Manager</span><span className="text-[#ff007a]">.</span></>}
        description="A beginner-friendly set of books to help you learn the skill of social media in order to become a freelancer or to learn the skills for employment. Use the skills in your own business, a client’s business or at your place of work."
        image="https://f.ezycourse.net/1887/cm4qr0b3a0n0ywd8z4e8d3dag.png"
        imageAlt="Freelancer Bundle"
        ctas={[
          { label: 'Buy The Bundle', href: buy, variant: 'pink' },
          { label: 'Inquire on WhatsApp', href: whatsapp, variant: 'outline' },
        ]}
      />

      <LandingSection tone="gray">
        <SectionIntro eyebrow="The bundle" title="What is the Freelance Bundle?" description="Buy the book bundle and access it through our website and mobile app." center />
        <div className="mx-auto max-w-3xl space-y-5 text-center text-[16px] leading-8 text-[#5b6475]">
          <p>It is a beginner-friendly set of books to help someone who wants to learn the skill of social media in order to become a freelancer or to learn the skills for employment.</p>
          <p>You can use the skills in your own business, a client’s business or at your place of work.</p>
        </div>
        <div className="mt-10"><LandingImage src="https://f.ezycourse.net/1887/cm4pfadqf01vnk39nf87s3go5.png" alt="Inside the bundle" /></div>
      </LandingSection>

      <LandingSection>
        <SectionIntro eyebrow="Inside the books" title="What will you learn?" description="Three practical books, from first steps to getting well-paid, building an audience and automating WhatsApp." />
        <div className="grid gap-6 lg:grid-cols-3">
          {contents.map((c) => (
            <div key={c.title} className="flex h-full flex-col gap-5">
              <LandingImage src={c.image} alt={c.title} />
              <TocCard title={c.title} groups={c.groups} />
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <LandingButton label="Buy The Bundle Now" href={buy} variant="pink" />
          <LandingButton label="Ask on WhatsApp" href="https://wa.link/inecfn" variant="dark" />
        </div>
      </LandingSection>

      <LandingSection tone="gray">
        <SectionIntro eyebrow="Your trainer" title="I teach and have written over 12 published books" center />
        <div className="mx-auto max-w-3xl"><LandingImage src="https://f.ezycourse.net/1887/cm4p4nu6o0b2v8v8zemwe6n37.png" alt="Published books" /></div>
      </LandingSection>

      <LandingSection>
        <SectionIntro eyebrow="Access" title="Where will you access the books?" description="Our learning system." center />
        <div className="mx-auto max-w-3xl"><LandingImage src="https://f.ezycourse.net/1887/cm4p7hg3d000prs9n7kcj6xfw.png" alt="Access books on any device" /></div>
        <div className="mt-12">
          <SectionIntro eyebrow="Keep learning" title="Explore the catalogue" description="Browse the other courses and books available on SavvyPro." center />
          <CatalogGrid kind="book" pageSize={6} />
        </div>
      </LandingSection>

      <LandingSection tone="gray">
        <SectionIntro eyebrow="Questions" title="Frequently Asked Questions" center />
        <LandingFaq items={faqs.map(([q, a]) => ({ q, a }))} />
      </LandingSection>

      <CtaBand
        title="Ready to start freelancing?"
        description="Get the bundle and learn at your own pace, on the web and in the app."
        ctas={[
          { label: 'Buy The Bundle', href: buy, variant: 'dark' },
          { label: 'Ask on WhatsApp', href: 'https://wa.link/inecfn', variant: 'outline' },
        ]}
      />
    </PublicShell>
  )
}
