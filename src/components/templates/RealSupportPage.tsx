import Link from 'next/link'

/** "Real support for real progress" landing variant from the reference capture. */

const SECTION = 'mx-auto w-full max-w-[1200px] px-4 sm:px-6'

const OFFERS = [
  {
    title: 'Learn with Tutor Guidance',
    icon: 'blue',
    meta: 'Digital Skills Program only',
    head: '3 months of support.',
    text: 'Study the recorded lessons at your own pace. Get feedback on your assignments via WhatsApp.',
    points: ['No live classes', 'Unlimited support', 'Assignments with feedback', 'One-to-one via WhatsAppApp', 'Tutor replies when available'],
    price: '$75',
    local: 'ZMW1,500',
    cta: 'Enroll',
    color: '#00a3ff',
  },
  {
    title: 'Private Lessons with a Tutor',
    icon: 'magenta',
    meta: 'Need private sessions for digital skills?',
    head: 'Get 3 sessions with one of our skill tutors.',
    text: 'Get personalised guidance on a specific business challenge after completing the Free course.',
    points: ['1:1 on WhatsApp', '4 weeks of WhatsApp support', 'Complete the free course first', 'Non-refundable'],
    price: '$375',
    local: 'ZMW7,500',
    cta: 'Get Started',
    color: '#ff007a',
  },
  {
    title: 'Consult a Specialist',
    icon: 'green',
    meta: 'Private consult session with Susan',
    head: 'Get a 2-hour Session with Susan',
    text: 'Get hands-on teaching tailored to your learning needs, using existing SavvyPro materials.',
    points: ['One business challenge', 'Agree session outcome', 'Includes 90 days action plan'],
    price: '$375',
    local: 'ZMW7,500',
    cta: 'Make a Booking',
    color: '#4ade80',
  },
  {
    title: 'Corporate Transformation',
    icon: 'yellow',
    meta: 'Hire an expert to provide hands-on transformation assistance',
    head: '30-day engagement.',
    text: 'Businesses, digital transformation and leadership support built around agreed milestones and organisational needs.',
    points: ['Custom content and plan', 'Payment term', 'Defined deliverables and milestones', 'Designed for teams and organisations'],
    price: '$1,250+',
    local: 'ZMW25,000+',
    cta: 'Start Now',
    color: '#eab308',
  },
]

function OfferIcon({ type }: { type: string }) {
  const fill = type === 'blue' ? '#00a3ff' : type === 'magenta' ? '#c026d3' : type === 'green' ? '#86c440' : '#eab308'
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill={fill} aria-hidden="true">
      <path d="M12 2a5 5 0 0 0-5 5v1H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 6V7a3 3 0 0 1 6 0v1H9z" />
    </svg>
  )
}

