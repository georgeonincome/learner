'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, GraduationCap, BookOpenText, FileText, Library, Users,
  ShoppingCart, ShieldCheck, Bell, Settings2, Image as ImageIcon, MessagesSquare,
  ScrollText, LifeBuoy, CalendarDays, Menu, X, Search, ArrowUpRight,
  CircleHelp, Crown, Target, Mail,
} from 'lucide-react'

/**
 * Original premium administration shell. Distinct from the public website's
 * design system: a dense, dark navigation rail with grouped modules, a light
 * workspace, and consistent page framing. Client only for the mobile drawer and
 * active-link state — all data remains server-rendered by the pages themselves.
 */

type NavItem = { label: string; href: string; icon: React.ComponentType<{ size?: number; className?: string }> }
type NavGroup = { title: string; items: NavItem[] }

const GROUPS: NavGroup[] = [
  {
    title: 'Workspace',
    items: [
      { label: 'Overview', href: '/admin', icon: LayoutDashboard },
      { label: 'Analytics', href: '/admin/analytics', icon: CalendarDays },
    ],
  },
  {
    title: 'Learning',
    items: [
      { label: 'Courses', href: '/admin/courses', icon: GraduationCap },
      { label: 'Curriculum', href: '/admin/lessons', icon: BookOpenText },
      { label: 'Assignments', href: '/admin/assignments', icon: FileText },
      { label: 'Books', href: '/admin/books', icon: Library },
      { label: 'Communities', href: '/admin/community', icon: MessagesSquare },
    ],
  },
  {
    title: 'Content',
    items: [
      { label: 'Blog posts', href: '/admin/posts', icon: FileText },
      { label: 'Pages', href: '/admin/pages', icon: FileText },
      { label: 'Testimonials', href: '/admin/testimonials', icon: MessagesSquare },
      { label: 'Media library', href: '/admin/media', icon: ImageIcon },
    ],
  },
  {
    title: 'People & commerce',
    items: [
      { label: 'Students', href: '/admin/users', icon: Users },
      { label: 'Orders', href: '/admin/orders', icon: ShoppingCart },
      { label: 'Memberships', href: '/admin/memberships', icon: Crown },
    ],
  },
  {
    title: 'Sales',
    items: [
      { label: 'Leads & pipeline', href: '/admin/leads', icon: Target },
    ],
  },
  {
    title: 'System',
    items: [
      { label: 'Roles & permissions', href: '/admin/roles', icon: ShieldCheck },
      { label: 'Notifications', href: '/admin/notifications', icon: Bell },
      { label: 'Email', href: '/admin/emails', icon: Mail },
      { label: 'Audit log', href: '/admin/audit', icon: ScrollText },
      { label: 'Support', href: '/admin/support', icon: LifeBuoy },
      { label: 'Settings', href: '/admin/settings', icon: Settings2 },
    ],
  },
]

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  return (
    <nav aria-label="Administration" className="flex-1 overflow-y-auto px-3 pb-6">
      {GROUPS.map((group) => (
        <div key={group.title} className="mb-5">
          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">{group.title}</p>
          <ul className="m-0 list-none space-y-0.5 p-0">
            {group.items.map((item) => {
              const active = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)
              const Icon = item.icon
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    className={`group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium no-underline transition-colors ${
                      active
                        ? 'bg-indigo-500/15 text-indigo-300 ring-1 ring-inset ring-indigo-400/20'
                        : 'text-slate-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon size={16} className={active ? 'text-indigo-300' : 'text-slate-500 group-hover:text-slate-300'} />
                    <span className="flex-1">{item.label}</span>
                    {active ? <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" /> : null}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export function AdminShell({ children, identity }: {
  children: React.ReactNode
  identity: { uid: string; role: string; email?: string }
}) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const current = GROUPS.flatMap((g) => g.items).find((item) =>
    item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href),
  )
  const pageLabel = current?.label ?? 'Platform console'
  const initials = (identity.email || identity.uid || 'A').slice(0, 2).toUpperCase()

  return (
    <div className="min-h-screen bg-[#f5f6fa] text-slate-900">
      {/* Mobile drawer */}
      {open ? (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden"
        />
      ) : null}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[264px] flex-col bg-[#0b1220] transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-white/10 px-5">
          <Link href="/admin" className="flex items-center gap-3 no-underline">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-sm font-bold text-white">S</span>
            <span>
              <span className="block text-[15px] font-semibold leading-4 text-white">SavvyPro</span>
              <span className="block text-[10px] uppercase tracking-[0.18em] text-slate-500">Admin console</span>
            </span>
          </Link>
          <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-md p-1.5 text-slate-400 hover:bg-white/10 lg:hidden">
            <X size={18} />
          </button>
        </div>

        <div className="px-5 pt-5">
          <form action="/admin/users" method="get" className="relative">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              name="q"
              placeholder="Search students…"
              aria-label="Search students"
              className="w-full rounded-lg border border-white/10 bg-white/5 py-2 pl-9 pr-3 text-[12px] text-slate-200 placeholder:text-slate-500 outline-none focus:border-indigo-400/50"
            />
          </form>
        </div>

        <div className="mt-4 flex min-h-0 flex-1 flex-col">
          <NavList onNavigate={() => setOpen(false)} />
        </div>

        <div className="border-t border-white/10 p-4">
          <Link href="/dashboard" className="flex items-center justify-between rounded-lg px-3 py-2 text-[12px] text-slate-400 no-underline hover:bg-white/5 hover:text-white">
            Back to website <ArrowUpRight size={14} />
          </Link>
          <div className="mt-2 flex items-center gap-3 rounded-lg bg-white/5 p-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-500/20 text-[11px] font-bold text-indigo-300">{initials}</span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[12px] font-medium text-slate-200">{identity.email || identity.uid}</span>
              <span className="block text-[10px] capitalize text-slate-500">{identity.role.replace(/_/g, ' ')}</span>
            </span>
            <CircleHelp size={14} className="text-slate-500" />
          </div>
        </div>
      </aside>

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center gap-4 border-b border-slate-200 bg-white/90 px-5 backdrop-blur md:px-8">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open navigation" className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden">
            <Menu size={18} />
          </button>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">Administration</p>
            <p className="truncate text-sm font-semibold text-slate-800">{pageLabel}</p>
          </div>
          <Link href="/admin/settings" className="rounded-lg border border-slate-200 px-3 py-2 text-[12px] font-medium text-slate-600 no-underline hover:bg-slate-50">Settings</Link>
          <Link href="/" className="rounded-lg bg-slate-900 px-3 py-2 text-[12px] font-medium text-white no-underline hover:bg-slate-700">View site</Link>
        </header>

        <main className="mx-auto w-full max-w-[1500px] px-5 py-7 md:px-8 md:py-9">{children}</main>
      </div>
    </div>
  )
}
