// Hand-tuned native page rebuilt from the captured reference content.
// Copy, links and imagery are the real captured data — reorganised into a
// planned, consistent layout using the shared PageKit design system.
import type { Metadata } from 'next'
import { PublicShell } from '@/components/site/PublicShell'
import { pageMeta } from '@/lib/page-metadata'
import {
  LandingHero, LandingSection, SectionIntro, LandingButton, FeatureCard,
  ImageGrid, LandingImage, SplitSection, TocCard, CtaBand,
} from '@/components/site/PageKit'
import { LandingFaq } from '@/components/site/LandingFaq'
import { SmartImage } from '@/components/site/SmartImage'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('content-creation-school')
}

const countries = [
  ['Zambia', 'https://ezycourse.b-cdn.net/1887/cmi8s98rn0383rw8z04bu9hhu.png'],
  ['Malawi', 'https://ezycourse.b-cdn.net/1887/cmi8s9t9g0392zi8zfy5cdu55.png'],
  ['Netherlands', 'https://ezycourse.b-cdn.net/1887/cmi8t48al03wqsz8z5lo7b0yi.png'],
  ['Ghana', 'https://ezycourse.b-cdn.net/1887/cmi8t4xit03zdvy8z8blx6gfp.png'],
  ['Nigeria', 'https://ezycourse.b-cdn.net/1887/cmi8t5mfk03wruv9n1m58h0h3.png'],
  ['Botswana', 'https://ezycourse.b-cdn.net/1887/cmi8tqktl047r1t9ng80gcmtr.png'],
  ['The United Kingdom', 'https://ezycourse.b-cdn.net/1887/cmiaie0d00gnctq9n63r306i6.png'],
  ['Cameroon', 'https://ezycourse.b-cdn.net/1887/cmiaowrry0lu7te9n3zvrdtw7.png'],
  ['Kenya', 'https://ezycourse.b-cdn.net/1887/cmiajukmy0i1sig8zd2uz9ucn.png'],
  ['USA', 'https://ezycourse.b-cdn.net/1887/cmiaj6d9y0hmdec8ze31c6uuq.png'],
  ["Côte d'Ivoire", 'https://ezycourse.b-cdn.net/1887/cmiaktvd20iu9bu8zb58dbiq3.png'],
  ['Australia', 'https://ezycourse.b-cdn.net/1887/cmiaiekqc0gvnir8z9z8qgrdv.png'],
] as const

const tracks = [
  {
    eyebrow: 'Category 1 · Earn Track',
    title: '“I want to make money with digital skills.”',
    description: 'Perfect if you want to start freelancing, offer services online and use your phone or laptop to earn extra income.',
    bullets: ['Start freelancing', 'Offer services online', 'Use your phone/laptop to earn extra income', 'Learn practical, client-ready skills'],
  },
  {
    eyebrow: 'Category 2 · Be-Seen Track',
    title: '“I want to show up, be visible, and build my brand.”',
    description: 'Perfect if you want to finally start posting confidently and build a recognisable online presence.',
    bullets: ['Finally start posting confidently', 'Build a recognisable online presence', 'Tell your story and grow your influence', 'Become “the go-to person” in your niche'],
  },
  {
    eyebrow: 'Category 3 · Build Track',
    title: '“I want to use digital skills to grow my business.”',
    description: 'Perfect if you want to attract customers, run ads or create better content and use digital tools to scale.',
    bullets: ['Attract customers', 'Run ads or create better content', 'Improve marketing consistency', 'Use digital tools to scale your business'],
  },
]

