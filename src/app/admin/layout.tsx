import Link from 'next/link'
import { getAdminIdentity } from '@/lib/admin-guard'
import { getSessionUser } from '@/lib/session'
import { AdminShell } from '@/components/admin/AdminShell'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const identity = await getAdminIdentity()

  if (!identity) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f6fa] px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">🔒</div>
          <h1 className="mt-4 font-heading text-xl font-bold text-slate-900">Access denied</h1>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            You need an administrator or instructor account to open the console.
          </p>
          <Link href="/login" className="mt-6 inline-flex rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-slate-700">
            Sign in →
          </Link>
        </div>
      </div>
    )
  }

  const session = await getSessionUser()
  return (
    <AdminShell identity={{ uid: identity.uid, role: identity.role, email: session?.email || undefined }}>
      {children}
    </AdminShell>
  )
}
