'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'

interface Settings {
  siteName: string
  tagline: string
  supportEmail: string
  supportPhone: string
  whatsapp: string
  address: string
  currency: string
  facebook: string
  linkedin: string
  twitter: string
  seoTitle: string
  seoDescription: string
  allowRegistration: boolean
  emailVerificationRequired: boolean
  maintenanceMode: boolean
}

const EMPTY: Settings = {
  siteName: '', tagline: '', supportEmail: '', supportPhone: '', whatsapp: '', address: '',
  currency: 'USD', facebook: '', linkedin: '', twitter: '', seoTitle: '', seoDescription: '',
  allowRegistration: true, emailVerificationRequired: true, maintenanceMode: false,
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Settings>(EMPTY)
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/admin/settings', { cache: 'no-store' })
      .then(async (r) => {
        if (r.status === 403) throw new Error('You do not have permission to manage platform settings.')
        if (!r.ok) throw new Error('Could not load platform settings.')
        return r.json()
      })
      .then((data: { settings: Settings | null }) => { if (data.settings) setSettings(data.settings) })
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false))
  }, [])

  function update(key: keyof Settings, value: string | boolean) {
    setSaved(false)
    setSettings({ ...settings, [key]: value })
  }

  async function save(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true); setError(''); setSaved(false)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(res.status === 403
          ? 'You do not have permission to save platform settings.'
          : (data.error ?? 'Could not save platform settings.'))
      }
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save platform settings.')
    } finally {
      setSaving(false)
    }
  }

  const text = (key: keyof Settings, label: string) => (
    <Input key={key} label={label} value={String(settings[key] ?? '')} onChange={(e) => update(key, e.target.value)} />
  )
  const check = (key: keyof Settings, label: string) => (
    <label key={key} className="flex items-center gap-2 text-sm text-text-secondary">
      <input type="checkbox" checked={Boolean(settings[key])} onChange={(e) => update(key, e.target.checked)} className="accent-primary" />
      {label}
    </label>
  )

  return (
    <div>
      <h2 className="font-heading font-bold text-2xl text-text-primary mb-6">Platform settings</h2>
      {loading ? <p className="text-text-muted text-sm mb-4">Loading settings…</p> : null}
      {error ? <p role="alert" className="mb-4 text-sm text-red-500">{error}</p> : null}
      {settings.maintenanceMode ? (
        <p role="status" className="mb-4 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-600">
          Maintenance mode is ON. New registrations show a maintenance notice; administrators can still sign in and turn it off here.
        </p>
      ) : null}
      <form onSubmit={save} className="space-y-5 max-w-2xl">
        <Card className="p-5 space-y-4">
          <h3 className="font-semibold text-text-primary">Identity & contact</h3>
          {text('siteName', 'Site name')}
          {text('tagline', 'Tagline')}
          {text('supportEmail', 'Support email')}
          {text('supportPhone', 'Support phone')}
          {text('whatsapp', 'WhatsApp')}
          {text('address', 'Address')}
          {text('currency', 'Default currency')}
        </Card>
        <Card className="p-5 space-y-4">
          <h3 className="font-semibold text-text-primary">SEO defaults & social links</h3>
          {text('seoTitle', 'Default SEO title')}
          {text('seoDescription', 'Default SEO description')}
          {text('facebook', 'Facebook URL')}
          {text('linkedin', 'LinkedIn URL')}
          {text('twitter', 'X / Twitter URL')}
        </Card>
        <Card className="p-5 space-y-4">
          <h3 className="font-semibold text-text-primary">Access & security</h3>
          {check('allowRegistration', 'Allow new registrations')}
          {check('emailVerificationRequired', 'Require email verification')}
          {check('maintenanceMode', 'Maintenance mode')}
        </Card>
        <div className="flex items-center gap-3">
          <Button type="submit" variant="primary" size="sm" disabled={saving || loading}>{saving ? 'Saving…' : 'Save settings'}</Button>
          {saved ? <span className="text-primary text-sm" role="status">Saved to the database.</span> : null}
        </div>
      </form>
    </div>
  )
}
