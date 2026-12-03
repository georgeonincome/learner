import { z } from 'zod'
import { query, getTursoClient } from '@/lib/turso'

/**
 * CRM lead pipeline service (Master Spec Part 11).
 *
 * A lead is a prospective customer captured from any surface (contact form,
 * diagnostic, consultation, corporate inquiry, lead magnet, course/coaching
 * interest) or created manually by staff. Leads move through a configurable
 * sales pipeline, can be assigned to a staff member, carry a follow-up date and
 * an activity/notes history, and are marked won/lost on conversion.
 *
 * All persistence is Turso. Nothing here fabricates data.
 */

export const LEAD_STAGES = [
  'new',
  'contacted',
  'qualified',
  'consultation_booked',
  'proposal_sent',
  'negotiation',
  'won',
  'lost',
] as const
export type LeadStage = (typeof LEAD_STAGES)[number]

export const LEAD_STAGE_LABELS: Record<LeadStage, string> = {
  new: 'New',
  contacted: 'Contacted',
  qualified: 'Qualified',
  consultation_booked: 'Consultation booked',
  proposal_sent: 'Proposal sent',
  negotiation: 'Negotiation',
  won: 'Won',
  lost: 'Lost',
}

export interface LeadRow {
  id: string
  name: string
  email: string
  phone: string
  business: string
  country: string
  source: string
  interest: string
  budget: string
  stage: string
  status: string
  assigned_to: string | null
  follow_up_date: string | null
  value: number
  notes: string
  created_at: string
  updated_at: string
  converted_at: string | null
}

export interface LeadNoteRow {
  id: string
  lead_id: string
  author_id: string | null
  kind: string
  body: string
  created_at: string
}

export const createLeadSchema = z.object({
  name: z.string().max(200).optional(),
  email: z.string().email(),
  phone: z.string().max(40).optional(),
  business: z.string().max(200).optional(),
  country: z.string().max(80).optional(),
  source: z.string().max(120).optional(),
  interest: z.string().max(500).optional(),
  budget: z.string().max(80).optional(),
  stage: z.enum(LEAD_STAGES).optional(),
  assigned_to: z.string().max(200).optional(),
  follow_up_date: z.string().max(40).optional(),
  value: z.number().nonnegative().optional(),
  notes: z.string().max(2000).optional(),
})

export const updateLeadSchema = z.object({
  name: z.string().max(200).optional(),
  email: z.string().email().optional(),
  phone: z.string().max(40).optional(),
  business: z.string().max(200).optional(),
  country: z.string().max(80).optional(),
  interest: z.string().max(500).optional(),
  budget: z.string().max(80).optional(),
  stage: z.enum(LEAD_STAGES).optional(),
  status: z.enum(['open', 'archived']).optional(),
  assigned_to: z.string().max(200).nullable().optional(),
  follow_up_date: z.string().max(40).nullable().optional(),
  value: z.number().nonnegative().optional(),
  notes: z.string().max(2000).optional(),
})

export const leadNoteSchema = z.object({
  body: z.string().min(1).max(4000),
  kind: z.enum(['note', 'call', 'email', 'meeting']).optional(),
})

function newId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

export interface ListLeadsOptions {
  stage?: string
  status?: string
  assignedTo?: string
  search?: string
  limit?: number
  offset?: number
}

export async function listLeads(opts: ListLeadsOptions = {}): Promise<{ items: LeadRow[]; total: number }> {
  const where: string[] = []
  const args: unknown[] = []
  if (opts.stage && opts.stage !== 'all') {
    where.push('stage = ?')
    args.push(opts.stage)
  }
  if (opts.status && opts.status !== 'all') {
    where.push('status = ?')
    args.push(opts.status)
  } else if (!opts.status) {
    where.push("status = 'open'")
  }
  if (opts.assignedTo) {
    where.push('assigned_to = ?')
    args.push(opts.assignedTo)
  }
  if (opts.search) {
    where.push('(name LIKE ? OR email LIKE ? OR business LIKE ? OR phone LIKE ?)')
    const q = `%${opts.search}%`
    args.push(q, q, q, q)
  }
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : ''
  const limit = Math.min(Math.max(opts.limit ?? 100, 1), 500)
  const offset = Math.max(opts.offset ?? 0, 0)

  const totalRows = await query<{ n: number }>(`SELECT COUNT(*) AS n FROM leads ${clause}`, args as never[])
  const total = Number(totalRows[0]?.n ?? 0)
  const items = await query<LeadRow>(
    `SELECT * FROM leads ${clause} ORDER BY
       CASE stage WHEN 'won' THEN 0 WHEN 'negotiation' THEN 1 WHEN 'proposal_sent' THEN 2
                  WHEN 'consultation_booked' THEN 3 WHEN 'qualified' THEN 4 WHEN 'contacted' THEN 5
                  WHEN 'new' THEN 6 ELSE 7 END,
       follow_up_date IS NULL, follow_up_date ASC, created_at DESC
     LIMIT ? OFFSET ?`,
    [...args, limit, offset] as never[],
  )
  return { items, total }
}

export async function getLead(id: string): Promise<{ lead: LeadRow; notes: LeadNoteRow[] } | null> {
  const leadRows = await query<LeadRow>('SELECT * FROM leads WHERE id = ? LIMIT 1', [id])
  const lead = leadRows[0]
  if (!lead) return null
  const notes = await query<LeadNoteRow>(
    'SELECT * FROM lead_notes WHERE lead_id = ? ORDER BY created_at ASC',
    [id],
  )
  return { lead, notes }
}

