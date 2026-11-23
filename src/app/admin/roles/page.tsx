import { RolesManager } from '@/components/admin/RolesManager'

export const metadata = { title: 'Roles & permissions — Admin' }

export default function RolesPage() {
  return (
    <div>
      <h2 className="font-heading font-bold text-2xl text-text-primary mb-1">Roles & permissions</h2>
      <p className="text-text-secondary text-sm mb-6">
        Configure granular backend permissions. Changes take effect on the next request.
      </p>
      <RolesManager />
    </div>
  )
}
