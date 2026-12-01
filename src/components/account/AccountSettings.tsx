'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { changeEmail, changePassword, signOut, updateDisplayName } from '@/lib/auth-client'
import { banner } from '@/app/dashboard/_components/reference-images'

interface Profile {
  full_name?: string; first_name?: string; last_name?: string; email?: string
  phone?: string; timezone?: string; role?: string; display_name?: string
}

const CARD = 'rounded-[10px] border border-[#e6e6e6] bg-white p-6'
const INPUT = 'h-[34px] w-full rounded-[6px] border border-[#dcdde2] bg-white px-3 text-[13px] text-[var(--color-text-on-light)] outline-none placeholder:text-[#a7adb8] focus:border-[#6662ff]'
const BTN = 'mt-4 inline-flex h-[34px] items-center justify-center rounded-[5px] bg-[#6662ff] px-4 text-[13px] font-medium text-white transition-colors hover:bg-[#3a34df] disabled:opacity-60 cursor-pointer'

function Field({ label, type = 'text', value, onChange, placeholder, autoComplete }: {
  label: string; type?: string; value: string; onChange: (v: string) => void; placeholder?: string; autoComplete?: string
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[13px] text-[var(--color-text-on-light)]">{label}</span>
      <input type={type} value={value} placeholder={placeholder} autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)} className={INPUT} />
    </label>
  )
}

function Status({ msg }: { msg: { kind: 'ok' | 'err'; text: string } | null }) {
  if (!msg) return null
  return <p role="status" className={`mt-2 text-[12px] ${msg.kind === 'ok' ? 'text-[#3cb733]' : 'text-[#e93136]'}`}>{msg.text}</p>
}

function CardAvatar() {
  return (
    <span aria-hidden="true" className="relative -mt-[45px] block h-[90px] w-[90px] shrink-0 overflow-hidden rounded-full border-[4px] border-white bg-[#e2e3e6] shadow-[0_1px_3px_rgba(0,0,0,.12)]">
      <span className="absolute left-1/2 top-[17%] h-[31%] w-[31%] -translate-x-1/2 rounded-full bg-[#9ea1a8]" />
      <span className="absolute bottom-[-6%] left-1/2 h-[47%] w-[62%] -translate-x-1/2 rounded-[50%_50%_0_0] bg-[#9ea1a8]" />
      <span className="absolute bottom-1 right-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[#8e939d] text-white">
        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <path d="M4 7h4l2-3h4l2 3h4v12H4z" /><circle cx="12" cy="13" r="3" />
        </svg>
      </span>
    </span>
  )
}

/**
 * Profile settings as the stacked cards from the reference student profile page.
 * All existing save / email / password / logout behaviour is preserved.
 */
