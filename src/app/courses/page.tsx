import { PublicShell } from '@/components/site/PublicShell'
import { CatalogGrid } from '@/components/site/CatalogGrid'
import { Breadcrumbs } from '@/components/site/marketing'
import { pageMeta } from '@/lib/page-metadata'
import type { Metadata } from 'next'

export const revalidate = 3600
export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('courses')
}

export default async function CoursesPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { q, page } = await searchParams
  const search = (q ?? '').trim()
  const current = Math.max(1, Number(page) || 1)
  return (
    <PublicShell page="courses">
      <section className="bg-[var(--color-bg-surface)] bg-cover bg-center py-[60px] md:py-[80px]" style={{ backgroundImage: 'url(/assets/hero.png)' }}>
        <div className="mx-auto w-full max-w-[1400px] px-[22px]">
          <h1 className="font-hero text-[30px] font-bold text-white md:text-[50px]">Courses</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--color-border)] md:text-base">
            Practical, hands-on training in digital skills, marketing and business systems — learn at your own pace.
          </p>
        </div>
      </section>
      <div className="mx-auto w-full max-w-[1400px] px-[22px]">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Courses' }]} />
      </div>
      <CatalogGrid kind="course" search={search} page={current} />
    </PublicShell>
  )
}
