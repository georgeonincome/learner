'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn, signUp, safeCallbackUrl } from '@/lib/auth-client'

/**
 * Reference-shaped auth forms, kept as an alternative to the default forms.
 * The markup mirrors the reference login/signup pages but is styled with the
 * same Tailwind classes as the live sign-in surface (screenshot 032910).
 * The reference renders these client-side, so the wiring below is our own.
 */

const COL = 'col-xl-12 col-lg-12 col-md-12 col-sm-12'
const inputCls =
  'h-[50px] w-full rounded-[5px] border border-[#e8e8e8] bg-white px-4 text-[14px] text-[#323362] placeholder:text-[#9a9aa5] focus:border-[#6662ff] focus:outline-none focus:ring-1 focus:ring-[#6662ff]'
const labelCls = 'mb-2 block text-[14px] font-medium text-[#323362]'

function Field({
  id,
  label,
  type = 'text',
  placeholder,
  autoComplete,
  value,
  onChange,
  error,
}: {
  id: string
  label: string
  type?: string
  placeholder?: string
  autoComplete?: string
  value: string
  onChange: (v: string) => void
  error?: string
}) {
  return (
    <div className="_login_page_form_top mb-5">
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      <div className="ant-form-item">
        <div className="ant-row ant-form-item-row">
          <div className="ant-col ant-form-item-control">
            <div className="ant-form-item-control-input">
              <div className="ant-form-item-control-input-content">
                <input
                  id={id}
                  placeholder={placeholder}
                  autoComplete={autoComplete}
                  aria-required="true"
                  type={type}
                  value={value}
                  onChange={(e) => onChange(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      {error ? (
        <p style={{ color: '#dc2626' }} role="alert" className="mt-1 text-[13px]">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function RefLoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const callbackUrl =
    typeof window !== 'undefined'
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
      setError(err instanceof Error ? err.message : 'Sign in failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="ant-form ant-form-horizontal _login_page_form" onSubmit={handleSubmit} noValidate>
      <div className="row">
        <div className={COL}>
          <Field id="email" label="Email" type="text" placeholder="Email" autoComplete="email" value={email} onChange={setEmail} />
        </div>
        <div className={COL}>
          <Field id="password" label="Password" type="password" placeholder="Password" autoComplete="current-password" value={password} onChange={setPassword} />
          <div className="_login_page_form_top mb-6">
            <Link href="/reset-password" className="text-[13px] text-[#0d6efd] hover:underline">
              Forgot password ?
            </Link>
          </div>
        </div>
      </div>
      <div className="row">
        <div className={COL}>
          <div className="_login_page_form_top">
            <button
              type="submit"
              disabled={loading}
              className="h-[49px] w-full rounded-[5px] bg-[#6662ff] text-[15px] font-semibold text-white transition-colors hover:bg-[#5753f0] disabled:opacity-60"
            >
              {loading ? 'Signing in…' : 'Signin'}
            </button>
          </div>
        </div>
      </div>
      {error ? (
        <div className="row">
          <div className={COL}>
            <div className="_login_page_form_top">
              <span role="alert" className="_login_page_form_error mt-3 block text-[13px] text-red-600">
                {error}
              </span>
            </div>
          </div>
        </div>
      ) : null}
      <div className="row">
        <div className={COL}>
          <div className="_login_page_form_top mt-5 text-center">
            <Link href="/signup" className="text-[13px] text-[#0d6efd] hover:underline">
              You don&apos;t have an account?
            </Link>
          </div>
        </div>
      </div>
    </form>
  )
}

export function RefSignupForm() {
  const router = useRouter()
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!firstName.trim() || !lastName.trim()) {
      setError('Please enter your first and last name.')
      return
    }
    setLoading(true)
    try {
      await signUp(email, password, { firstName: firstName.trim(), lastName: lastName.trim() })
      // Reference requires a verified email before access (is_auth_require_verified_email=1).
      router.push('/verify')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form className="ant-form ant-form-horizontal _login_page_form" onSubmit={handleSubmit} noValidate>
      <div className="row">
        <div className="col-xl-6 col-lg-6 col-md-12 col-sm-12">
          <Field id="first_name" label="First Name" placeholder="First Name" autoComplete="given-name" value={firstName} onChange={setFirstName} />
        </div>
        <div className="col-xl-6 col-lg-6 col-md-12 col-sm-12">
          <Field id="last_name" label="Last Name" placeholder="Last Name" autoComplete="family-name" value={lastName} onChange={setLastName} />
        </div>
        <div className={COL}>
          <Field id="email" label="Email" type="email" placeholder="Email" autoComplete="email" value={email} onChange={setEmail} />
        </div>
        <div className="col-md-12 col-sm-12">
          <Field id="password" label="Password" type="password" placeholder="Password" autoComplete="new-password" value={password} onChange={setPassword} error={error} />
        </div>
      </div>
      <div className="row">
        <div className={`${COL} _mar_b20`} />
      </div>
      <div className="row">
        <div className={COL}>
          <div className="_login_page_form_top">
            <button
              type="submit"
              disabled={loading}
              className="h-[49px] w-full rounded-[5px] bg-[#6662ff] text-[15px] font-semibold text-white transition-colors hover:bg-[#5753f0] disabled:opacity-60"
            >
              {loading ? 'Signing up…' : 'Signup'}
            </button>
          </div>
        </div>
      </div>
      <div className="row">
        <div className={COL}>
          <div className="_login_page_form_top mt-5 text-center">
            <Link href="/login" className="text-[13px] text-[#0d6efd] hover:underline">
              Already have an account ?
            </Link>
          </div>
        </div>
      </div>
    </form>
  )
}
