import Link from 'next/link'
import { SiteHeaderServer } from '@/components/layout/SiteHeaderServer'
import { Footer } from '@/components/layout/Footer'
import brand from '@/content/brand.json'
import homeData from '@/content/home.json'
import coursesData from '@/content/courses.json'
import booksData from '@/content/books.json'
import blogData from '@/content/blog.json'
import { loadPageBlocks } from '@/lib/pageblocks/load'
import { PageBlocks } from '@/components/pageblocks/PageBlocks'
import { CONTAINER } from '@/lib/layout'

/**
 * SavvyPro templates. Geometry and copy follow the captured reference
 * (docs/VISUAL_SPECIFICATION.md): hero 100px + #090e21 image, #d9d9d9 bands,
 * white 10px-radius cards, #101b2f dark sections, #00a3ff / #ff007a buttons.
 */

const SECTION = CONTAINER
// `.container` is unlayered and wins over layered `max-w-*` utilities, so narrow
// fallback sections must NOT combine SECTION with max-w-3xl/max-w-xl.
const NARROW = 'mx-auto w-full max-w-3xl px-4'
const NARROWER = 'mx-auto w-full max-w-xl px-4'
const H1 = 'font-hero text-[28px] leading-tight font-bold text-[var(--color-text-primary)] md:text-[50px]'
const H2 = 'font-heading text-[24px] leading-tight font-bold text-[var(--color-text-primary)] md:text-[36px]'
const BODY = 'text-sm leading-7 text-[var(--color-text-secondary)] md:text-base'
const BTN = 'no-underline inline-flex items-center justify-center rounded-[5px] bg-[#00a3ff] px-5 py-2.5 text-sm font-semibold text-[#151515] transition-colors hover:bg-[#3b3b3b] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6662ff]'
const BTN_CTA = 'no-underline inline-flex items-center justify-center rounded-[50px] bg-[#ff007a] px-8 py-3 text-base font-semibold text-white transition-colors hover:bg-[#3b3b3b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6662ff]'
const BTN_ALT = 'no-underline inline-flex items-center justify-center rounded-[5px] border border-[#64748b] bg-transparent px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10'
const CARD = 'rounded-[10px] bg-white p-5 text-[#212529]'
const EYEBROW = 'text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-text-primary)]'

type Course = { id: number; slug: string; title: string; category: string; description: string; price: number; currency: string; is_free: boolean; thumbnail: string }
type Book = { id: number; slug: string; title: string; author: string; description: string; format: string; price: number; currency: string; is_free: boolean; cover_image: string }
type Post = { slug: string; title: string; excerpt: string; category: string; publishedAt: string; coverImage: string }

const courses = (coursesData as { courses: Course[] }).courses ?? []
const books = (booksData as { books: Book[] }).books ?? []
const posts = (blogData as { posts: Post[] }).posts ?? []
const home = homeData as {
  nav: { label: string; href: string }[]
  hero: { eyebrow: string; headline: string; sub: string; stats: { value: string; label: string }[]; ctas: { label: string; href: string; variant: string }[] }
  pathPicker: { heading: string; paths: { id: number; title: string; button: string; href: string; sub: string }[] }
  account: { heading: string; text: string; loginLabel: string; loginHref: string; altHeading: string; altText: string; altLabel: string; altHref: string }
  testimonials: { eyebrow: string; heading: string; sub: string; items: { name: string; role: string; segment: string; quote: string; result: string; image: string }[] }
  pillars: { eyebrow: string; sub: string; items: { title: string; sub: string; desc?: string }[]; cta: { label: string; href: string } }
}

function money(amount: number, currency: string) {
  return amount <= 0 ? 'Free' : `${currency} ${amount.toFixed(2)}`
}

