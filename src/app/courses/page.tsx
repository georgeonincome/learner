import type { Metadata } from 'next'
import { listMarketplaceCourses } from '@/lib/content'
import { getCurrentUserId } from '@/lib/session'
import { listOwnedIds } from '@/lib/ownership'
import { CourseCatalog } from '@/components/commerce/CourseCatalog'
import { PublicShell } from '@/components/site/PublicShell'
import { pageMeta } from '@/lib/page-metadata'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  return pageMeta('courses')
}

export default async function CoursesPage() {
  const [courses, uid] = await Promise.all([listMarketplaceCourses(), getCurrentUserId()])
  const ownedIds = uid ? await listOwnedIds(uid, 'course', courses.map((c) => c.id)) : []
  return (
    <PublicShell page="courses">
      <CourseCatalog courses={courses} ownedIds={ownedIds} />
    </PublicShell>
  )
}
