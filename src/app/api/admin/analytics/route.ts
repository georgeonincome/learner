import { NextResponse } from 'next/server'
import { requireAdminPermission } from '@/lib/admin-guard'
import { PERMISSIONS } from '@/lib/rbac'
import {
  getDashboardStats, getRecentOrders, getPopularBooks, getPopularCourses,
  getRecentAdminActivity, getRevenueSeries,
} from '@/lib/analytics'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET() {
  const admin = await requireAdminPermission(PERMISSIONS.ANALYTICS_VIEW)
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const [stats, orders, popularBooks, popularCourses, activity, revenue] = await Promise.all([
    getDashboardStats(), getRecentOrders(), getPopularBooks(), getPopularCourses(),
    getRecentAdminActivity(), getRevenueSeries(),
  ])
  return NextResponse.json({ stats, orders, popularBooks, popularCourses, activity, revenue })
}
