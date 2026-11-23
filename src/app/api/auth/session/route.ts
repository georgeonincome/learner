import { NextRequest } from 'next/server'
import { POST as login } from '@/app/api/auth/login/route'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

/** Backwards-compatible alias — session creation is first-party login. */
export async function POST(req: NextRequest) {
  return login(req)
}
