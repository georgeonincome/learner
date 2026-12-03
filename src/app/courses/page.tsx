import type { Metadata } from 'next'
import { listMarketplaceCourses } from '@/lib/content'
import { Marketplace } from '@/components/commerce/Marketplace'
import { PublicShell } from '@/components/site/PublicShell'
import { pageMeta } from '@/lib/page-metadata'
import '@/styles/marketplace.css'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('courses')
}

export default async function CoursesPage() {
  const courses = await listMarketplaceCourses()
  return (
    <PublicShell page="courses">
      <Marketplace courses={courses} title="Courses" />
    </PublicShell>
  )
}