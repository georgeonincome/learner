import { pageMeta } from '@/lib/page-metadata'
import { TemplatePage } from '@/components/templates/TemplatePage'
import { buildMetadata } from '@/lib/seo'
import { DbCatalogSection } from '@/components/catalog/DbCatalogSection'

export const revalidate = 3600

export async function generateMetadata() {
  return pageMeta('courses')
}

export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q, page } = await searchParams
  return (
    <>
      <TemplatePage slug="courses" />
      <DbCatalogSection type="course" search={q ?? ''} page={Math.max(1, Number(page) || 1)} />
    </>
  )
}