const pillars = [
  {
    title: 'Pillar 1 — Digital Tools',
    intro: 'The skills that help you create, design, automate, communicate and actually get things done online. In the Earn Track this is your foundation for freelance work; in Be-Seen and Build these tools help you create faster and show up better.',
    groups: [
      { heading: 'Canva (Design, Video, Branding)', items: ['Design beautiful graphics', 'Create videos & reels', 'Build one-page websites', 'Use Canva AI to create faster', 'Build a simple, clean brand identity'] },
      { heading: 'Google Tools (Smart Systems)', items: ['Collect leads', 'Build forms', 'Organize contacts', 'Create a simple CRM', 'Build a free one-page website'] },
      { heading: 'AI Tools (Your New Assistant)', items: ['Smart prompting', 'AI image & video creation', 'Top beginner-friendly AI tools', 'Use AI to speed up content, branding and client work'] },
      { heading: 'WhatsApp, CRM & Workflow Tools', items: ['WhatsApp Business tools', 'Shared inbox & automation', 'Sales management tools', 'Remote work tools'] },
      { heading: 'Video Creation (Mobile + Desktop)', items: ['Record clean videos on your phone', 'Edit confidently', 'Tools that make video simple, fast and professional'] },
      { heading: 'Business, Automation & Data Tools', items: ['Simple automation', 'Chatbots', 'Email tools', 'Basic analytics', 'Tools to digitise your business'] },
    ],
    outcome: 'You’ll know how to create content, manage clients, automate tasks and use the same tools professional freelancers and creators use.',
  },
  {
    title: 'Pillar 2 — Content Strategy',
    intro: 'Learn how to show up online with confidence, clarity and consistency. This is your power in the Be-Seen Track, helps you attract clients in Earn, and grows an audience and leads in Build.',
    groups: [
      { heading: 'Day-by-Day Content Foundations', items: ['Visual branding', 'The 5 content pillars', 'Expert content', 'Content scheduling systems', 'Repurposing', 'Copywriting for beginners', 'Storytelling that builds connection', 'Tone, vibe and personal branding', 'LinkedIn basics & profile optimisation', 'Big audience growth', 'One-month content plan'] },
      { heading: 'Video & Personal Branding', items: ['Show up confidently', 'Record better videos', 'Write stronger captions', 'Build a brand that feels like you'] },
      { heading: 'Bonuses', items: ['Course creation basics', 'Power words for copywriting', 'A complete guided content plan'] },
    ],
    outcome: 'You’ll know exactly what to post, why you’re posting it, and how to grow visibility that leads to opportunities.',
  },
  {
    title: 'Pillar 3 — Digital Marketing Basics',
    intro: 'The business side — how to attract clients, generate leads and grow as a creator or business owner. Your survival kit in Build, your client-finder in Earn, and your visibility-to-opportunity converter in Be-Seen.',
    groups: [
      { heading: 'Digital Marketing Foundation', items: ['What digital marketing actually is', 'How online sales work', 'How to build a simple funnel', 'How to define your “10x client”', 'Message marketing', 'How to run a basic promotion', 'How to sell without feeling weird'] },
      { heading: 'Traffic & Clients', items: ['Traffic Mastery (two full lessons)', 'How to get consistent leads', 'How to attract inbound clients'] },
      { heading: 'Automation', items: ['Simple marketing automation', 'CRM basics', 'Basic email sequences'] },
      { heading: 'Paid Ads Basics', items: ['PPC fundamentals', 'Hands-on intro to Google Ads'] },
      { heading: 'Offers & Credibility', items: ['How to build an irresistible offer', 'How to show credibility even when you’re new', 'Basics of upselling'] },
    ],
    outcome: 'You’ll understand the full path from content → leads → clients, and how to run a simple marketing system for yourself or your business.',
  },
]

const faqs = [
  ['How long is the program?', '30 days of active guided learning and 1 year access to the material.'],
  ['How are the classes conducted?', 'A combination of pre-recorded lessons, group chats, quizzes and assignments. The 30-day guided learning path starts at the beginning of every month.'],
  ['Is there a certificate?', 'Yes, there is a Certificate of Attendance.'],
  ['Do you allow instalments?', 'Yes, we allow 2–3 instalments and you only join after you finish paying.'],
  ['How deep or advanced is the information?', 'The information is designed for beginners and intermediate users, not advanced users. Most people who join are complete beginners.'],
  ['Is CCS for beginners or advanced users?', 'We have entrepreneurs with over 20 years of experience and students with zero years of experience. What they share is that they are at beginner level when it comes to digital skills.'],
  ['Do you teach all the listed courses?', 'Yes. It is an intensive 30-day online learning programme, with up to 1 year of access to the learning materials so you can catch up later.'],
  ['Is the price per skill or does it cover all the listed skills?', 'One price covers all the listed skills. We guide you on what to focus on depending on your goals.'],
] as const

