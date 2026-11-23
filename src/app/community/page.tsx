import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { listSpaces } from '@/lib/community'
import { parseJson } from '@/lib/content'
import { query } from '@/lib/turso'
import { CONTAINER } from '@/lib/layout'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Community — SavvyPro',
  description: 'Join a SavvyPro chat group, ask questions and learn alongside other members.',
}

/** Groups come from the CMS-backed community_spaces table, not a static demo list. */
export default async function CommunityPage() {
  const spaces = await listSpaces()
  const counts = await query<{ space_id: string; n: number }>(
    'SELECT space_id, COUNT(*) AS n FROM community_posts WHERE deleted_at IS NULL GROUP BY space_id',
  ).catch(() => [])
  const bySpace = new Map(counts.map((c) => [String(c.space_id), Number(c.n)]))

  return (
    <div className="py-10 md:py-14">
      <div className={CONTAINER}>
        <h1 className="font-heading font-bold text-2xl md:text-4xl text-text-primary mb-2">Community</h1>
        <p className="text-text-secondary mb-8">Join a chat group, ask questions, and learn alongside other members.</p>
        {spaces.length === 0 ? (
          <p className="text-text-muted">No groups are open yet.</p>
        ) : (
          <div className="grid gap-4 md:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {spaces.map((s) => (
              <Link key={s.id} href={`/community/${s.id}`} className="no-underline block">
                <Card className="flex h-full flex-col p-5 hover:border-primary transition-colors">
                  <h2 className="font-heading font-bold text-text-primary mb-1 text-lg">{s.name}</h2>
                  <p className="text-text-secondary text-sm mb-4 flex-1">{s.tagline}</p>
                  <div className="flex gap-4 text-xs text-text-muted border-t border-border pt-3">
                    <span>{s.member_count} Members</span>
                    <span>{parseJson<string[]>(s.channels, ['General']).length} Channels</span>
                    <span>{bySpace.get(String(s.id)) ?? 0} Posts</span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
