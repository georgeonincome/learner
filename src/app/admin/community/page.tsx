import { CmsManager } from '@/components/admin/CmsManager'
import { AdminPricesPanel } from '@/components/admin/AdminPricesPanel'
import { AdminCommunityMembers } from '@/components/admin/AdminCommunityMembers'
import { AdminCommunityModeration } from '@/components/admin/AdminCommunityModeration'

export const dynamic = 'force-dynamic'

/** Manage community spaces (groups), members and the moderation queue. */
export default function AdminCommunityPage() {
  return (
    <div>
      <CmsManager entity="community_spaces" title="Communities & groups" />
      <AdminPricesPanel entityType="community" />
      <AdminCommunityMembers />
      <AdminCommunityModeration />
    </div>
  )
}
