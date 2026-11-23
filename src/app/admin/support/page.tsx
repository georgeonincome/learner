import { SupportManager } from '@/components/admin/SupportManager'

export const metadata = { title: 'Support — Admin' }
export const dynamic = 'force-dynamic'

export default function SupportPage() {
  return (
    <div>
      <h2 className="font-heading font-bold text-2xl text-text-primary mb-1">Support requests</h2>
      <p className="text-text-secondary text-sm mb-6">Triage and respond to learner support requests.</p>
      <SupportManager />
    </div>
  )
}
