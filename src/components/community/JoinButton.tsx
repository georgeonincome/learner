'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'

interface MembershipStatus {
  joined: boolean
  status: 'active' | 'inactive' | null
  role: 'member' | 'moderator' | 'admin' | null
  joinedAt: string | null
  canLeave: boolean
}

interface JoinState {
  signedIn: boolean
  membership: MembershipStatus | null
  access: string | null
  entitlementRequired: boolean
  hasEntitlement: boolean
  canJoin: boolean
  reason: string
}

const SIGNED_OUT: JoinState = {
  signedIn: false, membership: null, access: null,
  entitlementRequired: false, hasEntitlement: false, canJoin: false, reason: 'signed_out',
}

/**
 * Membership control for a community space. All state comes from the
 * session-scoped membership API; free groups join directly, paid groups show
 * a purchase gate until an entitlement exists. Joining never grants access.
 */
export function JoinButton({ spaceId }: { spaceId: string }) {
  const router = useRouter()
  const [state, setState] = useState<JoinState | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    setError(null)
    try {
      const res = await fetch(`/api/community/members?spaceId=${encodeURIComponent(spaceId)}`, {
        cache: 'no-store',
      })
      const data = (await res.json()) as JoinState & { error?: string; signedIn?: boolean }
      if (res.status === 401 || data.signedIn === false) { setState(SIGNED_OUT); return }
      if (!res.ok) throw new Error(data.error || 'Could not check membership')
      setState(data)
    } catch (err) {
      setState(null)
      setError(err instanceof Error ? err.message : 'Could not check membership')
    }
  }, [spaceId])

  useEffect(() => { void load() }, [load])

  async function join() {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch('/api/community/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ spaceId }),
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) throw new Error(data.error || 'Could not join this group')
      await load()
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not join this group')
    } finally {
      setBusy(false)
    }
  }

  async function leave() {
    setBusy(true)
    setError(null)
    try {
      const res = await fetch(`/api/community/members?spaceId=${encodeURIComponent(spaceId)}`, {
        method: 'DELETE',
      })
      const data = (await res.json()) as { error?: string }
      if (!res.ok) throw new Error(data.error || 'Could not leave this group')
      await load()
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not leave this group')
    } finally {
      setBusy(false)
    }
  }

  if (error) {
    return (
      <div className="flex flex-wrap items-center gap-3" aria-live="polite">
        <p className="text-sm text-[#ef4444]">{error}</p>
        <Button variant="outline" size="sm" onClick={() => void load()}>Retry</Button>
      </div>
    )
  }

  if (state === null) {
    return <p className="text-sm text-text-muted" aria-live="polite">Checking membership…</p>
  }

  if (!state.signedIn) {
    return (
      <div className="flex flex-wrap items-center gap-3" aria-live="polite">
        <Link href="/login" className="no-underline rounded-md bg-primary px-4 py-2 text-sm font-medium text-[#151515] hover:bg-primary-hover">
          Sign in to join
        </Link>
        <span className="text-sm text-text-muted">You need an account to join a group.</span>
      </div>
    )
  }

  if (state.reason === 'space_unavailable') {
    return <p className="text-sm text-text-muted" aria-live="polite">This group is not open for membership.</p>
  }

  if (state.membership?.joined) {
    return (
      <div className="flex flex-wrap items-center gap-3" aria-live="polite">
        <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">✓ Joined</span>
        {state.membership.role === 'admin' && (
          <span className="text-sm text-text-muted">Group admin</span>
        )}
        {state.membership.canLeave && (
          <Button variant="outline" size="sm" disabled={busy} onClick={() => void leave()}>
            {busy ? 'Leaving…' : 'Leave group'}
          </Button>
        )}
      </div>
    )
  }

  if (state.entitlementRequired && !state.hasEntitlement) {
    return (
      <div className="rounded-md border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-4 py-3" aria-live="polite">
        <p className="text-sm font-medium text-text-primary">Access pending</p>
        <p className="mt-1 text-sm text-text-secondary">
          This is a paid group. Complete your purchase to verify access, then return here to join.
          Membership is not granted until your purchase is confirmed.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-3" aria-live="polite">
      <Button variant="primary" size="sm" disabled={busy || !state.canJoin} onClick={() => void join()}>
        {busy ? 'Joining…' : 'Join group'}
      </Button>
      {state.entitlementRequired && (
        <span className="text-sm text-text-muted">Purchase verified — you can join.</span>
      )}
    </div>
  )
}
