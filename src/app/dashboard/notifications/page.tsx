import { DashboardShell } from '@/app/dashboard/_components/DashboardShell'
import { NotificationsInbox } from '@/components/learning/NotificationsInbox'

export const metadata = { title: 'Notifications — Student dashboard' }

export default function NotificationsPage() {
  return (
    <DashboardShell active="Notifications">
      <NotificationsInbox />
    </DashboardShell>
  )
}
