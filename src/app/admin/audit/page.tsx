import { query } from '@/lib/turso'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS } from '@/lib/rbac'

export const metadata = { title: 'Audit log — Admin' }
export const dynamic = 'force-dynamic'

interface AuditRow {
  id: number; actor: string; action: string; entity_type: string; entity_id: string; diff: string; ip: string; created_at: string
}

export default async function AuditPage() {
  const admin = await requireAdminPermission(PERMISSIONS.AUDIT_VIEW)
  let rows: AuditRow[] = []
  if (admin) {
    try {
      rows = await query<AuditRow>('SELECT id, actor, action, entity_type, entity_id, diff, ip, created_at FROM audit_log ORDER BY id DESC LIMIT 200')
    } catch { rows = [] }
  }
  return (
    <div>
      <h2 className="font-heading font-bold text-2xl text-text-primary mb-1">Audit log</h2>
      <p className="text-text-secondary text-sm mb-6">Every administrative action affecting users, content or entitlements.</p>
      <div className="overflow-x-auto rounded-xl border border-border-card">
        <table className="w-full text-sm text-left">
          <thead className="bg-surface text-text-muted text-xs uppercase">
            <tr><th className="p-3">When</th><th>Actor</th><th>Action</th><th>Entity</th><th>Details</th></tr>
          </thead>
          <tbody className="text-text-secondary">
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border-card">
                <td className="p-3 whitespace-nowrap">{r.created_at}</td>
                <td className="font-mono text-xs">{r.actor.slice(0, 14)}</td>
                <td className="text-primary">{r.action}</td>
                <td>{r.entity_type}</td>
                <td className="font-mono text-xs max-w-[320px] truncate">{r.diff}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length ? <p className="p-5 text-sm text-text-muted">No audit entries yet.</p> : null}
      </div>
    </div>
  )
}
