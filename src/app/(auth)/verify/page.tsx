'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { verifyEmailCode, requestEmailVerification } from '@/lib/auth-client'

export const dynamic = 'force-dynamic'

export default function VerifyPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-white text-[#5b6475]">Loading…</div>}>
      <VerifyPageInner />
    </Suspense>
  )
}

function VerifyPageInner() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const token = searchParams.get('token') ?? searchParams.get('oobCode')
  const [status, setStatus] = useState<'verifying' | 'success' | 'error' | 'pending'>('verifying')
  const [message, setMessage] = useState('')
  const [resent, setResent] = useState(false)

  useEffect(() => {
    if (!token) {
      void fetch('/api/auth/me', { cache: 'no-store' })
        .then((r) => r.json())
        .then((me) => {
          setStatus(me ? 'pending' : 'error')
          setMessage(me ? '' : 'Sign in to verify your email, or open the link we sent you.')
        })
        .catch(() => { setStatus('error'); setMessage('Sign in to verify your email.') })
      return
    }
    void verifyEmailCode(token)
      .then(() => {
        setStatus('success')
        setMessage('Your email is verified. Welcome to SavvyPro!')
      })
      .catch((err) => {
        setStatus('error')
        setMessage(err instanceof Error ? err.message : 'Verification failed. The link may have expired.')
      })
  }, [token])

  async function resend() {
    try {
      const r = await requestEmailVerification()
      setResent(Boolean(r.devVerificationToken) || true)
    } catch { setResent(false) }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-white px-4 py-10">
      <div className="w-full max-w-md rounded-[12px] border border-[#e6e6e6] bg-white p-8 shadow-sm">
        {status === 'verifying' && (
          <>
            <h1 className="mb-2 text-xl font-bold text-[#323362]">Verifying email…</h1>
            <p className="text-sm text-[#5b6475]">Please wait while we confirm your email address.</p>
          </>
        )}
        {status === 'success' && (
          <>
            <h1 className="mb-2 text-xl font-bold text-[#323362]">Verified!</h1>
            <p className="mb-6 text-sm text-[#3cb733]">{message}</p>
            <Link href="/dashboard" className="inline-block rounded-[8px] bg-[#6662ff] px-5 py-2.5 text-sm font-medium text-white no-underline hover:bg-[#3a34df]">Go to dashboard</Link>
          </>
        )}
        {status === 'pending' && (
          <>
            <h1 className="mb-2 text-xl font-bold text-[#323362]">Check your email</h1>
            <p className="mb-6 text-sm text-[#5b6475]">We sent a verification link to your inbox. Click it to activate your account.</p>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => { router.push('/dashboard'); router.refresh() }} className="rounded-[8px] bg-[#6662ff] px-5 py-2.5 text-sm font-medium text-white">I&apos;ve verified — continue</button>
              <button type="button" onClick={resend} className="rounded-[8px] border border-[#d1d5db] px-5 py-2.5 text-sm font-medium text-[#323362]">{resent ? 'Sent ✓' : 'Resend email'}</button>
            </div>
          </>
        )}
        {status === 'error' && (
          <>
            <h1 className="mb-2 text-xl font-bold text-[#323362]">Verification</h1>
            <p className="mb-6 text-sm text-[#e93136]">{message}</p>
            <Link href="/login" className="inline-block rounded-[8px] bg-[#6662ff] px-5 py-2.5 text-sm font-medium text-white no-underline">Sign in</Link>
          </>
        )}
      </div>
    </div>
  )
}
