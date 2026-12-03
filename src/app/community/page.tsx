import Link from 'next/link'
import { listSpaces } from '@/lib/community'
import { parseJson } from '@/lib/content'
import { query } from '@/lib/turso'
import { PublicShell } from '@/components/site/PublicShell'
import '@/styles/marketplace.css'

export const dynamic = 'force-dynamic'
export const metadata = {
  title: 'Community — SavvyPro',
  description: 'Join a SavvyPro chat group, ask questions and learn alongside other members.',
}

export default async function CommunityPage() {
  const spaces = await listSpaces()
  const counts = await query<{ space_id: string; n: number }>(
    'SELECT space_id, COUNT(*) AS n FROM community_posts WHERE deleted_at IS NULL GROUP BY space_id',
  ).catch(() => [])
  const bySpace = new Map(counts.map((c) => [String(c.space_id), Number(c.n)]))

  // Resolve cover art per space.
  const covers = await query<{ id: number; url: string }>(
    `SELECT s.id, m.url FROM community_spaces s LEFT JOIN media m ON m.id = s.cover_media_id WHERE m.url IS NOT NULL`,
  ).catch(() => [])
  const coverMap = new Map(covers.map((c) => [String(c.id), c.url]))

  return (
    <PublicShell page="community">
      <div className="marketplace-ref books-ref">
        <div className="container">
          <section className="books-hero">
            <h1>Community</h1>
            <p>Join a chat group, ask questions, and learn alongside other members.</p>
          </section>

          {spaces.length === 0 ? (
            <div className="mp_empty">No groups are open yet.</div>
          ) : (
            <div className="mp_grid books-grid">
              {spaces.map((s) => {
                const channels = parseJson<string[]>(s.channels, ['General'])
                const cover = coverMap.get(String(s.id))
                return (
                  <div className="marketplace_crd" key={s.id}>
                    <Link href={`/community/${s.id}`} className="marketplace_crd_inr">
                      <div className="marketplace_crd_top">
                        <span className="marketplace_crd_tag">Community</span>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {cover
                          ? <img src={cover} alt={s.name} className="marketplace_crd_img" loading="lazy" />
                          : <div className="marketplace_crd_img" style={{ background: 'linear-gradient(135deg,#6662ff,#3a34df)' }} />}
                      </div>
                      <div className="marketplace_crd_dtls">
                        <div>
                          <div className="marketplace_crd_titl">{s.name}</div>
                          <p className="marketplace_crd_txt">{s.tagline || 'Join the conversation.'}</p>
                          <ul className="marketplace_crd_dtls_ul1">
                            <li>{s.member_count} members</li>
                            <li>{channels.length} channels</li>
                            <li>{bySpace.get(String(s.id)) ?? 0} posts</li>
                          </ul>
                        </div>
                        <div>
                          <div className="marketplace_crd_dtls_btm">
                            <ul className="marketplace_crd_dtls_btm_ul">
                              <li>Open community</li>
                            </ul>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </PublicShell>
  )
}