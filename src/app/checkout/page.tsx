import Link from 'next/link'
import { getCourse, getBook, getProgram, getPrices } from '@/lib/content'
import { CheckoutPanel } from '@/components/commerce/CheckoutPanel'
import { PublicShell } from '@/components/site/PublicShell'
import { canonicalProductId } from '@/lib/product-aliases'
import { getCurrentUserId } from '@/lib/session'
import { dashboardHref, getProductOwnership } from '@/lib/ownership'

export const dynamic = 'force-dynamic'

type Query = { product_id?: string; product_type?: string; course?: string; book?: string }

type ResolvedItem = {
  id: number
  title: string
  slug?: string
  description?: string
  entityType: 'course' | 'book' | 'program'
}

/**
 * Checkout accepts the reference shape (?product_id=&product_type=) plus short
 * aliases. Legacy reference links use ids that were catalogued as courses even
 * when the surviving CMS record is a book (e.g. product 50150), so resolution
 * falls back across entity types before declaring the item missing. The amount
 * shown is read from `prices`; it is resolved again server-side at checkout.
 */
async function resolveItem(ref: string, requestedType: string): Promise<ResolvedItem | null> {
  if (!ref) return null
  const order: ('course' | 'book' | 'program')[] = requestedType === 'book'
    ? ['book', 'course', 'program']
    : requestedType === 'program'
      ? ['program', 'course', 'book']
      : ['course', 'book', 'program']

  for (const entityType of order) {
    if (entityType === 'course') {
      const c = await getCourse(ref)
      if (c) return { id: c.id, title: c.title, slug: c.slug, description: c.short_description, entityType }
    } else if (entityType === 'book') {
      const b = await getBook(ref)
      if (b) return { id: b.id, title: b.title, slug: b.slug, description: b.description, entityType }
    } else {
      const p = await getProgram(ref)
      if (p) return { id: Number(p.id), title: p.title, slug: p.slug, entityType: 'program' }
    }
  }
  return null
}

export default async function CheckoutPage({ searchParams }: { searchParams: Promise<Query> }) {
  const q = await searchParams
  const productType = q.product_type ?? (q.course ? 'course' : q.book ? 'book' : '')
  const ref = q.product_id ?? q.course ?? q.book ?? ''
  // Captured IDs with no surviving catalogue row resolve to a real equivalent.
  const item = await resolveItem(canonicalProductId(ref), productType)

  if (!item) {
    return (
      <PublicShell page="checkout">
        <div className="flex min-h-[calc(100vh-75px)] items-center justify-center bg-[#f8f8f8] px-4">
          <div className="mx-auto max-w-lg text-center">
            <h1 className="font-heading text-2xl font-bold text-[var(--color-text-on-light)]">We couldn&apos;t find that item</h1>
            <p className="mt-3 text-sm text-[#5b6475]">
              {ref
                ? <>Product <span className="font-mono font-semibold text-[#323362]">{ref}</span> is not in the catalogue yet. Choose another item below.</>
                : 'Choose a course or book to continue.'}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link href="/courses" className="text-sm text-[#0d6efd] no-underline hover:underline">Browse courses</Link>
              <Link href="/books" className="text-sm text-[#0d6efd] no-underline hover:underline">Browse books</Link>
            </div>
          </div>
        </div>
      </PublicShell>
    )
  }

  const uid = await getCurrentUserId()
  const ownership = await getProductOwnership(uid, item.entityType, item.id)
  if (ownership.owned) {
    return (
      <PublicShell page="checkout">
        <div className="flex min-h-[calc(100vh-75px)] items-center justify-center bg-[#f8f8f8] px-4">
          <div className="mx-auto max-w-lg rounded-[12px] border border-[var(--color-border)] bg-white p-8 text-center shadow-sm">
            <h1 className="font-heading text-2xl font-bold text-[var(--color-text-on-light)]">You already have access</h1>
            <p className="mt-3 text-sm leading-6 text-[#5b6475]">
              <span className="font-semibold">{item.title}</span> is already in your library. Continue from your dashboard instead of purchasing it again.
            </p>
            <Link href={dashboardHref(item.entityType)} className="mt-6 inline-flex rounded-full bg-[#00a3ff] px-7 py-3 text-sm font-semibold text-[#151515] no-underline hover:bg-[#6662ff] hover:text-white">
              Go to Dashboard
            </Link>
          </div>
        </div>
      </PublicShell>
    )
  }

  const displayTitle = item.slug === 'start-where-you-are-book' || item.id === 50150
    ? 'Start Where You Are - Free Ebook'
    : item.title
  const prices = (await getPrices(item.entityType, item.id)).map((p) => ({
    currency: p.currency, price: Number(p.price), priceType: p.price_type, interval: p.interval,
  }))
  const defaultPrice = prices.find((p) => p.price > 0) ?? prices[0]
  const amount = Number(defaultPrice?.price ?? 0)
  // A pay-what-you-want item is never "free" (its suggested amount may be 0).
  const free = defaultPrice?.priceType === 'PWYW'
    ? false
    : !defaultPrice || amount <= 0 || defaultPrice.priceType === 'FREE'

  return (
    <PublicShell page="checkout">
      <CheckoutPanel
        entityType={item.entityType}
        entityId={item.id}
        prices={prices}
        title={displayTitle}
        description={item.description}
        free={free}
      />
    </PublicShell>
  )
}