export default function Page() {
  return (
    <PublicShell page="content-creation-school">
      <LandingHero
        eyebrow="Content Creation School"
        title={<>Content <span className="text-[#00a3ff]">Creation</span> <span className="text-[#ff007a]">School</span></>}
        description={
          <>
            <span className="block font-semibold text-white">A 30-Day Learning System That Turns <em className="underline">Digital Skills</em> into Clients, Confidence &amp; Opportunities.</span>
            <span className="mt-3 block">No matter where you’re starting from — beginner, creator, business owner, or professional — CCS gives you the skills, confidence and daily structure you need to finally show up online, grow your visibility and start seeing real results in just 30 days.</span>
          </>
        }
        ctas={[
          { label: 'Join The Next Intake', href: '/groups', variant: 'pink' },
          { label: 'Inquire on WhatsApp', href: 'https://wa.link/kkdyfd', variant: 'outline' },
          { label: 'Student Login', href: '/signin', variant: 'outline' },
        ]}
        stats={[
          { value: '30 days', label: 'Guided learning path' },
          { value: '1 year', label: 'Access to materials' },
          { value: '3 tracks', label: 'Earn · Be-Seen · Build' },
          { value: '3 pillars', label: 'Practical skill areas' },
        ]}
      />

      <LandingSection tone="gray">
        <SectionIntro eyebrow="A global classroom" title="Which countries can join?" description="We have had learners from the countries below." center />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {countries.map(([name, src]) => (
            <div key={name} className="flex flex-col items-center rounded-[10px] border border-[var(--color-border)] bg-white px-3 py-5 text-center">
              <SmartImage src={src} alt={name} className="h-12 w-12 object-contain" fallbackClassName="h-12 w-12 border-0 bg-transparent" />
              <p className="mt-3 text-[13px] font-semibold text-[var(--color-text-on-light)]">{name}</p>
            </div>
          ))}
        </div>
      </LandingSection>

      <LandingSection>
        <SectionIntro eyebrow="Who is it for?" title="Who Is Content Creation School For?" description="No matter your age, experience, or confidence level — CCS meets you where you are and helps you grow in the direction you choose." />
        <div className="grid gap-6 md:grid-cols-3">
          {tracks.map((t) => <FeatureCard key={t.eyebrow} {...t} />)}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <LandingButton label="Join The Next Class" href="/payforcontentcreationschool" variant="pink" />
          <LandingButton label="Inquire on WhatsApp" href="https://wa.me/260777228827" variant="dark" />
        </div>
      </LandingSection>

      <LandingSection tone="gray">
        <SectionIntro eyebrow="The curriculum" title="What You Will Learn Inside CCS" description="Your 30-day shortcut to digital skills, visibility, confidence and real results. Inside CCS you don’t just watch lessons — you learn practical, real-world digital skills you immediately apply to your content, brand or business." />
        <div className="grid gap-6 lg:grid-cols-3">
          {pillars.map((p) => (
            <TocCard key={p.title} title={p.title} groups={[{ heading: 'Overview', items: [p.intro] }, ...p.groups, { heading: 'Outcome', items: [p.outcome] }]} />
          ))}
        </div>
        <p className="mt-8 max-w-3xl text-[15px] leading-7 text-[#5b6475]">
          Inside CCS you build real skills, real confidence and real results — whether your goal is to get clients, build a personal brand, grow your business, or support someone you care about. Every lesson is practical, short and designed to get you implementing from Day 1.
        </p>
        <div className="mt-8"><LandingButton label="Join The Next Class" href="/payforcontentcreationschool" variant="pink" /></div>
      </LandingSection>

      <LandingSection>
        <SplitSection
          image="https://f.ezycourse.net/1887/cmarv4hlv08bvzq8zfvv0d8yf.jpg"
          imageAlt="Expected outcomes"
        >
          <SectionIntro eyebrow="Expected outcomes" title="What will you be able to do?" />
          <p className="text-[15px] leading-8 text-[#5b6475]">
            Even if you’re starting with just your phone, you’ll gain real, practical digital skills that help you make money, build your brand and feel confident online — whether you’re freelancing, growing a business or building your career.
          </p>
          <p className="mt-4 font-heading text-[15px] font-semibold text-[var(--color-text-on-light)]">Here’s a taste of what you’ll be able to do:</p>
        </SplitSection>
      </LandingSection>

      <LandingSection tone="gray">
        <SectionIntro eyebrow="Before you start" title="What you need" />
        <div className="mx-auto max-w-3xl rounded-[12px] border border-[var(--color-border)] bg-white p-8 text-center shadow-[0_4px_20px_rgba(16,27,47,0.05)]">
          <p className="text-[16px] leading-8 text-[var(--color-text-on-light)]">
            You need internet access, and basic computer literacy such as browsing the internet and typing.
          </p>
        </div>
      </LandingSection>

      <LandingSection>
        <SectionIntro eyebrow="How it works" title="The structure of Content Creation School" description="Classes are delivered through a blended online learning experience." />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {['Pre-recorded lessons', 'Group chats', 'Quizzes', 'Assignments'].map((s, i) => (
            <div key={s} className="rounded-[10px] border border-[var(--color-border)] bg-white p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e6f1fb] font-hero text-lg font-bold text-[#0077b6]">0{i + 1}</span>
              <p className="mt-4 font-heading text-[15px] font-semibold text-[var(--color-text-on-light)]">{s}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-[15px] leading-7 text-[#5b6475]">The 30-day guided learning path starts at the beginning of every month.</p>
        <div className="mt-10"><ImageGrid columns={4} images={[
          { src: 'https://f.ezycourse.net/1887/cm7fatrms084fmw9nddh092xb.png' },
          { src: 'https://f.ezycourse.net/1887/cm7fazcsx07z1kx9n00fv9vor.png' },
          { src: 'https://f.ezycourse.net/1887/cm7fb18yz0801kl9ncfk9ao7c.png' },
          { src: 'https://f.ezycourse.net/1887/cm7fayfbt0706dd8zgeqv9365.png' },
        ]} /></div>
      </LandingSection>

      <LandingSection tone="gray">
        <SectionIntro eyebrow="Access" title="Where will you access the lessons from?" description="Buy the book bundle and access it through our website and mobile app." center />
        <div className="mx-auto max-w-3xl">
          <LandingImage src="https://f.ezycourse.net/1887/cm4p7hg3d000prs9n7kcj6xfw.png" alt="Access lessons on any device" />
        </div>
      </LandingSection>

      <LandingSection>
        <SectionIntro eyebrow="Questions" title="Frequently Asked Questions" center />
        <LandingFaq items={faqs.map(([q, a]) => ({ q, a }))} />
        <p className="mt-10 text-center text-[15px] leading-7 text-[#5b6475]">Can’t find what you are looking for?</p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <LandingButton label="Chat With Our Team on WhatsApp" href="https://wa.link/pbms8z" variant="pink" />
        </div>
      </LandingSection>

      <CtaBand
        title="Ready to start your 30 days?"
        description="Join the next intake and build the skills, confidence and results you’ve been working towards."
        ctas={[
          { label: 'Join The Next Class', href: '/payforcontentcreationschool', variant: 'dark' },
          { label: 'Inquire on WhatsApp', href: 'https://wa.link/kkdyfd', variant: 'outline' },
        ]}
      />
    </PublicShell>
  )
}