function renderHeadline(title: string) {
  // Reference H1: "Build the Skills and Digital Systems to Grow Your Business."
  // "Digital Systems" is #00a3ff, the trailing period is #df1488.
  const idx = title.indexOf('Digital Systems')
  if (idx === -1) return title
  const before = title.slice(0, idx)
  const mid = title.slice(idx, idx + 'Digital Systems'.length)
  const after = title.slice(idx + 'Digital Systems'.length)
  let tail: React.ReactNode = after
  if (after.startsWith('.')) {
    tail = (<><span className="text-[#df1488]">.</span>{after.slice(1)}</>)
  }
  return (<><span className="text-[#f8f7f7]">{before}</span><span className="text-[#00a3ff]">{mid}</span><span className="text-[#f8f7f7]">{tail}</span></>)
}

function Hero({ eyebrow, title, text, primary, secondary }: {
  eyebrow: string; title: string; text: string; primary?: { label: string; href: string }; secondary?: { label: string; href: string }
}) {
  return (
    <section className="border-b border-[var(--color-border)] bg-[var(--color-bg-hero)] py-16 md:py-24">
      <div className={SECTION}>
        <p className={`${EYEBROW} mb-3`}>{eyebrow}</p>
        <h1 className={`${H1} max-w-3xl`}>{title}</h1>
        <p className={`${BODY} mt-5 max-w-2xl`}>{text}</p>
        {primary || secondary ? (
          <div className="mt-8 flex flex-wrap gap-3">
            {primary ? <Link className={BTN} href={primary.href}>{primary.label}</Link> : null}
            {secondary ? <Link className={BTN_ALT} href={secondary.href}>{secondary.label}</Link> : null}
          </div>
        ) : null}
      </div>
    </section>
  )
}