export async function createLead(input: z.infer<typeof createLeadSchema>): Promise<LeadRow> {
  const id = newId('lead')
  const stage = input.stage ?? 'new'
  await getTursoClient().execute({
    sql: `INSERT INTO leads
      (id, name, email, phone, business, country, source, interest, budget, stage, status, assigned_to, follow_up_date, value, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?, ?, ?, datetime('now'), datetime('now'))`,
    args: [
      id,
      input.name ?? '',
      input.email,
      input.phone ?? '',
      input.business ?? '',
      input.country ?? '',
      input.source ?? 'manual',
      input.interest ?? '',
      input.budget ?? '',
      stage,
      input.assigned_to ?? null,
      input.follow_up_date ?? null,
      input.value ?? 0,
      input.notes ?? '',
    ],
  })
  const created = await query<LeadRow>('SELECT * FROM leads WHERE id = ? LIMIT 1', [id])
  return created[0]!
}

export async function updateLead(
  id: string,
  patch: z.infer<typeof updateLeadSchema>,
  actorId?: string,
): Promise<LeadRow | null> {
  const existingRows = await query<LeadRow>('SELECT * FROM leads WHERE id = ? LIMIT 1', [id])
  const existing = existingRows[0]
  if (!existing) return null

  const fields: string[] = []
  const args: unknown[] = []
  const map: Record<string, unknown> = {
    name: patch.name,
    email: patch.email,
    phone: patch.phone,
    business: patch.business,
    country: patch.country,
    interest: patch.interest,
    budget: patch.budget,
    stage: patch.stage,
    status: patch.status,
    assigned_to: patch.assigned_to,
    follow_up_date: patch.follow_up_date,
    value: patch.value,
    notes: patch.notes,
  }
  for (const [key, val] of Object.entries(map)) {
    if (val !== undefined) {
      fields.push(`${key} = ?`)
      args.push(val)
    }
  }

  // Stage / status transitions maintain converted_at automatically.
  if (patch.stage === 'won' && existing.stage !== 'won') {
    fields.push("converted_at = datetime('now')")
  }
  if (patch.stage && patch.stage !== 'won' && existing.stage === 'won') {
    fields.push('converted_at = NULL')
  }
  fields.push("updated_at = datetime('now')")
  args.push(id)

  await getTursoClient().execute({ sql: `UPDATE leads SET ${fields.join(', ')} WHERE id = ?`, args: args as never[] })

  // Record stage/assignment changes in the activity history.
  if (actorId) {
    if (patch.stage && patch.stage !== existing.stage) {
      await addLeadNote(id, actorId, 'stage_change', `Stage moved from ${existing.stage} to ${patch.stage}`)
    }
    if (patch.assigned_to !== undefined && patch.assigned_to !== existing.assigned_to) {
      await addLeadNote(id, actorId, 'assignment', patch.assigned_to ? `Assigned to ${patch.assigned_to}` : 'Assignment cleared')
    }
  }

  const updated = await query<LeadRow>('SELECT * FROM leads WHERE id = ? LIMIT 1', [id])
  return updated[0] ?? null
}

export async function addLeadNote(
  leadId: string,
  authorId: string | null,
  kind: string,
  body: string,
): Promise<LeadNoteRow> {
  const id = newId('note')
  await getTursoClient().execute({
    sql: `INSERT INTO lead_notes (id, lead_id, author_id, kind, body, created_at)
          VALUES (?, ?, ?, ?, ?, datetime('now'))`,
    args: [id, leadId, authorId, kind, body],
  })
  const rows = await query<LeadNoteRow>('SELECT * FROM lead_notes WHERE id = ? LIMIT 1', [id])
  return rows[0]!
}

export interface LeadStats {
  total: number
  open: number
  won: number
  lost: number
  pipelineValue: number
  wonValue: number
  byStage: Record<string, number>
}

export async function leadStats(): Promise<LeadStats> {
  const rows = await query<{ stage: string; status: string; n: number; value: number }>(
    `SELECT stage, status, COUNT(*) AS n, COALESCE(SUM(value), 0) AS value FROM leads GROUP BY stage, status`,
  )
  const byStage: Record<string, number> = {}
  let total = 0
  let open = 0
  let won = 0
  let lost = 0
  let pipelineValue = 0
  let wonValue = 0
  for (const r of rows) {
    const n = Number(r.n ?? 0)
    const v = Number(r.value ?? 0)
    total += n
    if (r.status === 'archived') continue
    byStage[r.stage] = (byStage[r.stage] ?? 0) + n
    if (r.stage === 'won') {
      won += n
      wonValue += v
    } else if (r.stage === 'lost') {
      lost += n
    } else {
      open += n
      pipelineValue += v
    }
  }
  return { total, open, won, lost, pipelineValue, wonValue, byStage }
}

/**
 * Convert a captured form submission into a lead. Called from the public form
 * handler for lead-bearing form types. Idempotent per (email, source): if an
 * open lead already exists for that email+source it is returned unchanged.
 */
export async function recordLeadFromSubmission(input: {
  email: string
  source: string
  name?: string
  business?: string
  country?: string
  interest?: string
  budget?: string
  notes?: string
}): Promise<LeadRow> {
  const existing = await query<LeadRow>(
    `SELECT * FROM leads WHERE email = ? AND source = ? AND status = 'open' ORDER BY created_at DESC LIMIT 1`,
    [input.email, input.source],
  )
  if (existing[0]) return existing[0]
  return createLead({
    email: input.email,
    source: input.source,
    name: input.name,
    business: input.business,
    country: input.country,
    interest: input.interest,
    budget: input.budget,
    notes: input.notes,
    stage: 'new',
  })
}