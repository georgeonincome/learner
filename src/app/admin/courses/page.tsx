import { CmsManager } from '@/components/admin/CmsManager'
import { CurriculumEditor } from '@/components/admin/CurriculumEditor'
import { AdminPricesPanel } from '@/components/admin/AdminPricesPanel'
import { MediaLibrary } from '@/components/admin/MediaLibrary'

export const dynamic = 'force-dynamic'

export default function AdminCoursesPage() {
  return (
    <div>
      <CmsManager entity="courses" title="Courses" />
      <AdminPricesPanel entityType="course" />
      <CurriculumEditor />
      <MediaLibrary />
    </div>
  )
}
