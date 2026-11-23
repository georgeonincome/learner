import Link from 'next/link'

/** CEO / business-solutions surface, rebuilt from the live reference capture. */

const SECTION = 'mx-auto w-full max-w-[1200px] px-4 sm:px-6'
const MAGENTA = 'inline-flex items-center justify-center rounded-[5px] bg-[#ff007a] px-5 py-3 text-[13px] font-semibold text-white no-underline transition-colors hover:bg-[#d90068]'
const OUTLINE = 'inline-flex items-center justify-center rounded-[5px] border border-[#64748b] bg-transparent px-5 py-3 text-[13px] font-medium text-white no-underline transition-colors hover:bg-white/10'

const QUOTES = [
  'I have hired digital marketers, nothing has moved',
  'We have done big projects and nobody seems to know about it',
  'Our online presence makes us look smaller than we are',
]

const CEO_BOOKS = [
  {
    label: 'CEO SERIES · PART 1: PEOPLE',
    title: 'Why Isn’t Your Digital Marketer Delivering?',
    img: 'https://ezycourse.b-cdn.net/1887/cmvgk6hbl5z2v01zb49d2ephv.png',
    text: 'Your market is busy, but sales aren’t moving. It’s hard to tell if what aeen hung. Far too often, what’s missing is a marketing system.',
  },
  {
    label: 'CEO SERIES · PART 2: MONEY',
    title: 'What Can Your Marketing Budget Actually Buy?',
    img: 'https://ezycourse.b-cdn.net/1887/cmvgki11a68ym01zg96hocq4v.png',
    text: 'Five budget levels, from DIY to Marketing Director and agency. See what each one actually delivers, what it can’t, and where expectations are above your budget.',
  },
  {
    label: 'CEO SERIES · PART 3: LEADERSHIP',
    title: 'Why Is a Smaller Competitor More Visible Than You?',
    img: 'https://ezycourse.b-cdn.net/1887/cmvnesbn9vdjq01ze230m0tb2.png',
    text: "You've earned your place in the market, but online, smaller competitors look bigger. Take the visibility quiz and find out whether your visibility problem is really a leadership gap.",
  },
]

const NEEDS = [
  {
    title: 'DIAGNOSTIC',
    sub: 'Find the real bottleneck',
    text: "Before we look at tactics, we look at what's actually holding you back: marketing, workflow, growth check, the people, the budget and the leadership. We agree on a clear written plan of action. Fee credited to an engagement that follows.",
  },
  {
    title: 'TEAM CAPACITY',
    sub: 'Equip Your Team',
    text: 'Practical planning in content, digital marketing, automation and leading staff, either online or at your premises. We build around your team’s skills gaps, and they keep using what they learn long after we leave.',
  },
  {
    title: 'FRACTIONAL CMO',
    sub: 'Hire Me Part-time',
    text: "Step in as your CMO, build the marketing system, find and fix the gaps and start delivering results within 90 days, with hands-on help from my team. I set up reporting and onboarding for messaging, listings and onboarding for maximum results.",
  },
]

