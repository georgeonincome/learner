import { describe, it, expect } from 'vitest'
import {
  createLead, listLeads, getLead, updateLead, addLeadNote, leadStats,
  recordLeadFromSubmission, LEAD_STAGES,
} from '@/lib/leads'
import { listPermissions } from '@/lib/rbac'

describe('CRM leads pipeline', () => {
  it('seeds the leads permissions', async () => {
    const perms = (await listPermissions()).map((p) => p.slug)
    expect(perms).toContain('leads.view')
    expect(perms).toContain('leads.manage')
  })

  it('creates, lists and fetches a lead', async () => {
    const email = `lead1_${Date.now()}@example.com`
    const lead = await createLead({ email, name: 'Ada', business: 'Acme', source: 'contact', value: 500 })
    expect(lead.id).toBeTruthy()
    expect(lead.stage).toBe('new')

    const list = await listLeads({ search: email })
    expect(list.items.some((l) => l.id === lead.id)).toBe(true)

    const found = await getLead(lead.id)
    expect(found?.lead.email).toBe(email)
    expect(found?.notes).toEqual([])
  })

  it('moves a lead through stages and stamps converted_at on won', async () => {
    const email = `lead2_${Date.now()}@example.com`
    const lead = await createLead({ email })
    const moved = await updateLead(lead.id, { stage: 'qualified' }, 'tester')
    expect(moved?.stage).toBe('qualified')
    expect(moved?.converted_at).toBeNull()

    const won = await updateLead(lead.id, { stage: 'won', value: 1200 }, 'tester')
    expect(won?.stage).toBe('won')
    expect(won?.converted_at).toBeTruthy()

    // stage_change activity was recorded
    const found = await getLead(lead.id)
    expect(found?.notes.some((n) => n.kind === 'stage_change')).toBe(true)
  })

  it('records notes on a lead', async () => {
    const email = `lead3_${Date.now()}@example.com`
    const lead = await createLead({ email })
    await addLeadNote(lead.id, 'tester', 'call', 'Spoke about the diagnostic package')
    const found = await getLead(lead.id)
    expect(found?.notes).toHaveLength(1)
    expect(found?.notes[0]?.body).toContain('diagnostic')
  })

  it('recordLeadFromSubmission is idempotent per email+source', async () => {
    const email = `lead4_${Date.now()}@example.com`
    const a = await recordLeadFromSubmission({ email, source: 'diagnostic', name: 'Grace' })
    const b = await recordLeadFromSubmission({ email, source: 'diagnostic', name: 'Grace' })
    expect(a.id).toBe(b.id)
  })

  it('computes pipeline stats from stored leads', async () => {
    const stats = await leadStats()
    expect(stats).toHaveProperty('byStage')
    expect(stats.total).toBeGreaterThan(0)
    expect(LEAD_STAGES).toContain('won')
  })
})