function CardGrid({ title, items }: { title: string; items: { title: string; text: string; meta: string; href: string; image: string; price: string }[] }) {
  return (
    <section className="bg-[#d9d9d9] py-10 md:py-[50px]">
      <div className={SECTION}>
        <h2 className={`${H2} mb-8`}>{title}</h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((item) => (
            <Link key={item.href} href={item.href} className="no-underline">
              <article className={`${CARD} h-full transition-colors hover:border-[#6662ff]`}>
                <img src={item.image} alt="" className="mb-4 aspect-video w-full rounded-lg object-cover" loading="lazy" />
                <p className="text-xs font-medium uppercase tracking-wide text-[#5b6475]">{item.meta}</p>
                <h3 className="mt-1 font-heading text-base font-bold text-[#212529]">{item.title}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-[#5b6475]">{item.text}</p>
                <p className="mt-4 text-sm font-semibold text-[#212529]">{item.price}</p>
              </article>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function HomeTemplate() {
  const h = home.hero
  return (
    <>
      {/* Hero — reference: 100px padding, #090e21 + hero image, H1 50/40/28, sub 25px */}
      <section className="bg-[#090e21] bg-cover bg-center py-10 md:py-[100px]" style={{ backgroundImage: 'url(/assets/hero.png)' }}>
        <div className={CONTAINER}>
          <div className="max-w-3xl">
            <h1 className="font-hero text-[28px] font-bold leading-tight text-white md:text-[50px]">{renderHeadline(h.headline)}</h1>
            <p className="mb-7 mt-5 text-base leading-7 text-[#d1d5db] md:text-[25px] md:leading-[48px]">{h.sub}</p>
            <dl className="mb-8 flex max-w-2xl flex-wrap gap-x-8 gap-y-2">
              {h.stats.map((s) => (
                <div key={s.label} className="flex items-baseline gap-1">
                  <dt className="font-hero text-[13px] font-bold text-white">{s.value}</dt>
                  <dd className="text-[12px] text-[#d1d5db]">{s.label}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-2 flex flex-wrap gap-3">
              {h.ctas.map((c) => (
                <Link key={c.label} href={c.href} className={c.variant === 'magenta' ? BTN_ALT : BTN}>{c.label}</Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Path picker heading — reference section 2: #d9d9d9, H1 only */}
      <section className="bg-[#d9d9d9] pt-10 md:pt-[50px]">
        <div className={SECTION}>
          <h2 className="font-hero text-[40px] font-bold text-[#212529] md:text-[53px]">{home.pathPicker.heading}</h2>
        </div>
      </section>

      {/* Path cards — reference section 3: #d9d9d9 pb-50, white 10px cards marginTop 10 */}
      <section className="bg-[#d9d9d9] pb-[50px]">
        <div className={SECTION}>
          <div className="grid items-stretch gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {home.pathPicker.paths.map((p) => (
              <article key={p.id} className={`${CARD} flex h-full flex-col`}>
                <h3 className="font-heading text-base font-bold text-[#212529]">{p.title}</h3>
                <p className="mt-2 flex-1 text-sm text-[#5b6475]">{p.sub}</p>
                <Link className="mt-5 inline-flex items-center justify-center rounded-[5px] bg-[#00a3ff] px-4 py-2 text-sm font-semibold text-[#151515] no-underline hover:bg-[#3b3b3b] hover:text-white" href={p.href}>
                  {p.button}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Account strip — reference: 2 columns, Login Here / Chat with us */}
      <section className="bg-[#d9d9d9] py-5 md:py-[20px]">
        <div className={SECTION}>
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="font-hero text-lg font-bold text-[#212529]">{home.account.heading}</h3>
              <p className="mt-1 text-sm text-[#5b6475]">{home.account.text}</p>
              <Link href={home.account.loginHref} className="mt-2 inline-block font-heading text-base font-bold text-[#212529] underline">{home.account.loginLabel}</Link>
            </div>
            <div>
              <h3 className="font-hero text-lg font-bold text-[#212529]">{home.account.altHeading}</h3>
              <p className="mt-1 text-sm text-[#5b6475]">{home.account.altText}</p>
              <Link href={home.account.altHref} className="mt-2 inline-block font-heading text-base font-bold text-[#212529] underline">{home.account.altLabel}</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials — reference section 5: #ffffff 20px/30px, white 5px card + #16243e result panel */}
      <section className="bg-white py-5 md:py-[30px]">
        <div className={SECTION}>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#212529]">{home.testimonials.eyebrow}</p>
          <h2 className="mt-2 font-hero text-[28px] font-bold text-[#212529] md:text-[40px]">{home.testimonials.heading}</h2>
          <p className="mt-2 text-sm text-[#5b6475] md:text-base">{home.testimonials.sub}</p>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {home.testimonials.items.map((t) => (
              <article key={t.name} className="rounded-[5px] bg-white p-5 text-[#212529] shadow-sm ring-1 ring-[#e5e7eb]">
                <div className="flex gap-4">
                  <img src={t.image} alt={t.name} className="h-16 w-16 shrink-0 rounded-full object-cover" loading="lazy" />
                  <div className="min-w-0 flex-1 text-left">
                    <p className="text-sm font-semibold text-[#212529]">{t.name}</p>
                    <p className="text-xs text-[#5b6475]">{t.role}</p>
                    <p className="mt-1 text-xs font-medium uppercase tracking-wide text-[#5b6475]">{t.segment}</p>
                    <p className="mt-2 text-sm leading-6 text-[#212529]">“{t.quote}”</p>
                  </div>
                </div>
                <div className="mt-5 rounded-[5px] bg-[#16243e] p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#d1d5db]">The Result</p>
                  <p className="mt-1 text-sm leading-6 text-white">{t.result}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Pillars — reference: left headline column, three dark cards on the right */}
      <section className="bg-[#101b2f] py-10 md:py-[30px]">
        <div className={`${SECTION} grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] md:items-center`}>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#00a3ff]">{home.pillars.eyebrow}</p>
            <h2 className="mt-2 font-hero text-[28px] font-bold leading-tight text-white md:text-[36px]">{home.pillars.sub}</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {home.pillars.items.map((p) => (
              <div key={p.title} className="rounded-[10px] bg-[#110011] p-5 text-white">
                <h3 className="font-heading text-base font-bold text-[#00a3ff]">{p.title}</h3>
                <p className="mt-1 text-sm font-medium text-white">{p.sub}</p>
                {p.desc ? <p className="mt-3 text-[13px] leading-6 text-[#d1d5db]">{p.desc}</p> : null}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Find My Path band — reference: heading, subtitle and centred CTA */}
      <section className="bg-[#d9d9d9] py-16 md:py-[100px]">
        <div className={`${SECTION} text-center`}>
          <h2 className="font-hero text-[28px] font-bold text-[#212529] md:text-[36px]">Find your next move.</h2>
          <p className="mx-auto mt-4 max-w-xl text-sm text-[#5b6475] md:text-base">
            You don&apos;t have to figure everything out before you get started. Tell us where you are, and we&apos;ll help you find your path.
          </p>
          <div className="mt-8 flex justify-center">
            <Link href={home.pillars.cta.href} className={BTN_CTA}>Find My Path</Link>
          </div>
        </div>
      </section>

      {/* Home-only dark band above the global footer */}
      <section className="bg-[#16243e] py-8 text-white">
        <div className={SECTION}>
          <h3 className="font-heading text-lg font-bold">SavvyPro</h3>
          <p className="mt-1 text-sm text-[#d1d5db]">Learn. Get Guidance. Get Hands-On Help.</p>
          <p className="mt-1 text-sm text-[#d1d5db]">For people building what&apos;s next.</p>
          <p className="mt-3 text-sm text-[#d1d5db]">
            Already have an account? <Link href="/signin" className="text-white underline">Log in</Link>
            <br />
            Something else? <Link href="/contact-us" className="text-white underline">Contact us</Link>
          </p>
        </div>
      </section>
    </>
  )
}

function CatalogTemplate() {
  return (
    <>
      <Hero eyebrow="Catalog" title="All products" text="Browse the full library and pick the next skill you want to learn." />
      <section className="py-12 md:py-16">
        <div className={SECTION}>
          <form role="search" className="mb-8 flex flex-wrap gap-3" action="/courses">
            <label htmlFor="catalog-search" className="sr-only">Search courses</label>
            <input id="catalog-search" name="q" type="search" placeholder="Search courses"
              className="min-w-64 flex-1 rounded-lg border border-[var(--color-border)] bg-white px-4 py-3 text-sm text-[#212529]" />
            <button type="submit" className={BTN}>Search</button>
          </form>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {courses.slice(0, 12).map((c) => (
              <Link key={c.id} href={`/course-detail/${c.slug}/${c.id}`} className="no-underline">
                <article className={`${CARD} h-full hover:border-[#6662ff]`}>
                  <img src={c.thumbnail || '/placeholder.svg'} alt="" className="mb-4 aspect-video w-full rounded-lg object-cover" loading="lazy" />
                  <p className="text-xs uppercase tracking-wide text-[#5b6475]">{c.category}</p>
                  <h2 className="mt-1 font-heading text-base font-bold text-[#212529]">{c.title}</h2>
                  <p className="mt-2 line-clamp-2 text-sm text-[#5b6475]">{c.description}</p>
                  <p className="mt-4 font-semibold text-[#212529]">{money(c.price, c.currency)}</p>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

function BooksTemplate() {
  return (
    <>
      <Hero eyebrow="Books" title="Books and guides" text="Free and paid titles you can read online or download to your library." />
      <section className="bg-[#d9d9d9] py-12 md:py-[50px]">
        <div className={SECTION}>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {books.slice(0, 6).map((b) => (
              <Link key={b.id} href={`/student/books/${b.slug}/read`} className="no-underline">
                <article className={`${CARD} h-full hover:border-[#6662ff]`}>
                  <img src={b.cover_image || '/placeholder.svg'} alt="" className="mb-4 aspect-[3/4] w-full rounded-lg object-cover" loading="lazy" />
                  <p className="text-xs uppercase tracking-wide text-[#5b6475]">{b.format}</p>
                  <h2 className="mt-1 font-heading text-base font-bold text-[#212529]">{b.title}</h2>
                  <p className="mt-2 line-clamp-2 text-sm text-[#5b6475]">{b.description}</p>
                  <p className="mt-4 font-semibold text-[#212529]">{money(b.price, b.currency)}</p>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

function BlogTemplate() {
  return (
    <>
      {/* Reference blog.html: #fafafa hero, "Our Blog" 20/700 #3040C4,
          H1 40/800 #1B164F, intro 19px #606060; then #f4f4f4 grid. */}
      <section className="bg-[#fafafa] px-0 pb-[50px] pt-[100px]">
        <div className={SECTION}>
          <p className="mb-2 text-xl font-bold leading-[1.2] text-[#3040C4]">Our Blog</p>
          <h1 className="mb-5 text-[30px] font-extrabold leading-[1.2] text-[#1B164F] md:text-[40px]">
            Resources for makers and creatives to learn, sell and grow
          </h1>
          <p className="mb-5 max-w-[90%] text-[19px] leading-[1.6] text-[#606060]">
            Learn how to grow and scale your online course business using our online course platform.
          </p>
        </div>
      </section>
      <section className="bg-[#f4f4f4] py-[30px] md:py-[50px]">
        <div className={SECTION}>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.slice(0, 12).map((p) => (
              <Link key={p.slug} href={`/blog/${p.slug}`} className="no-underline">
                <article className={`${CARD} h-full hover:border-[#6662ff]`}>
                  <img src={p.coverImage || '/placeholder.svg'} alt="" className="mb-4 aspect-video w-full rounded-lg object-cover" loading="lazy" />
                  <p className="text-xs uppercase tracking-wide text-[#5b6475]">{p.category} · {p.publishedAt}</p>
                  <h2 className="mt-2 font-heading text-lg font-bold text-[#212529]">{p.title}</h2>
                  <p className="mt-2 text-sm text-[#5b6475]">{p.excerpt}</p>
                </article>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

function LegalTemplate({ title }: { title: string }) {
  return (
    <>
      <Hero eyebrow="Information" title={title} text="Clear terms for using this site and its learning materials." />
      <section className="py-12 md:py-16">
        <div className={`${NARROW} space-y-8`}>
          {['Overview', 'Your use of this site', 'Payments and refunds', 'Contact'].map((heading) => (
            <div key={heading}>
              <h2 className="mb-2 font-heading text-lg font-bold text-[var(--color-text-primary)]">{heading}</h2>
              <p className={BODY}>
                This page is an editable placeholder. Replace it with the final {title.toLowerCase()} in the CMS before launch.
              </p>
            </div>
          ))}
        </div>
      </section>
    </>
  )
}

function PathTemplate({ title }: { title: string }) {
  return (
    <>
      <Hero eyebrow="Learning path" title={title} text="A clear sequence of lessons and actions so you always know what comes next." primary={{ label: 'Browse courses', href: '/courses' }} />
      <section className="py-14 md:py-20">
        <div className={SECTION}>
          <h2 className={`${H2} mb-8`}>How this path works</h2>
          <ol className="m-0 grid list-none gap-5 p-0 md:grid-cols-3">
            {['Learn the foundations', 'Practise with a real project', 'Apply it to your own work'].map((s, i) => (
              <li key={s} className={CARD}>
                <p className="font-heading text-3xl font-bold text-[#6662ff]">0{i + 1}</p>
                <h3 className="mt-2 font-heading text-lg font-bold text-[#212529]">{s}</h3>
                <p className="mt-2 text-sm text-[#5b6475]">Work at your own pace and revisit any lesson when you need to.</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  )
}

function LeadTemplate({ title }: { title: string }) {
  return (
    <>
      <Hero eyebrow="Free resource" title={title} text="Get a practical guide delivered straight to your inbox." />
      <section className="py-14 md:py-20">
        <div className={NARROWER}>
          <form action="/api/leads/claim" method="post" className={CARD}>
            <label htmlFor="lead-email" className="mb-2 block text-sm font-medium text-[#212529]">Email address</label>
            <input id="lead-email" name="email" type="email" required className="mb-4 w-full rounded-lg border border-[var(--color-border)] bg-white px-4 py-3 text-sm text-[#212529]" />
            <input name="slug" type="hidden" value={title.toLowerCase().replace(/[^a-z0-9]+/g, '-')} />
            <button type="submit" className={BTN}>Send me the guide</button>
          </form>
        </div>
      </section>
    </>
  )
}

function GenericTemplate({ title }: { title: string }) {
  return (
    <>
      <Hero eyebrow={brand.name} title={title} text={brand.description} />
      <section className="py-14 md:py-20">
        <div className={NARROW}>
          <p className={BODY}>
            SavvyPro — courses, books and coaching that help you learn a skill and apply it
            in your own work.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className={BTN} href="/courses">Browse courses</Link>
            <Link className={BTN_ALT} href="/dashboard">Go to dashboard</Link>
          </div>
        </div>
      </section>
    </>
  )
}

function templateFor(slug: string, hint?: string): React.ReactNode {
  const h = (hint || '').toLowerCase()
  const s = slug.toLowerCase()
  if (h === 'home' || s === 'home' || s === '') return <HomeTemplate />
  if (['catalog', 'courses', 'all-products', 'mini-courses', 'free'].includes(h) || ['courses', 'all-products', 'mini-courses', 'free'].includes(s)) return <CatalogTemplate />
  if (h === 'books' || s === 'books' || s === 'ebooks') return <BooksTemplate />
  if (h.startsWith('blog') || s.startsWith('blog')) return <BlogTemplate />
  if (['legal', 'page'].includes(h) || /privacy|terms|refund|policy/.test(s)) return <LegalTemplate title={slug.replace(/-/g, ' ')} />
  if (h === 'path-landing' || s.startsWith('path-landing') || s.startsWith('learn-') || s === 'build-your-expert-business' || s === 'grow-my-business' || s === 'business-solutions') return <PathTemplate title={slug.replace(/-/g, ' ')} />
  if (h === 'lead-magnet' || /book$|pdf|download|freebies|win-a-book|signup/.test(s)) return <LeadTemplate title={slug.replace(/-/g, ' ')} />
  return <GenericTemplate title={slug.replace(/-/g, ' ')} />
}

/**
 * Server wrapper used by every public route.
 *
 * The captured reference page trees already contain the site footer (the global
 * footer section `32766ef1-…` is present in 66 captures; the home page carries
 * its own three footer sections). Rendering the shared <Footer /> on top of a
 * captured tree therefore duplicated it, so it is only used for routes that
 * have no captured record and fall back to a template.
 */
export function TemplatePage({ slug, hint, children }: { slug: string; hint?: string; children?: React.ReactNode }) {
  // Captured reference page tree takes precedence: structure, copy, imagery and
  // per-device geometry all come from the original builder data. The homepage
  // capture (207 nodes) is intact, so render it rather than a hand-built
  // approximation — this restores the exact hero, path picker, testimonial
  // cards, service pillars, CTA band and three-section footer.
  const record = loadPageBlocks(slug)
  return (
    <>
      <SiteHeaderServer />
      {/* Full-width light backdrop: many captured Sections have no background
          of their own, so a dark body made them read as a narrow bright island. */}
      <main id="__next-content" data-page={slug} className="min-h-screen bg-white">
        {children ?? (record ? <PageBlocks page={record} /> : templateFor(slug, hint))}
      </main>
      {record && !children ? null : <Footer />}
    </>
  )
}
