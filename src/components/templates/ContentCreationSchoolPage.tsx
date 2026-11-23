import Link from 'next/link'

/**
 * Content Creation School surface, rebuilt from the live reference capture:
 * dark hero, audience check-list, three pricing options, four-week syllabus,
 * outcome band and WhatsApp support CTA.
 */

const SECTION = 'mx-auto w-full max-w-[1200px] px-4 sm:px-6'
const BTN_BLUE = 'inline-flex items-center justify-center gap-2 rounded-[5px] bg-[#00a3ff] px-5 py-3 text-[14px] font-semibold text-[#151515] no-underline transition-colors hover:bg-[#0090e0]'
const BTN_OUTLINE = 'inline-flex items-center justify-center rounded-[5px] border border-[#6662ff] bg-transparent px-5 py-3 text-[14px] font-medium text-[#6662ff] no-underline transition-colors hover:bg-[#f4f4ff]'

const CHECKS = [
  'A business owner who manages your own marketing',
  'A coach or consultant',
  'A stay at home mum looking for skills to use',
  'Employed and looking for a side hustle',
]

const WAYS = [
  {
    title: 'Study alone',
    price: 'Free',
    note: 'No fees needed.',
    recommended: false,
    perks: ['All CCS lessons', 'Lifetime access', 'Learn at your own pace', 'Upgrade anytime'],
    cta: 'Start Free',
    primary: false,
  },
  {
    title: 'Tutor guidance',
    price: 'K1,500',
    note: 'Pay securely on Selar',
    recommended: true,
    perks: ['Everything in Study alone', 'A tutor checks your work', 'A tutor answers your questions', 'Live classes on your schedule'],
    cta: 'Learn with a Tutor',
    primary: true,
  },
  {
    title: 'Private sessions',
    price: 'K7,500',
    note: 'Pay securely on Selar',
    recommended: false,
    perks: ['Everything in Tutor guidance', 'One-on-one in person', 'Built around your goals'],
    cta: 'Book Private Sessions',
    primary: false,
  },
]

const WEEKS = [
  {
    week: 'Week 1',
    title: 'Design that looks professional',
    desc: 'Build one reel and use it in real posts.',
    level: 'Level 1 (Beginner)',
    items: ['A brand board and their colors', 'A quote poster and a tips poster', 'A poster with prices', 'A testimonial with prices', 'Your best portfolio cover photo'],
    tools: 'Tools: Canva, Colors',
  },
  {
    week: 'Week 2',
    title: 'AI images, with no camera or photographer',
    desc: 'Create professional images with free AI tools.',
    level: 'Level 1 (Beginner)',
    items: ['Your first AI business image', 'A quote post with your AI image', 'A price post that sells for you', 'Turn a solo post into a professional headshot', 'A promotional headshot'],
    tools: 'Tools: Adobe Firefly, Google Gemini, Copilot, ChatGPT',
  },
  {
    week: 'Week 3',
    title: 'Video that makes your business move',
    desc: 'Build one reel, adding one new skill each time.',
    level: 'Level 1 (Beginner)',
    items: ['Make text move in Canva', 'Add voice and music to your transitions', 'Film a Reel with CapCut hook, voice and captions', 'Plan, script it, film it, build it'],
    tools: 'Tools: Canva, CapCut, InShot, ChatGPT',
  },
  {
    week: 'Week 4',
    title: 'Turn attention into paying customers',
    desc: 'Get real enquiries from real people, who are spending money.',
    level: 'Level 1 (Beginner)',
    items: ['An offer that sells itself', 'Set up WhatsApp Business', 'A catch every lead', 'Read your numbers and follow up', 'Close a sale and map your funnel'],
    tools: 'Tools: WhatsApp Business, Canva, ChatGPT or Claude',
  },
]

