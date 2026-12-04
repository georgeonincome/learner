import { EmailLogManager } from '@/components/admin/EmailLogManager'

export const metadata = { title: 'Email — Admin' }
export const dynamic = 'force-dynamic'

export default function EmailsPage() {
  return (
    <div>
      <h2 className="font-heading font-bold text-2xl text-text-primary mb-1">Email</h2>
      <p className="text-text-secondary text-sm mb-6">Delivery status, the outbox log, and a test-send to verify your mail configuration.</p>
      <EmailLogManager />
    </div>
  )
}