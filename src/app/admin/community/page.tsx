import { CmsManager } from '@/components/admin/CmsManager'
import { AdminPricesPanel } from '@/components/admin/AdminPricesPanel'
import { AdminCommunityMembers } from '@/components/admin/AdminCommunityMembers'

export const dynamic = 'force-dynamic'

/** Manage community spaces (groups) and their members through DB-backed APIs. */
export default function AdminCommunityPage() {
  return (
    <div>
      <CmsManager entity="community_spaces" title="Communities & groups" />
      <AdminPricesPanel entityType="community" />
      <AdminCommunityMembers />
    </div>
  )
}
