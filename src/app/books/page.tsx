import { PublicShell } from '@/components/site/PublicShell'
import { CatalogGrid } from '@/components/site/CatalogGrid'
import { Breadcrumbs } from '@/components/site/marketing'
import { pageMeta } from '@/lib/page-metadata'
import { buildMetadata } from '@/lib/seo'
import type { Metadata } from 'next'

export const revalidate = 3600
export async function generateMetadata({ searchParams }: { searchParams: Promise<{ ref?: string }> }): Promise<Metadata> {
  const { ref } = await searchParams
  if (ref === 'stripe-payment') {
    return buildMetadata({
      title: 'Books — secure payment',
      description: 'Complete your book purchase securely on SavvyPro and unlock your library instantly.',
      path: '/books?ref=stripe-payment',
    })
  }
  return pageMeta('books')
}

export default async function BooksPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q, page } = await searchParams
  const search = (q ?? '').trim()
  const current = Math.max(1, Number(page) || 1)
  return (
    <PublicShell page="books">
      <section className="bg-[var(--color-bg-surface)] bg-cover bg-center py-[60px] md:py-[80px]" style={{ backgroundImage: 'url(/assets/hero.png)' }}>
        <div className="mx-auto w-full max-w-[1400px] px-[22px]">
          <h1 className="font-hero text-[30px] font-bold text-white md:text-[50px]">Books</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--color-border)] md:text-base">
            Free and paid guides you can read online, listen to, or add to your library.
          </p>
        </div>
      </section>
      <div className="mx-auto w-full max-w-[1400px] px-[22px]">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Books' }]} />
      </div>
      <CatalogGrid kind="book" search={search} page={current} />
    </PublicShell>
  )
}
