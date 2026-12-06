import { query } from '@/lib/turso'

/**
 * Platform analytics. Every figure is computed from live relational records;
 * nothing here is hardcoded. All queries fail soft to safe zero values so the
 * dashboard still renders if a table has not been seeded yet.
 */

export interface DashboardStats {
  users: {
    total: number
    activeStudents: number
    newLast30Days: number
  }
  books: { total: number; published: number; draft: number }
  courses: { total: number; published: number; draft: number }
  learning: { activeEnrollments: number; lessonCompletions: number }
  memberships: { totalSubscribers: number; active: number; expiringSoon: number }
  payments: { revenueCents: number; pending: number; successful: number; refunded: number }
  content: { publishedPosts: number; mediaAssets: number }
  /** Live catalogue counts by pricing mode, from the prices table. */
  pricing: { paid: number; free: number; pwyp: number }
}

type SqlArg = string | number | bigint | Uint8Array | null

async function count(sql: string, args: SqlArg[] = []): Promise<number> {
  try {
    const rows = await query<{ n: number }>(sql, args)
    return Number(rows[0]?.n ?? 0)
  } catch {
    return 0
  }
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const now = new Date()
  const in30 = new Date(now.getTime() + 30 * 86_400_000).toISOString()
  const ago30 = new Date(now.getTime() - 30 * 86_400_000).toISOString()

  const [userTotal, activeStudents, newUsers, bookTotal, bookPublished, bookDraft,
    courseTotal, coursePublished, courseDraft, activeEnrollments, lessonCompletions,
    memberTotal, memberActive, memberExpiring, revenue, pending, successful, refunded,
    posts, media, pricingPaid, pricingFree, pricingPwyp] = await Promise.all([
    count('SELECT COUNT(*) n FROM profiles'),
    count(`SELECT COUNT(DISTINCT auth_user_id) n FROM (
        SELECT auth_user_id FROM enrollments WHERE status = 'active'
        UNION SELECT auth_user_id FROM memberships WHERE status = 'active'
        UNION SELECT auth_user_id FROM lesson_progress WHERE completed = 1
      )`),
    count('SELECT COUNT(*) n FROM profiles WHERE created_at >= ?', [ago30]),
    count('SELECT COUNT(*) n FROM books'),
    count("SELECT COUNT(*) n FROM books WHERE status = 'published'"),
    count("SELECT COUNT(*) n FROM books WHERE status = 'draft'"),
    count('SELECT COUNT(*) n FROM courses'),
    count("SELECT COUNT(*) n FROM courses WHERE status = 'published'"),
    count("SELECT COUNT(*) n FROM courses WHERE status = 'draft'"),
    count("SELECT COUNT(*) n FROM enrollments WHERE status = 'active'"),
    count('SELECT COUNT(*) n FROM lesson_progress WHERE completed = 1'),
    count('SELECT COUNT(*) n FROM memberships'),
    count("SELECT COUNT(*) n FROM memberships WHERE status = 'active'"),
    count("SELECT COUNT(*) n FROM memberships WHERE status = 'active' AND ends_at BETWEEN ? AND ?", [now.toISOString(), in30]),
    count("SELECT COALESCE(SUM(total),0) n FROM orders WHERE status = 'paid'"),
    count("SELECT COUNT(*) n FROM orders WHERE status = 'pending'"),
    count("SELECT COUNT(*) n FROM orders WHERE status = 'paid'"),
    count("SELECT COUNT(*) n FROM orders WHERE status = 'refunded'"),
    count("SELECT COUNT(*) n FROM blog_posts WHERE status = 'published'"),
    count('SELECT COUNT(*) n FROM media'),
    count("SELECT COUNT(DISTINCT entity_type || ':' || entity_id) n FROM prices WHERE price_type = 'ONE_TIME' AND price > 0"),
    count("SELECT COUNT(DISTINCT entity_type || ':' || entity_id) n FROM prices WHERE price_type = 'FREE' OR price <= 0"),
    count("SELECT COUNT(DISTINCT entity_type || ':' || entity_id) n FROM prices WHERE price_type = 'PWYW'"),
  ])

  return {
    users: { total: userTotal, activeStudents, newLast30Days: newUsers },
    books: { total: bookTotal, published: bookPublished, draft: bookDraft },
    courses: { total: courseTotal, published: coursePublished, draft: courseDraft },
    learning: { activeEnrollments, lessonCompletions },
    memberships: { totalSubscribers: memberTotal, active: memberActive, expiringSoon: memberExpiring },
    payments: { revenueCents: revenue, pending, successful, refunded },
    content: { publishedPosts: posts, mediaAssets: media },
    pricing: { paid: pricingPaid, free: pricingFree, pwyp: pricingPwyp },
  }
}

