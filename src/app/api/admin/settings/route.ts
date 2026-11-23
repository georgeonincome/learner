import { NextResponse } from 'next/server'
import { z } from 'zod'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS, logAudit } from '@/lib/rbac'
import { getSettings, parseSettings, saveSettings } from '@/lib/settings'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const admin = await requireAdminPermission(PERMISSIONS.SETTINGS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  return NextResponse.json({ settings: await getSettings() })
}

export async function POST(req: Request) {
  const admin = await requireAdminPermission(PERMISSIONS.SETTINGS_MANAGE)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const body = await req.json().catch(() => null)
  // Explicit zod validation: formats/lengths/booleans are checked and unknown
  // keys are rejected before anything reaches the persistence layer.
  try {
    const parsed = parseSettings(body)
    const settings = await saveSettings(parsed)
    await logAudit(admin.uid, 'settings.update', 'site_settings', 'general', parsed)
    return NextResponse.json({ settings })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid settings', issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })) },
        { status: 400 },
      )
    }
    return NextResponse.json({ error: err instanceof Error ? err.message : 'Could not save settings' }, { status: 500 })
  }
}
