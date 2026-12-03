import { query } from '@/lib/turso'
import { parseJson } from '@/lib/content'

export interface SpaceRow {
  id: number; slug: string; name: string; tagline: string; description: string
  access: string; member_count: number; channels: string
}

export interface FeedPost {
  id: string; channel: string; authorName: string; title: string; body: string
  createdAt: string; likes: string[]; isPinned: boolean; isAnnouncement: boolean
  comments: { id: string; authorName: string; body: string; createdAt: string }[]
}

export async function listSpaces(): Promise<SpaceRow[]> {
  return query<SpaceRow>("SELECT id, slug, name, tagline, description, access, member_count, channels FROM community_spaces WHERE status = 'published' ORDER BY id")
}

export async function getSpaceById(id: string | number): Promise<SpaceRow | null> {
  const rows = await query<SpaceRow>(
    'SELECT id, slug, name, tagline, description, access, member_count, channels FROM community_spaces WHERE CAST(id AS TEXT) = ? OR slug = ? LIMIT 1',
    [String(id), String(id)],
  )
  return rows[0] ?? null
}

export async function listPosts(spaceId: number): Promise<FeedPost[]> {
  const posts = await query<{
    id: string; channel: string; author_name: string; title: string; body: string
    likes: string; created_at: string; is_pinned: number; is_announcement: number
  }>(
    `SELECT id, channel, author_name, title, body, likes, created_at, is_pinned, is_announcement FROM community_posts
       WHERE space_id = ? AND deleted_at IS NULL
       ORDER BY is_pinned DESC, is_announcement DESC, created_at DESC LIMIT 200`, [spaceId],
  )
  const comments = await query<{
    id: string; post_id: string; author_name: string; body: string; created_at: string
  }>(
    `SELECT c.id, c.post_id, c.author_name, c.body, c.created_at FROM community_comments c
       JOIN community_posts p ON p.id = c.post_id
       WHERE p.space_id = ? AND c.deleted_at IS NULL ORDER BY c.created_at`, [spaceId],
  )
  return posts.map((p) => ({
    id: p.id, channel: p.channel, authorName: p.author_name || 'Learner',
    title: p.title, body: p.body, createdAt: p.created_at,
    likes: parseJson<string[]>(p.likes, []),
    isPinned: !!p.is_pinned, isAnnouncement: !!p.is_announcement,
    comments: comments.filter((c) => c.post_id === p.id).map((c) => ({
      id: c.id, authorName: c.author_name || 'Learner', body: c.body, createdAt: c.created_at,
    })),
  }))
}

/* ---------------- Moderation: pin / announce / report ---------------- */

export async function setPostPin(postId: string, pinned: boolean): Promise<boolean> {
  const res = await query<{ id: string }>(
    'UPDATE community_posts SET is_pinned = ?, updated_at = datetime(\'now\') WHERE id = ? AND deleted_at IS NULL RETURNING id',
    [pinned ? 1 : 0, postId],
  ).catch(() => [])
  return res.length > 0
}

export async function setPostAnnouncement(postId: string, isAnnouncement: boolean): Promise<boolean> {
  const res = await query<{ id: string }>(
    'UPDATE community_posts SET is_announcement = ?, updated_at = datetime(\'now\') WHERE id = ? AND deleted_at IS NULL RETURNING id',
    [isAnnouncement ? 1 : 0, postId],
  ).catch(() => [])
  return res.length > 0
}

export interface ReportRow {
  id: string; post_id: string; space_id: number; reporter_uid: string
  reason: string; details: string; status: string; action: string
  created_at: string; resolved_by: string | null; resolved_at: string | null
  post_title?: string; post_author?: string
}

export async function createReport(input: {
  postId: string; reporterUid: string; reason: string; details?: string
}): Promise<ReportRow | null> {
  const postRows = await query<{ space_id: number }>('SELECT space_id FROM community_posts WHERE id = ? AND deleted_at IS NULL LIMIT 1', [input.postId])
  const spaceId = postRows[0]?.space_id
  if (!spaceId) return null
  const id = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`
  await query(
    `INSERT INTO community_reports (id, post_id, space_id, reporter_uid, reason, details, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'open', datetime('now'))`,
    [id, input.postId, spaceId, input.reporterUid, input.reason, input.details ?? ''],
  )
  const rows = await query<ReportRow>('SELECT * FROM community_reports WHERE id = ? LIMIT 1', [id])
  return rows[0] ?? null
}

export async function listReports(opts: { spaceId?: number; status?: string } = {}): Promise<ReportRow[]> {
  const where: string[] = []
  const args: unknown[] = []
  if (opts.spaceId) { where.push('r.space_id = ?'); args.push(opts.spaceId) }
  if (opts.status && opts.status !== 'all') { where.push('r.status = ?'); args.push(opts.status) }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : ''
  return query<ReportRow>(
    `SELECT r.*, p.title AS post_title, p.author_name AS post_author
       FROM community_reports r
       LEFT JOIN community_posts p ON p.id = r.post_id
       ${clause}
      ORDER BY CASE r.status WHEN 'open' THEN 0 ELSE 1 END, r.created_at DESC LIMIT 300`,
    args as never[],
  )
}

export async function resolveReport(
  reportId: string, action: 'removed' | 'kept', actorUid: string,
): Promise<boolean> {
  const rows = await query<{ post_id: string }>('SELECT post_id FROM community_reports WHERE id = ? LIMIT 1', [reportId])
  const postId = rows[0]?.post_id
  if (!postId) return false
  if (action === 'removed') {
    await query("UPDATE community_posts SET deleted_at = datetime('now') WHERE id = ?", [postId])
  }
  await query(
    `UPDATE community_reports SET status = 'resolved', action = ?, resolved_by = ?, resolved_at = datetime('now') WHERE id = ?`,
    [action, actorUid, reportId],
  )
  return true
}