export function RealSupportPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-[#090e21] bg-cover bg-center py-14 md:py-[100px]" style={{ backgroundImage: 'url(/assets/hero.png)' }}>
        <div className={SECTION}>
          <div className="max-w-3xl">
            <h1 className="font-hero text-[30px] font-bold leading-tight text-white md:text-[46px]">
              Real support for <span className="text-[#00a3ff]">real progress</span><span className="text-[#ff007a]">.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#d1d5db] md:text-[19px] md:leading-9">
              All our courses, ebooks and audiobooks are free. When you&apos;re ready for more personalised support, choose from guided learning, private lessons and business transformation services designed around your goals.
            </p>
            <dl className="mt-7 flex flex-wrap gap-x-8 gap-y-2">
              {[
                ['3,000+', 'students'], ['12+', 'Countries'], ['30+', 'corporate clients'], ['14+', 'years of real results.'],
              ].map(([v, l]) => (
                <div key={l} className="flex items-baseline gap-1">
                  <dt className="text-[13px] font-bold text-white">{v}</dt>
                  <dd className="text-[12px] text-[#d1d5db]">{l}</dd>
                </div>
              ))}
            </dl>
            <Link href="/choose-your-path" className="mt-7 inline-flex items-center justify-center rounded-[5px] bg-[#00a3ff] px-5 py-3 text-[13px] font-semibold text-[#151515] no-underline">Explore Guided Offers</Link>
          </div>
        </div>
      </section>

      {/* Guided offers */}
      <section className="bg-[#d9d9d9] py-12 md:py-[50px]">
        <div className={SECTION}>
          <h2 className="font-hero text-[28px] font-bold text-[#00a3ff] md:text-[38px]">Our Guided Offers</h2>
          <p className="mt-3 max-w-3xl text-[13px] leading-6 text-[#5b6475]">
            Lorem, ipsum dolor sit amet consectetur adipiscing elit. Mollitia, quasi iste debitis id nulla, nascetur minus enim, ea, dolorumque inventore tenetur magnam minima fugit sint consequatur repudiandae! Numquam, perspiciatis.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {OFFERS.map((o) => (
              <article key={o.title} className="flex h-full flex-col rounded-[10px] bg-white p-5 text-[#212529]">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#f1f1f1]"><OfferIcon type={o.icon} /></div>
                <h3 className="m-0 text-[17px] font-bold leading-snug">{o.title}</h3>
                <p className="mt-3 text-[12px] italic text-[#5b6475]">{o.meta}</p>
                <p className="mt-3 text-[13px] font-bold">{o.head}</p>
                <p className="mt-2 text-[12px] leading-5 text-[#5b6475]">{o.text}</p>
                <ul className="mt-3 space-y-1 p-0">
                  {o.points.map((p) => <li key={p} className="list-none text-[12px] text-[#212529]"><span className="mr-1">✓</span>{p}</li>)}
                </ul>
                <div className="mt-auto pt-5">
                  <p className="m-0 text-[17px] font-bold">{o.price}</p>
                  <p className="mt-1 text-[11px] text-[#5b6475]">{o.local}</p>
                  <Link href="/checkout" className="mt-3 inline-flex items-center justify-center rounded-[4px] px-5 py-2 text-[12px] font-semibold text-white no-underline" style={{ backgroundColor: o.color }}>{o.cta}</Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Practical ways */}
      <section className="bg-[#101b2f] py-10">
        <div className={`${SECTION} grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] md:items-center`}>
          <div>
            <p className="m-0 text-[12px] font-bold uppercase tracking-[0.12em] text-[#00a3ff]">Free or paid option</p>
            <h2 className="mt-2 font-hero text-[26px] font-bold leading-tight text-white md:text-[34px]">Practical ways to build your digital capacity</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              ['LEARNING', 'Learn to do it yourself.', 'Courses, programs and practical resources to build the skills and knowledge you need.'],
              ['COACHING', 'Get expert guidance.', 'Coaching, feedback and strategic support to help you make better decisions and move forward.'],
              ['HIRE HANDS-ON HELP', 'Bring in an expert.', 'Hands-on consulting and implementation support for bigger problems, bigger businesses and bigger moves.'],
            ].map(([t, s, d]) => (
              <div key={t} className="rounded-[10px] bg-[#110011] p-5 text-white">
                <p className="m-0 text-[13px] font-bold text-[#00a3ff]">{t}</p>
                <p className="mt-1 m-0 text-[15px] font-bold">{s}</p>
                <p className="mt-2 text-[12px] leading-6 text-[#d1d5db]">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Find your next move */}
      <section className="bg-[#d9d9d9] py-16 text-center">
        <div className={SECTION}>
          <h2 className="font-hero text-[28px] font-bold text-[#212529] md:text-[36px]">Find your next move.</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#5b6475]">You don&apos;t have to figure everything out before you get started. Tell us where you are, and we&apos;ll help you find your path.</p>
          <Link href="/choose-your-path" className="mt-6 inline-flex items-center justify-center rounded-[50px] bg-[#ff007a] px-8 py-3 text-[15px] font-semibold text-white no-underline">Find My Path</Link>
        </div>
      </section>
    </>
  )
}