export function ContentCreationSchoolPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-[#101b2f] py-14 md:py-20">
        <div className={SECTION}>
          <p className="m-0 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#00a3ff]">Content Creation School</p>
          <h1 className="mt-3 max-w-3xl font-hero text-[30px] font-bold leading-tight text-white md:text-[44px]">
            Learn digital skills businesses pay for<span className="text-[#ff007a]">.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-[15px] leading-7 text-[#d1d5db] md:text-[17px]">
            40+ practical skills. Study free, learn with a tutor, or book private sessions.
          </p>
          <Link href="#three-ways" className={`${BTN_BLUE} mt-6`}>
            Choose How You Want to Learn <span aria-hidden="true">➜</span>
          </Link>
        </div>
      </section>

      {/* Who this is for */}
      <section className="bg-white py-12">
        <div className={SECTION}>
          <p className="m-0 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#5b6475]">Who this is for</p>
          <h2 className="mt-2 font-hero text-[24px] font-bold text-[#212529] md:text-[30px]">This is for you if you are:</h2>
          <ul className="mt-5 space-y-2 p-0">
            {CHECKS.map((c) => (
              <li key={c} className="list-none text-[15px] text-[#212529]"><span className="mr-2 text-[#00a3ff]">✓</span>{c}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Three ways to learn */}
      <section id="three-ways" className="bg-[#141d3a] py-12 md:py-16">
        <div className={SECTION}>
          <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="font-hero text-[24px] font-bold text-white md:text-[30px]">Three ways to learn</h2>
              <p className="mt-1 text-sm text-[#cbd5e1]">Three lessons. You choose how to get what you need.</p>
            </div>
            <div className="text-right">
              <p className="mb-2 text-[12px] text-[#cbd5e1]">Choose your currency</p>
              <div className="inline-flex overflow-hidden rounded-[5px] border border-[#64748b] bg-white text-[12px]">
                <span className="bg-[#e6e6f5] px-3 py-2 font-semibold text-[#212529]">Kwacha</span>
                <span className="px-3 py-2 text-[#5b6475]">US Dollar</span>
                <span className="px-3 py-2 text-[#5b6475]">KSh</span>
                <span className="px-3 py-2 text-[#5b6475]">Other</span>
              </div>
            </div>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {WAYS.map((w) => (
              <div key={w.title} className={`relative flex flex-col rounded-[10px] border p-5 ${w.recommended ? 'border-[#6662ff] bg-white' : 'border-[#3a4a75] bg-[#1c2a55]'}`}>
                {w.recommended ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-[#6662ff] px-3 py-1 text-[10px] font-bold text-white">Recommended</span>
                ) : null}
                <p className={`m-0 text-sm font-semibold ${w.recommended ? 'text-[#212529]' : 'text-white'}`}>{w.title}</p>
                <p className={`mt-4 m-0 font-hero text-[26px] font-bold ${w.recommended ? 'text-[#212529]' : 'text-white'}`}>{w.price}</p>
                <p className={`mt-1 text-[13px] ${w.recommended ? 'text-[#5b6475]' : 'text-[#cbd5e1]'}`}>{w.note}</p>
                <ul className="mt-4 flex-1 space-y-2 p-0">
                  {w.perks.map((p) => (
                    <li key={p} className={`list-none text-[13px] ${w.recommended ? 'text-[#212529]' : 'text-white'}`}><span className="mr-1 text-[#4ade80]">✓</span>{p}</li>
                  ))}
                </ul>
                <div className="mt-5">
                  <Link href="/checkout" className={w.primary ? `${BTN_BLUE} w-full` : `${BTN_OUTLINE} w-full border-white text-white hover:bg-white/10`}>{w.cta}</Link>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-[12px] text-[#cbd5e1]">
            Buying for someone else? Choose an option and send them the login. Speak to us in the currency you pick about that.
          </p>
        </div>
      </section>

      {/* Syllabus */}
      <section className="bg-white py-12">
        <div className={SECTION}>
          <h2 className="font-hero text-[24px] font-bold text-[#212529] md:text-[32px]">What you&apos;ll learn</h2>
          <p className="mt-2 max-w-3xl text-[14px] leading-6 text-[#5b6475]">
            Skills a real business needs. You&apos;ll apply every assignment to a real business—your own, a client&apos;s, or one you choose.
          </p>
          <h3 className="mt-8 font-hero text-[18px] font-bold text-[#212529]">One set of lessons. Three levels of assignments.</h3>
          <p className="mt-2 max-w-3xl text-[13px] leading-6 text-[#5b6475]">
            Every lesson is beginner friendly, and everyone watches the same lessons. Level 1 assignments are required. Levels 2 and 3 are ready when you are, so finish the free course first.
          </p>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {[
              ['Level 1: Beginner (required)', 'Easy, step-by-step assignments with ready-made templates.'],
              ['Level 2: Intermediate (optional)', 'More assignments to build your portfolio.'],
              ['Level 3: Advanced (optional)', 'The standard clients pay for.'],
            ].map(([t, d]) => (
              <div key={t} className="rounded-[6px] border border-[#e5e7eb] bg-white p-4">
                <p className="m-0 text-[13px] font-bold text-[#212529]">{t}</p>
                <p className="mt-1 text-[12px] text-[#5b6475]">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WEEKS.map((w) => (
              <div key={w.week} className="rounded-[8px] border border-[#e5e7eb] bg-white p-4">
                <p className="m-0 text-[12px] font-bold uppercase tracking-wide text-[#00a3ff]">{w.week}</p>
                <p className="mt-1 m-0 text-[14px] font-bold leading-snug text-[#212529]">{w.title}</p>
                <p className="mt-1 text-[12px] text-[#5b6475]">{w.desc}</p>
                <p className="mt-3 text-[12px] font-semibold text-[#212529]">{w.level}</p>
                <ol className="mt-1 space-y-1 pl-5 text-[12px] text-[#212529]">
                  {w.items.map((it, i) => <li key={i}>{i + 1}. {it}</li>)}
                </ol>
                <div className="mt-4 border-t border-[#e5e7eb] pt-3">
                  <p className="m-0 text-[12px] font-semibold text-[#6662ff]">10 Intermediate assignments</p>
                  <p className="mt-1 text-[12px] font-semibold text-[#6662ff]">10 Advanced assignments</p>
                </div>
                <p className="mt-3 text-[11px] text-[#5b6475]">{w.tools}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Outcome band */}
      <section className="bg-[#16243e] py-10">
        <div className={SECTION}>
          <h2 className="font-hero text-[20px] font-bold text-white">After Level 1 done, you will have:</h2>
          <div className="mt-5 grid gap-6 md:grid-cols-3">
            <div className="space-y-2">
              {['A brand look and a portfolio you can send to clients.', 'WhatsApp Business set up and ready to reply for you.', 'Upload your work to climb the leaderboard. Students who shine may be invited to join the SavvyPro talent network.'].map((t) => <p key={t} className="text-[13px] leading-6 text-[#d1d5db]"><span className="mr-1 text-[#4ade80]">✓</span>{t}</p>)}
            </div>
            <div className="space-y-2">
              {['A price list and professional profiles.', 'A real offer, real enquiries and a real sales conversation.'].map((t) => <p key={t} className="text-[13px] leading-6 text-[#d1d5db]"><span className="mr-1 text-[#4ade80]">✓</span>{t}</p>)}
            </div>
            <div className="space-y-2">
              {['AI business images and a professional headshot.', 'Reels with hooks, voiceover and captions, posted publicly.'].map((t) => <p key={t} className="text-[13px] leading-6 text-[#d1d5db]"><span className="mr-1 text-[#4ade80]">✓</span>{t}</p>)}
            </div>
          </div>
        </div>
      </section>

      {/* Find your next move */}
      <section className="bg-[#d9d9d9] py-16">
        <div className={`${SECTION} text-center`}>
          <h2 className="font-hero text-[28px] font-bold text-[#212529] md:text-[36px]">Find your next move.</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#5b6475]">You don&apos;t have to figure everything out before you get started. Tell us where you are, and we&apos;ll help you find your path.</p>
          <Link href="/choose-your-path" className="mt-6 inline-flex items-center justify-center rounded-[50px] bg-[#ff007a] px-8 py-3 text-[15px] font-semibold text-white no-underline">Get Started</Link>
        </div>
      </section>

      {/* WhatsApp support */}
      <section className="bg-white py-12 text-center">
        <div className={SECTION}>
          <h2 className="font-hero text-[24px] font-bold text-[#212529]">Still have a question?</h2>
          <p className="mx-auto mt-2 max-w-xl text-[14px] text-[#5b6475]">Ask us on WhatsApp before you join. Our nightshift replies to most questions straight away, day or night.</p>
          <a href="https://wa.me/260777228827" target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-[5px] bg-[#25d366] px-6 py-3 text-[14px] font-semibold text-white no-underline">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.1-1.3A10 10 0 1 0 12 2zm0 18.2a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3a8 8 0 1 1 6.8 3.7z" /></svg>
            WhatsApp us
          </a>
          <p className="mt-2 text-[13px] text-[#5b6475]">+260 777 228 827</p>
        </div>
      </section>
    </>
  )
}