export function BusinessSolutionsPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-[#090e21] bg-cover bg-center py-14 md:py-[90px]" style={{ backgroundImage: 'url(/assets/hero.png)' }}>
        <div className={SECTION}>
          <div className="max-w-3xl">
            <h1 className="font-hero text-[30px] font-bold leading-tight text-white md:text-[44px]">
              You&apos;ve Built a Strong Business. Why is a <span className="text-[#00a3ff]">smaller competitor winning online?</span>
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#d1d5db] md:text-[17px]">
              I help established businesses find what&apos;s holding back their digital growth, then build the systems, the teams, the capability and leadership to fix it.
            </p>
            <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-2">
              {[
                ['12+', 'Countries'],
                ['30+', 'corporate clients'],
                ['14+', 'years of real results'],
                ['17+', 'Published Books'],
              ].map(([v, l]) => (
                <div key={l} className="flex items-baseline gap-1">
                  <dt className="text-[13px] font-bold text-white">{v}</dt>
                  <dd className="text-[12px] text-[#d1d5db]">{l}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/checkout" className={MAGENTA}>Book a Diagnosis - K7,500 ($370)</Link>
              <Link href="/ceo-digital-strategy" className={OUTLINE}>Read the Free CEO Guide</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="bg-white py-12">
        <div className={SECTION}>
          <p className="m-0 text-center text-[12px] font-bold uppercase tracking-[0.12em] text-[#00a3ff]">The problem behind the problem</p>
          <h2 className="mt-2 text-center font-hero text-[24px] font-bold text-[#212529] md:text-[32px]">Your business may be stronger than the world sees.</h2>
          <p className="mt-2 text-center text-[13px] text-[#5b6475]">Here&apos;s what CEOs tell me:</p>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {QUOTES.map((q) => (
              <div key={q} className="rounded-[6px] border border-[#e5e7eb] bg-white p-5">
                <span className="font-hero text-3xl leading-none text-[#00a3ff]">“</span>
                <p className="m-0 text-[14px] leading-6 text-[#212529]">{q}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-center">
            <Link href="/ceo-digital-strategy" className="text-[14px] font-semibold text-[#00a3ff] no-underline">Explore the CEO Series <span aria-hidden="true">➜</span></Link>
          </p>
        </div>
      </section>

      {/* CEO series */}
      <section className="bg-[#101b2f] py-12">
        <div className={SECTION}>
          <p className="m-0 text-[12px] font-bold uppercase tracking-[0.12em] text-[#00a3ff]">The CEO Series</p>
          <p className="mt-1 text-[13px] text-[#d1d5db]">Find the gap that is holding you back</p>
          <p className="mt-2 text-center"><Link href="/ceo-digital-strategy" className="text-[15px] font-semibold text-[#00a3ff] no-underline">Explore the CEO Series</Link></p>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {CEO_BOOKS.map((b) => (
              <article key={b.title} className="rounded-[8px] bg-white p-4 text-[#212529]">
                <p className="m-0 text-[10px] font-bold uppercase tracking-wide text-[#5b6475]">{b.label}</p>
                <img src={b.img} alt="" className="mx-auto my-4 h-[260px] w-auto max-w-full object-contain" loading="lazy" />
                <h3 className="m-0 text-[15px] font-bold leading-snug">{b.title}</h3>
                <p className="mt-2 text-[12px] leading-5 text-[#5b6475]">{b.text}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Link href="/checkout" className="inline-flex items-center rounded-[4px] bg-[#00a3ff] px-3 py-2 text-[11px] font-semibold text-[#151515] no-underline">Read Online Free ♫</Link>
                  <Link href="/checkout" className="inline-flex items-center rounded-[4px] border border-[#e5e7eb] px-3 py-2 text-[11px] text-[#212529] no-underline">Book a Diagnosis - K7,500 ($370)</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 90-day band */}
      <section className="bg-[#d9d9d9] py-9">
        <div className={SECTION}>
          <div className="rounded-[8px] bg-white p-6">
            <h2 className="m-0 font-hero text-[20px] font-bold text-[#212529]">90 days from diagnosis to a working system</h2>
            <p className="mt-2 text-[13px] text-[#5b6475]">A focused, hands-on process to fix what&apos;s not working and build digital capability that fits for your goals.</p>
          </div>
        </div>
      </section>

      {/* Three ways */}
      <section className="bg-[#101b2f] py-12">
        <div className={`${SECTION} grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2.3fr)]`}>
          <div>
            <p className="m-0 text-[12px] font-bold uppercase tracking-[0.12em] text-[#00a3ff]">What does your business need?</p>
            <h2 className="mt-2 font-hero text-[24px] font-bold leading-tight text-white md:text-[30px]">Three ways I serve clients to build their digital capacity</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {NEEDS.map((n) => (
              <div key={n.title} className="rounded-[8px] bg-[#110011] p-5 text-white">
                <p className="m-0 text-[12px] font-bold uppercase tracking-wide text-[#00a3ff]">{n.title}</p>
                <p className="mt-1 m-0 text-[14px] font-bold">{n.sub}</p>
                <p className="mt-3 text-[12px] leading-6 text-[#d1d5db]">{n.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#d9d9d9] py-14 text-center">
        <div className={SECTION}>
          <h2 className="font-hero text-[26px] font-bold text-[#212529] md:text-[34px]">Tell Me About Your Business</h2>
          <p className="mx-auto mt-2 max-w-xl text-[13px] text-[#5b6475]">You don&apos;t have to figure everything out before you get started. Tell us where you are, and we&apos;ll help you find your path.</p>
          <Link href="/checkout" className={`${MAGENTA} mt-6`}>Book a Diagnosis Session - K7,500 ($370)</Link>
          <p className="mt-4 text-[12px] text-[#5b6475]">Not ready to book? <Link href="/" className="text-[#00a3ff] no-underline">Explore SavvyPro.</Link></p>
          <p className="mt-3"><Link href="/" className="text-[12px] text-[#00a3ff] no-underline">← Back to Explore SavvyPro</Link></p>
        </div>
      </section>
    </>
  )
}