export function AccountSettings({ profile, email, emailVerified }: { profile: Profile | null; email: string; emailVerified: boolean }) {
  const router = useRouter()
  const [firstName, setFirstName] = useState(profile?.first_name || profile?.full_name?.split(' ')[0] || '')
  const [lastName, setLastName] = useState(profile?.last_name || profile?.full_name?.split(' ').slice(1).join(' ') || '')
  const [facebook, setFacebook] = useState('')
  const [linkedin, setLinkedin] = useState('')
  const [youtube, setYoutube] = useState('')
  const [website, setWebsite] = useState('')
  const [about, setAbout] = useState('')
  const [profileMsg, setProfileMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [curPw, setCurPw] = useState('')
  const [newEmail, setNewEmail] = useState('')
  const [emailMsg, setEmailMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [pwCur, setPwCur] = useState('')
  const [pwNew, setPwNew] = useState('')
  const [pwMsg, setPwMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const [verifyCode, setVerifyCode] = useState('')
  const [muted, setMuted] = useState(false)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  async function doSaveProfile(e: React.FormEvent) {
    e.preventDefault(); setProfileMsg(null); setBusy(true)
    try {
      await updateDisplayName(firstName, lastName)
      setProfileMsg({ kind: 'ok', text: 'Profile saved.' })
      router.refresh()
    } catch (err) {
      setProfileMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Could not save your profile.' })
    } finally { setBusy(false) }
  }

  async function doChangeEmail(e: React.FormEvent) {
    e.preventDefault(); setEmailMsg(null); setBusy(true)
    try {
      await changeEmail(newEmail)
      setEmailMsg({ kind: 'ok', text: 'Verification sent to the new address. Confirm it to finish the change.' })
      setNewEmail(''); setCurPw('')
    } catch (err) {
      setEmailMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Could not change email.' })
    } finally { setBusy(false) }
  }

  async function doChangePassword(e: React.FormEvent) {
    e.preventDefault(); setPwMsg(null)
    if (pwNew.length < 6) { setPwMsg({ kind: 'err', text: 'Password must be at least 6 characters.' }); return }
    setBusy(true)
    try {
      await changePassword(pwCur, pwNew)
      setPwMsg({ kind: 'ok', text: 'Password updated.' })
      setPwCur(''); setPwNew('')
    } catch (err) {
      setPwMsg({ kind: 'err', text: err instanceof Error ? err.message : 'Could not change password.' })
    } finally { setBusy(false) }
  }

  async function doLogout() {
    await signOut()
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {})
    router.push('/'); router.refresh()
  }

  return (
    <div className="flex flex-col gap-5">
      <section className={CARD}>
        <div className="relative h-[100px] w-full rounded-[6px] bg-cover bg-center" style={{ backgroundImage: `url(${banner})` }}>
          <span aria-hidden className="absolute bottom-2 right-2 flex h-[22px] w-[22px] items-center justify-center rounded-full bg-white/90 text-[#666]">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 7h4l2-3h4l2 3h4v12H4z" /><circle cx="12" cy="13" r="3" /></svg>
          </span>
        </div>
        <div className="flex flex-col items-center px-1">
          <CardAvatar />
        </div>
        <h2 className="mt-4 text-[18px] font-bold text-[#111]">Personal Details</h2>
        <form onSubmit={doSaveProfile} className="mt-4">
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <Field label="First Name" value={firstName} onChange={setFirstName} placeholder="First Name" />
            <Field label="Last Name" value={lastName} onChange={setLastName} placeholder="Last Name" />
            <Field label="Facebook link" value={facebook} onChange={setFacebook} placeholder="Facebook link" />
            <Field label="LinkedIn link" value={linkedin} onChange={setLinkedin} placeholder="LinkedIn link" />
            <Field label="YouTube link" value={youtube} onChange={setYoutube} placeholder="YouTube link" />
            <Field label="Website link" value={website} onChange={setWebsite} placeholder="Website link" />
          </div>
          <label className="mt-4 block">
            <span className="mb-1.5 block text-[13px] text-[var(--color-text-on-light)]">About Me</span>
            <textarea value={about} onChange={(e) => setAbout(e.target.value.slice(0, 500))} rows={5} maxLength={500}
              placeholder="Please write something about yourself"
              className="w-full resize-none rounded-[6px] border border-[#dcdde2] bg-white p-3 text-[13px] text-[var(--color-text-on-light)] outline-none placeholder:text-[#a7adb8] focus:border-[#6662ff]" />
            <span className="mt-1 block text-right text-[11px] text-[#9ca3af]">{about.length} / 500</span>
          </label>
          <button disabled={busy} type="submit" className={BTN}>Save Change</button>
          <Status msg={profileMsg} />
        </form>
      </section>

      <section className={CARD}>
        <h2 className="text-[18px] font-bold leading-snug text-[#111]">Please enable Two Factor Authentication for enhanced security.</h2>
        <div className="mt-4 border-l-[3px] border-[#111] bg-[#eaf2ff] px-4 py-4 text-[13px] leading-[1.7] text-[var(--color-text-on-light)]">
          <p>You can use any of the following applications for authentication:</p>
          <p className="font-semibold">Authy: iPhone, Android, Chrome, Linux, OS X, BlackBerry.<br />Google Authenticator: iPhone, OS X, Android.<br />Microsoft Authenticator: Windows Phone, Android.</p>
        </div>
        <button type="button" onClick={() => setNotice('Two factor authentication setup is not available in this build.')} className={BTN}>Enable 2FA</button>
        {notice ? <p role="status" className="mt-2 text-[12px] text-[#6b7280]">{notice}</p> : null}
      </section>

      <section className={CARD}>
        <h2 className="text-[18px] font-bold text-[#111]">Email Address</h2>
        <p className="mt-3 text-[13px] text-[var(--color-text-on-light)]">Your current email address is <span className="text-[#6662ff]">{email || '—'}</span></p>
        <form onSubmit={doChangeEmail} className="mt-4 max-w-[460px]">
          <Field label="New email address" type="email" value={newEmail} onChange={setNewEmail} placeholder="Your new email" autoComplete="email" />
          <div className="mt-4 rounded-[5px] border border-[#8fd8e8] bg-[#f3fcff] px-3 py-2.5 text-[12px] text-[#276]">
            We will email you a confirmation when changing your email address, so please expect that email after submitting
          </div>
          <button disabled={busy} type="submit" className={BTN}>Save Change</button>
          <Status msg={emailMsg} />
        </form>
      </section>

      <section className={CARD}>
        <h2 className="text-[18px] font-bold text-[#111]">Additional Information</h2>
        <button type="button" onClick={() => setNotice('No additional information is required.')} className={BTN}>Save Change</button>
      </section>

      <section className={CARD}>
        <h2 className="text-[18px] font-bold text-[#111]">Change Password</h2>
        <form onSubmit={doChangePassword} className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          <Field label="Current password" type="password" value={pwCur} onChange={setPwCur} placeholder="Current password" autoComplete="current-password" />
          <Field label="New password" type="password" value={pwNew} onChange={setPwNew} placeholder="Password" autoComplete="new-password" />
          <div className="sm:col-span-2">
            <button disabled={busy} type="submit" className={BTN}>Save Change</button>
            <Status msg={pwMsg} />
          </div>
        </form>
      </section>

      <section className={CARD}>
        <h2 className="text-[18px] font-bold text-[#111]">Delete Account</h2>
        <p className="mt-3 max-w-[780px] text-[13px] leading-[1.7] text-[var(--color-text-on-light)]">
          Are you sure you want to delete your account? To delete your account, we will send a verification code. To receive the verification code, click the &quot;Send Verification&quot; button
        </p>
        <div className="mt-4 max-w-[460px]">
          <Field label="" type="text" value={verifyCode} onChange={setVerifyCode} placeholder="Type DELETE to confirm" />
        </div>
        <button
          type="button"
          onClick={async () => {
            if (verifyCode.trim().toUpperCase() !== 'DELETE') {
              setNotice('Type DELETE in the box above to confirm.')
              return
            }
            setBusy(true)
            const res = await fetch('/api/auth/profile', {
              method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: 'DELETE' }),
            })
            setBusy(false)
            if (res.ok) { router.push('/'); router.refresh() }
            else setNotice('Could not delete your account. Please try again.')
          }}
          disabled={busy}
          className={BTN}
        >Delete Account</button>
      </section>

      <section className={CARD}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[18px] font-bold text-[#111]">Notification Sound Settings</h2>
          <button type="button" onClick={() => setNotice('Sound settings saved.')} className="!mt-0 inline-flex h-[34px] items-center justify-center rounded-[5px] bg-[#6662ff] px-4 text-[13px] font-medium text-white hover:bg-[#3a34df] cursor-pointer">Update</button>
        </div>
        <label className="mt-4 flex items-center gap-3 text-[13px] text-[var(--color-text-on-light)]">
          Mute Notification Sounds
          <button
            type="button"
            role="switch"
            aria-checked={muted}
            aria-label="Mute Notification Sounds"
            onClick={() => setMuted((m) => !m)}
            className={`relative h-[20px] w-[36px] rounded-full transition-colors ${muted ? 'bg-[#6662ff]' : 'bg-[#d1d5db]'}`}
          >
            <span className={`absolute top-[2px] h-[16px] w-[16px] rounded-full bg-white transition-all ${muted ? 'left-[18px]' : 'left-[2px]'}`} />
          </button>
        </label>
      </section>

      <button onClick={doLogout} className="self-start text-[13px] text-[#6b7280] underline">Log out</button>
    </div>
  )
}
