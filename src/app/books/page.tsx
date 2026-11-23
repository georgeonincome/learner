import { pageMeta } from '@/lib/page-metadata'
import { TemplatePage } from '@/components/templates/TemplatePage'
import { buildMetadata } from '@/lib/seo'
import { DbCatalogSection } from '@/components/catalog/DbCatalogSection'

export const revalidate = 3600

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ ref?: string }> }) {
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

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q, page } = await searchParams
  return (
    <>
      <TemplatePage slug="books" />
      <DbCatalogSection type="book" search={q ?? ''} page={Math.max(1, Number(page) || 1)} />
    </>
  )
}
