import type { Metadata } from 'next'
import { listMarketplaceCourses } from '@/lib/content'
import { CourseCatalog } from '@/components/commerce/CourseCatalog'
import { PublicShell } from '@/components/site/PublicShell'
import { pageMeta } from '@/lib/page-metadata'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('courses')
}

export default async function CoursesPage() {
  const courses = await listMarketplaceCourses()
  return (
    <PublicShell page="courses">
      <CourseCatalog courses={courses} />
    </PublicShell>
  )
}
