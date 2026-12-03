'use client'

import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import '@/styles/community-feed.css'

interface Comment {
  id: string
  authorName: string
  body: string
  createdAt: string
}
interface Post {
  id: string
  channel: string
  authorName: string
  title: string
  body: string
  createdAt: string
  likes: string[]
  isPinned: boolean
  isAnnouncement: boolean
  comments: Comment[]
}
interface Group {
  id: string
  name: string
  tagline: string
  memberCount: number
  channelCount: number
  postCount: number
  channels: string[]
}
interface Member {
  name: string
  role: string
  joinedAt: string
  posts?: number
}

function channelInitial(name: string) {
  const t = name.trim()
  if (/^ask/i.test(t)) return 'Aa'
  return t.charAt(0).toUpperCase() || 'G'
}
function initial(name: string) {
  return (name || '?').trim().charAt(0).toUpperCase()
}
function fmtTime(s: string) {
  const d = new Date(s)
  if (Number.isNaN(d.getTime())) return ''
  const mins = Math.floor((Date.now() - d.getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`
  const days = Math.floor(hrs / 24)
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`
  if (days < 365) return `${Math.floor(days / 30)} month${Math.floor(days / 30) === 1 ? '' : 's'} ago`
  return `${Math.floor(days / 365)} year${Math.floor(days / 365) === 1 ? '' : 's'} ago`
}

const TABS = ['Feed', 'My Feed', 'Saved'] as const
type Tab = (typeof TABS)[number]

/**
 * Advanced community member view, reconstructed 1:1 from the saved reference
 * capture: cover (page) + overlapping title/stats/tabs header + 3-column grid
 * (channels sidebar · composer + post timeline · members panel).
 */
export function GroupFeed({ group, canModerate = false, headerAction }: { group: Group; canModerate?: boolean; headerAction?: React.ReactNode }) {
  const [activeChannel, setActiveChannel] = useState(group.channels[0] ?? 'General')
  const [tab, setTab] = useState<Tab>('Feed')
  const [posts, setPosts] = useState<Post[]>([])
  const [members, setMembers] = useState<Member[]>([])
  const [draft, setDraft] = useState('')
  const [commentFor, setCommentFor] = useState<string | null>(null)
  const [commentBody, setCommentBody] = useState('')
  const [loading, setLoading] = useState(true)

  const loadPosts = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/community/groups/${group.id}/posts`, { cache: 'no-store' })
      if (res.ok) {
        const data = (await res.json()) as { posts: Post[] }
        setPosts(data.posts ?? [])
      }
    } catch {
      /* keep empty */
    } finally {
      setLoading(false)
    }
  }, [group.id])

  useEffect(() => { void loadPosts() }, [loadPosts])

  useEffect(() => {
    fetch(`/api/community/groups/${group.id}/members`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : { members: [] }))
      .then((d) => setMembers(d.members ?? []))
      .catch(() => setMembers([]))
  }, [group.id])

  async function createPost(e: React.FormEvent) {
    e.preventDefault()
    if (!draft.trim()) return
    const firstLine = draft.trim().split('\n')[0] ?? draft.trim()
    const res = await fetch(`/api/community/groups/${group.id}/posts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: firstLine.slice(0, 120), body: draft, channel: activeChannel }),
    })
    if (res.ok) {
      setDraft('')
      void loadPosts()
    }
  }

  async function toggleLike(postId: string) {
    await fetch(`/api/community/posts/${postId}/like`, { method: 'POST' })
    void loadPosts()
  }

  async function addComment(postId: string) {
    if (!commentBody.trim()) return
    const res = await fetch(`/api/community/posts/${postId}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: commentBody }),
    })
    if (res.ok) {
      setCommentBody('')
      setCommentFor(null)
      void loadPosts()
    }
  }

  async function reportPost(postId: string) {
    const reason = window.prompt('Reason for reporting this post?', 'Inappropriate content')
    if (!reason) return
    await fetch(`/api/community/posts/${postId}/report`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason }),
    })
  }

  async function togglePin(postId: string, pinned: boolean) {
    await fetch(`/api/community/posts/${postId}/pin`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ pinned }),
    })
    void loadPosts()
  }

  async function toggleAnnounce(postId: string, isAnnouncement: boolean) {
    await fetch(`/api/community/posts/${postId}/announce`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ isAnnouncement }),
    })
    void loadPosts()
  }

  const channelPosts = posts.filter((p) => p.channel === activeChannel)
  const visiblePosts = tab === 'Feed'
    ? channelPosts
    : tab === 'My Feed'
      ? channelPosts.filter((p) => p.isPinned || p.isAnnouncement)
      : []

  return (
    <div className="community-feed-ref">
      <div className="container">
        {/* Overlapping title + stats + tabs */}
        <div className="ezy_community_bnr_cntnt">
          <div className="ezy_community_top_part">
            <div className="ezy_community_top_row">
              <div style={{ maxWidth: 500 }}>
                <h1 className="ezy_community_titl">{group.name}</h1>
                {group.tagline ? <p className="ezy_community_desc">{group.tagline}</p> : null}
              </div>
              <div className="ezy_community_top_part_cmnty_smry">
                <ul>
                  <li className="ezy_community_smry_item">
                    <p className="ezy_community_smry_num">{group.memberCount}</p>
                    <p className="ezy_community_smry_lbl">Members</p>
                  </li>
                  <li className="ezy_community_smry_item">
                    <p className="ezy_community_smry_num">{group.channelCount}</p>
                    <p className="ezy_community_smry_lbl">Channels</p>
                  </li>
                  <li className="ezy_community_smry_item">
                    <p className="ezy_community_smry_num">{group.postCount}</p>
                    <p className="ezy_community_smry_lbl">Posts</p>
                  </li>
                </ul>
              </div>
            </div>
            <div className="ezy_community_top_part_tab">
              <ul className="ezy_community_tabs">
                {TABS.map((t) => (
                  <li key={t}>
                    <button
                      type="button"
                      className={`ezy_community_tab ${tab === t ? '_active' : ''}`}
                      onClick={() => setTab(t)}
                    >
                      {t}
                    </button>
                  </li>
                ))}
              </ul>
              {headerAction ? <div className="ezy_community_tab_action">{headerAction}</div> : null}
            </div>
          </div>
        </div>

        {/* 3-column grid */}
        <div className="ezy_community_grid">
          {/* Left: channels */}
          <div className="ezy-community-feedleft">
            <div className="ezy-community-leftsidebar">
              <div className="ezy_community_chnlName_crd">
                <div className="ezy_community_chnlName_crd_top">
                  <h4>Channels</h4>
                </div>
                <div>
                  {group.channels.map((channel) => (
                    <div
                      key={channel}
                      role="button"
                      tabIndex={0}
                      className={`ezy_community_chnlName ${activeChannel === channel ? '_active' : ''}`}
                      onClick={() => { setActiveChannel(channel); setTab('Feed') }}
                      onKeyDown={(e) => { if (e.key === 'Enter') { setActiveChannel(channel); setTab('Feed') } }}
                    >
                      <div className="ezy_community_chnlName_lft">
                        <p className="ezy_community_chnlName_crd">{channelInitial(channel)}</p>
                        <div style={{ flex: 1 }}>
                          <h4>{channel}</h4>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Mid: composer + feed */}
          <div className="ezy-community-feedmiddle">
            <form className="ezy_community_crt_pst" onSubmit={createPost}>
              <div className="ezy_community_crt_pst_usr">
                <span className="ezy_community_crt_pst_usr_img">Y</span>
                <div className="ezy_community_crt_pst_fld">
                  <input
                    placeholder="Write something..."
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                  />
                </div>
              </div>
              <div className="ezy_community_crt_pst_actions">
                <button type="submit" className="ezy_community_crt_pst_btn">
                  <span style={{ color: '#00B012' }}>📷</span> Photo
                </button>
                <button type="submit" className="ezy_community_crt_pst_btn">
                  <span style={{ color: '#6662ff' }}>🎬</span> Video
                </button>
                <button type="submit" className="ezy_community_crt_pst_btn" style={{ flex: '0 0 auto', background: 'var(--ezyPrimary)', color: '#fff', borderColor: 'transparent' }}>
                  Post
                </button>
              </div>
            </form>

            {loading ? (
              <div className="_feed_empty">Loading…</div>
            ) : visiblePosts.length === 0 ? (
              <div className="_feed_empty">
                {tab === 'Saved'
                  ? 'No saved posts yet.'
                  : tab === 'My Feed'
                    ? 'No pinned or announcement posts in this channel.'
                    : `No posts in #${activeChannel} yet — start the conversation.`}
              </div>
            ) : (
              visiblePosts.map((post) => (
                <article key={post.id} className={`_feed_middle_inner ${post.isPinned ? '_pinned' : ''}`}>
                  <div className="_feed_inner_timeline_post_top">
                    <div className="_feed_inner_timeline_post_box">
                      <span className="_feed_inner_timeline_post_box_image">{initial(post.authorName)}</span>
                      <div style={{ minWidth: 0 }}>
                        <p className="_feed_inner_timeline_post_box_title">{post.authorName}</p>
                        <p className="_feed_inner_timeline_post_box_para">
                          {fmtTime(post.createdAt)} · Public
                        </p>
                      </div>
                    </div>
                    <div className="_feed_badges">
                      {post.isPinned ? <span className="_feed_badge _feed_badge_pin">Pinned</span> : null}
                      {post.isAnnouncement ? <span className="_feed_badge _feed_badge_ann">Announcement</span> : null}
                    </div>
                  </div>

                  {post.title && post.title !== post.body ? (
                    <h3 className="_feed_inner_timeline_post_title">{post.title}</h3>
                  ) : null}
                  <p className="_feed_post_body">{post.body}</p>

                  <div className="_feed_rctn_bar">
                    <div className="_feed_post_rctn_lft">
                      <ul className="_feed_post_rctn_lft_ul">
                        <li className="_feed_post_rctn_lft_li">
                          <button
                            type="button"
                            className="_feed_inner_timeline_post_box_msg_btn"
                            onClick={() => toggleLike(post.id)}
                          >
                            <span className="_feed_post_rctn_icon">👍</span>
                            <span className="_feed_post_rctn_num">{post.likes.length}</span>
                          </button>
                        </li>
                      </ul>
                    </div>
                    <div className="_feed_actions">
                      <button
                        type="button"
                        className="_feed_inner_timeline_post_box_msg_btn"
                        onClick={() => setCommentFor(commentFor === post.id ? null : post.id)}
                      >
                        💬 {post.comments.length} Comments
                      </button>
                      <button type="button" className="_feed_inner_timeline_post_box_msg_btn" onClick={() => reportPost(post.id)}>
                        ⚑ Report
                      </button>
                      {canModerate ? (
                        <>
                          <button type="button" className="_feed_inner_timeline_post_box_msg_btn" onClick={() => togglePin(post.id, !post.isPinned)}>
                            {post.isPinned ? 'Unpin' : 'Pin'}
                          </button>
                          <button type="button" className="_feed_inner_timeline_post_box_msg_btn" onClick={() => toggleAnnounce(post.id, !post.isAnnouncement)}>
                            {post.isAnnouncement ? 'Unannounce' : 'Announce'}
                          </button>
                        </>
                      ) : null}
                    </div>
                  </div>

                  {post.comments.length > 0 ? (
                    <div className="_feed_replies">
                      {post.comments.map((c) => (
                        <div key={c.id} className="ezy_comment_box_reply">
                          <span className="ezy_comment_box_reply_name">{c.authorName}</span>
                          <span className="ezy_comment_box_reply_body">{c.body}</span>
                        </div>
                      ))}
                    </div>
                  ) : null}

                  {commentFor === post.id ? (
                    <div className="ezy_comment_box">
                      <span className="ezy_comment_box_user_img">Y</span>
                      <div className="ezy_comment_box_middle">
                        <div className="ezy_comment_box_form">
                          <input
                            className="ezy_comment_box_inpt"
                            placeholder="Write a reply…"
                            value={commentBody}
                            onChange={(e) => setCommentBody(e.target.value)}
                          />
                          <button type="button" className="ezy_comment_box_submit" onClick={() => addComment(post.id)}>
                            Send
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </article>
              ))
            )}
          </div>

          {/* Right: members */}
          <div className="ezy-community-feedright">
            <h2 className="ezy_community_members_titl">
              Members <span style={{ color: 'var(--ezyGray500)' }}>: {group.memberCount}</span>
            </h2>
            {members.length === 0 ? (
              <p className="_feed_post_body">No members yet.</p>
            ) : (
              members.map((m, i) => (
                <div key={i} className="_mbr">
                  <span className="_mbr_img">{initial(m.name)}</span>
                  <span className="_mbr_name">{m.name}</span>
                  <span className="_mbr_posts">{m.posts ?? 0} Posts</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}