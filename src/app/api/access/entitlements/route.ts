import { NextResponse } from 'next/server'
import { getCurrentUserId } from '@/lib/session'
import { listEntitlements } from '@/lib/entitlements'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** The authenticated user's active entitlements. */
export async function GET() {
  const uid = await getCurrentUserId()
  if (!uid) return NextResponse.json({ error: 'Authentication required' }, { status: 401 })
  return NextResponse.json({ items: await listEntitlements(uid) })
}