export interface RecentOrder {
  id: string
  auth_user_id: string
  status: string
  total: number
  currency: string
  created_at: string
}

export async function getRecentOrders(limit = 8): Promise<RecentOrder[]> {
  try {
    return await query<RecentOrder>(
      'SELECT id, auth_user_id, status, total, currency, created_at FROM orders ORDER BY created_at DESC LIMIT ?',
      [limit],
    )
  } catch {
    return []
  }
}

export interface RankRow { id: number | string; title: string; count: number }

export async function getPopularCourses(limit = 5): Promise<RankRow[]> {
  try {
    return await query<RankRow>(
      `SELECT c.id, c.title, COUNT(e.id) count FROM courses c
       LEFT JOIN enrollments e ON CAST(e.course_id AS INTEGER) = c.id
       GROUP BY c.id ORDER BY count DESC LIMIT ?`,
      [limit],
    )
  } catch {
    return []
  }
}

export async function getPopularBooks(limit = 5): Promise<RankRow[]> {
  try {
    return await query<RankRow>(
      `SELECT b.id, b.title, COUNT(a.id) count FROM books b
       LEFT JOIN access_grants a ON a.entity_type = 'book' AND a.entity_id = b.id
       GROUP BY b.id ORDER BY count DESC LIMIT ?`,
      [limit],
    )
  } catch {
    return []
  }
}

export interface ActivityRow {
  actor: string
  action: string
  entity_type: string
  entity_id: string
  created_at: string
}

export async function getRecentAdminActivity(limit = 8): Promise<ActivityRow[]> {
  try {
    return await query<ActivityRow>(
      'SELECT actor, action, entity_type, entity_id, created_at FROM audit_log ORDER BY created_at DESC LIMIT ?',
      [limit],
    )
  } catch {
    return []
  }
}

export interface RevenuePoint { day: string; total: number; orders: number }

export async function getRevenueSeries(days = 14): Promise<RevenuePoint[]> {
  const since = new Date(Date.now() - days * 86_400_000).toISOString()
  try {
    const rows = await query<{ day: string; total: number; orders: number }>(
      `SELECT substr(created_at,1,10) day, COALESCE(SUM(total),0) total, COUNT(*) orders
       FROM orders WHERE status = 'paid' AND created_at >= ? GROUP BY day ORDER BY day`,
      [since],
    )
    return rows
  } catch {
    return []
  }
}

export interface RecentRegistration {
  id: string
  full_name: string | null
  email: string | null
  created_at: string
}

export async function getRecentRegistrations(limit = 6): Promise<RecentRegistration[]> {
  try {
    return await query<RecentRegistration>(
      'SELECT id, full_name, email, created_at FROM users ORDER BY created_at DESC LIMIT ?',
      [limit],
    )
  } catch {
    return []
  }
}

export interface ActivityPoint { day: string; enrollments: number; completions: number }

export async function getLearningActivity(days = 14): Promise<ActivityPoint[]> {
  const since = new Date(Date.now() - days * 86_400_000).toISOString()
  try {
    const rows = await query<{ day: string; enrollments: number; completions: number }>(
      `SELECT substr(e.created_at,1,10) day, COUNT(DISTINCT e.id) enrollments,
              (SELECT COUNT(*) FROM lesson_progress p WHERE p.completed = 1 AND substr(p.updated_at,1,10) = substr(e.created_at,1,10)) completions
       FROM enrollments e WHERE e.created_at >= ? GROUP BY day ORDER BY day`,
      [since],
    )
    return rows
  } catch {
    return []
  }
}
