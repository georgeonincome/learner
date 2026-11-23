import { AssignmentInbox } from '@/components/admin/AssignmentInbox'

export const metadata = { title: 'Assignment inbox — Admin' }
export const dynamic = 'force-dynamic'

export default function AssignmentsPage() {
  return (
    <div>
      <h2 className="font-heading font-bold text-2xl text-text-primary mb-1">Assignment inbox</h2>
      <p className="text-text-secondary text-sm mb-6">Review submissions, grade them and release feedback to learners.</p>
      <AssignmentInbox />
    </div>
  )
}
