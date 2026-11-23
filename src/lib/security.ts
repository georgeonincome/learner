import { randomUUID } from 'node:crypto'
import { query, getTursoClient } from '@/lib/turso'

export interface LoginHistoryRow {
  id: number
  auth_user_id: string
  ip: string | null
  user_agent: string | null
  success: number
  occurred_at: string
}

/** Record a sign-in attempt. Never throws — observability must not block auth. */
export async function recordLogin(uid: string, ip?: string | null, userAgent?: string | null, success = true): Promise<void> {
  try {
    await getTursoClient().execute({
      sql: 'INSERT INTO login_history (auth_user_id, ip, user_agent, success) VALUES (?, ?, ?, ?)',
      args: [uid, ip ?? null, userAgent ?? null, success ? 1 : 0],
    })
  } catch { /* ignore */ }
}

export async function listLoginHistory(uid: string, limit = 30): Promise<LoginHistoryRow[]> {
  if (!uid) return []
  try {
    return await query<LoginHistoryRow>(
      'SELECT id, auth_user_id, ip, user_agent, success, occurred_at FROM login_history WHERE auth_user_id = ? ORDER BY occurred_at DESC LIMIT ?',
      [uid, limit],
    )
  } catch {
    return []
  }
}
