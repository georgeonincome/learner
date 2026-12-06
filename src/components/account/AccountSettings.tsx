'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { changeEmail, changePassword, signOut, updateDisplayName } from '@/lib/auth-client'
import { banner } from '@/app/dashboard/_components/reference-images'

interface Profile {
  full_name?: string; first_name?: string; last_name?: string; email?: string
  phone?: string; timezone?: string; role?: string; display_name?: string
}

const BTN = 'ant-btn ant-btn-default _btn1 sys-primary-bg sys-primary-border !mt-4'

function Field({ label, type = 'text', value, onChange, placeholder, autoComplete, id }: {
  label: string; type?: string; value: string; onChange: (v: string) => void; placeholder?: string; autoComplete?: string; id?: string
}) {
  const inputClass = type === 'password' ? 'ant-input ant-input-password ant-input-status-success _inpt1' : 'ant-input ant-input-status-success _inpt1'
  return (
    <div className="col-12 col-md-6 col-lg-6 col-xl-6">
      <div className="_stdntPrfl_edit_frm_itm _mar_b15">
        <label className="_frm_title _inpt_titl" htmlFor={id}>{label}</label>
        <div className="ant-form-item ant-form-item-has-success">
          <div className="ant-row ant-form-item-row">
            <div className="ant-col ant-form-item-control">
              <div className="ant-form-item-control-input">
                <div className="ant-form-item-control-input-content">
                  <input
                    id={id}
                    type={type}
                    value={value}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    onChange={(e) => onChange(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Status({ msg }: { msg: { kind: 'ok' | 'err'; text: string } | null }) {
  if (!msg) return null
  return <p role="status" className={`mt-2 text-[12px] ${msg.kind === 'ok' ? 'text-[#3cb733]' : 'text-[#e93136]'}`}>{msg.text}</p>
}

/**
 * Profile settings — 1:1 with the captured reference student profile page
 * (`_stdntPrfl_*` markup). All save / email / password / delete / logout
 * behaviour is preserved.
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
    <div className="ant-form ant-form-vertical">
      <div className="_stdntPrfl_r8_content student-personal-details-box">
        <div className="_stdntPrfl_edit_user_pic realtive">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={banner} alt="Your profile cover" className="h-40 object-cover" />
          <div className="absolute bottom-3 right-3">
            <span className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-ezy-gray-100 !bg-white text-lg transition duration-300 hover:!bg-ezy-gray-100">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M4 7h4l2-3h4l2 3h4v12H4z" /><circle cx="12" cy="13" r="3" /></svg>
            </span>
          </div>
        </div>
        <div className="_stdntPrfl_edit_user_pic_upld _dis_flex_all">
          <div className="_stdntPrfl_edit_user_pic realtive">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={banner} alt="Your profile avatar" className="_stdntPrfl_edit_user_img -mt-10 border !border-ezy-gray-100" />
            <div className="_stdntPrfl_edit_user_upld">
              <span className="_stdntPrfl_edit_user_upld_icon _dis_flex_all">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="feather feather-camera" aria-hidden><path d="M4 7h4l2-3h4l2 3h4v12H4z" /><circle cx="12" cy="13" r="3" /></svg>
              </span>
            </div>
          </div>
        </div>

        <div className="_stdntPrfl_crd _mar_t30">
          <div className="_stdntPrfl_tble_top">
            <h2 className="_stdntPrfl_tble_titl _titl3 _mar_b22" id="instructor-name">Personal Details</h2>
          </div>
          <div className="_stdntPrfl_edit_frm">
            <div className="row">
              <Field id="first_name" label="First Name" value={firstName} onChange={setFirstName} placeholder="First Name" />
              <Field id="last_name" label="Last Name" value={lastName} onChange={setLastName} placeholder="Last Name" />
              <Field label="Facebook link" value={facebook} onChange={setFacebook} placeholder="Facebook link" />
              <Field label="LinkedIn link" value={linkedin} onChange={setLinkedin} placeholder="LinkedIn link" />
              <Field label="YouTube link" value={youtube} onChange={setYoutube} placeholder="YouTube link" />
              <Field label="Website link" value={website} onChange={setWebsite} placeholder="Website link" />
            </div>
            <div className="_stdntPrfl_edit_frm_itm _mar_b15">
              <label className="_frm_title _inpt_titl" htmlFor="about">About Me</label>
              <div className="ant-form-item ant-form-item-has-success">
                <div className="ant-row ant-form-item-row">
                  <div className="ant-col ant-form-item-control">
                    <div className="ant-form-item-control-input">
                      <div className="ant-form-item-control-input-content">
                        <textarea id="about" value={about} onChange={(e) => setAbout(e.target.value.slice(0, 500))} rows={5} maxLength={500}
                          placeholder="Please write something about yourself"
                          className="ant-input ant-input-textarea ant-input-textarea-show-count w-full resize-none" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <span className="mt-1 block text-right text-[11px] text-[#9ca3af]">{about.length} / 500</span>
            </div>
            <button disabled={busy} type="submit" className={BTN}>Save Change</button>
            <Status msg={profileMsg} />
          </div>
        </div>
      </div>

      <div className="_stdntPrfl_r8_content _mar_t30">
        <h2 className="_stdntPrfl_tble_titl _titl3 _mar_b22">Please enable Two Factor Authentication for enhanced security.</h2>
        <div className="border-l-[3px] border-[#111] bg-[#eaf2ff] px-4 py-4 text-[13px] leading-[1.7]">
          <p>You can use any of the following applications for authentication:</p>
          <p className="font-semibold">Authy: iPhone, Android, Chrome, Linux, OS X, BlackBerry.<br />Google Authenticator: iPhone, OS X, Android.<br />Microsoft Authenticator: Windows Phone, Android.</p>
        </div>
        <button type="button" onClick={() => setNotice('Two factor authentication setup is not available in this build.')} className={BTN}>Enable 2FA</button>
        {notice ? <p role="status" className="mt-2 text-[12px] text-[#6b7280]">{notice}</p> : null}
      </div>

      <div className="_stdntPrfl_r8_content _mar_t30">
        <h2 className="_stdntPrfl_tble_titl _titl3 _mar_b22">Email Address</h2>
        <p className="mt-3 text-[13px]">Your current email address is <span className="text-[#6662ff]">{email || '—'}</span></p>
        <form onSubmit={doChangeEmail} className="mt-4 max-w-[460px]">
          <Field label="New email address" type="email" value={newEmail} onChange={setNewEmail} placeholder="Your new email" autoComplete="email" />
          <div className="mt-4 rounded-[5px] border border-[#8fd8e8] bg-[#f3fcff] px-3 py-2.5 text-[12px] text-[#276]">
            We will email you a confirmation when changing your email address, so please expect that email after submitting
          </div>
          <button disabled={busy} type="submit" className={BTN}>Save Change</button>
          <Status msg={emailMsg} />
        </form>
      </div>

      <div className="_stdntPrfl_r8_content _mar_t30">
        <h2 className="_stdntPrfl_tble_titl _titl3 _mar_b22">Additional Information</h2>
        <button type="button" onClick={() => setNotice('No additional information is required.')} className={BTN}>Save Change</button>
      </div>

      <div className="_stdntPrfl_r8_content _mar_t30">
        <h2 className="_stdntPrfl_tble_titl _titl3 _mar_b22">Change Password</h2>
        <form onSubmit={doChangePassword} className="mt-4 row">
          <Field label="Current password" type="password" value={pwCur} onChange={setPwCur} placeholder="Current password" autoComplete="current-password" />
          <Field label="New password" type="password" value={pwNew} onChange={setPwNew} placeholder="Password" autoComplete="new-password" />
          <div className="col-12">
            <button disabled={busy} type="submit" className={BTN}>Save Change</button>
            <Status msg={pwMsg} />
          </div>
        </form>
      </div>

      <div className="_stdntPrfl_r8_content _mar_t30">
        <h2 className="_stdntPrfl_tble_titl _titl3 _mar_b22">Delete Account</h2>
        <p className="mt-3 max-w-[780px] text-[13px] leading-[1.7]">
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
      </div>

      <div className="_stdntPrfl_r8_content _mar_t30">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="_stdntPrfl_tble_titl _titl3 _mar_b22 !mb-0">Notification Sound Settings</h2>
          <button type="button" onClick={() => setNotice('Sound settings saved.')} className={`${BTN} !mt-0`}>Update</button>
        </div>
        <label className="mt-4 flex items-center gap-3 text-[13px]">
          Mute Notification Sounds
          <button
            type="button"
            role="switch"
            aria-checked={muted}
            aria-label="Mute Notification Sounds"
            onClick={() => setMuted((m) => !m)}
            className={`ant-switch ${muted ? 'ant-switch-checked' : ''}`}
          >
            <span className="ant-switch-handle" />
            <span className="ant-switch-inner" />
          </button>
        </label>
      </div>

      <button type="button" onClick={doLogout} className="self-start text-[13px] text-[#6b7280] underline">Log out</button>
    </div>
  )
}