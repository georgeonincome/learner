import { NotificationsManager } from '@/components/admin/NotificationsManager'

export const metadata = { title: 'Notifications — Admin' }
export const dynamic = 'force-dynamic'

export default function NotificationsPage() {
  return (
    <div>
      <h2 className="font-heading font-bold text-2xl text-text-primary mb-1">Notifications</h2>
      <p className="text-text-secondary text-sm mb-6">Send broadcasts, publish announcements and manage email/in-app templates.</p>
      <NotificationsManager />
    </div>
  )
}
