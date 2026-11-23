'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn, safeCallbackUrl } from '@/lib/auth-client'

const inputCls =
  'h-[50px] w-full rounded-[5px] border border-[#e8e8e8] bg-white px-4 text-[14px] text-[#323362] placeholder:text-[#9a9aa5] focus:border-[#6662ff] focus:outline-none focus:ring-1 focus:ring-[#6662ff]'
const labelCls = 'mb-2 block text-[14px] font-medium text-[#323362]'

export default function Form() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const callbackUrl = typeof window !== 'undefined'
    ? safeCallbackUrl(new URL(window.location.href).searchParams.get('callbackUrl'))
    : '/'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
      router.push(callbackUrl)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {error ? (
        <p role="alert" className="mb-4 rounded-[5px] border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">
          {error}
        </p>
      ) : null}

      <div className="mb-5">
        <label htmlFor="login-email" className={labelCls}>Email</label>
        <input
          id="login-email"
          type="email"
          placeholder="Email"
          autoComplete="email"
          aria-required="true"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={inputCls}
        />
      </div>

      <div className="mb-3">
        <label htmlFor="login-password" className={labelCls}>Password</label>
        <input
          id="login-password"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          aria-required="true"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className={inputCls}
        />
      </div>

      <div className="mb-6">
        <Link href="/reset-password" className="text-[13px] text-[#0d6efd] hover:underline">
          Forgot password ?
        </Link>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="h-[49px] w-full rounded-[5px] bg-[#6662ff] text-[15px] font-semibold text-white transition-colors hover:bg-[#5753f0] disabled:opacity-60"
      >
        {loading ? 'Signing in…' : 'Signin'}
      </button>

      <p className="mt-5 text-center text-[13px]">
        <Link href="/signup" className="text-[#0d6efd] hover:underline">
          You don&apos;t have an account?
        </Link>
      </p>
    </form>
  )
}
