# CRM Lead Pipeline (Master Spec Part 11)

## What this adds
A first-class CRM lead entity and sales pipeline, closing the gap between the
existing low-level capture tables (`form_submissions`, `lead_claims`) and a real
lead-management workflow.

## Schema — `database/migrations/0018_crm_leads.sql`
- `leads` — name, email, phone, business, country, source, interest, budget,
  `stage`, `status` (open|archived), `assigned_to`, `follow_up_date`, `value`,
  `notes`, `created_at`, `updated_at`, `converted_at`.
- `lead_notes` — activity/communication history per lead (note/call/email/
  meeting/stage_change/assignment).
- New permissions `leads.view`, `leads.manage`, granted to `super_admin` and
  `admin`.

## Pipeline stages
`new → contacted → qualified → consultation_booked → proposal_sent →
negotiation → won | lost`. `converted_at` is stamped automatically when a lead
reaches `won` and cleared if it moves back out.

## Service — `src/lib/leads.ts`
`listLeads`, `getLead`, `createLead`, `updateLead`, `addLeadNote`, `leadStats`,
`recordLeadFromSubmission` (idempotent per email+source). Zod schemas validate all
input. Stage/assignment changes are written to the activity history.

## API
- `GET /api/leads` — list (stage/status/assignedTo/search/limit/offset) — `leads.view`
- `POST /api/leads` — create — `leads.manage`
- `GET /api/leads/:id` — lead + notes — `leads.view`
- `PATCH /api/leads/:id` — update fields/stage/status/assignment — `leads.manage`
- `POST /api/leads/:id/notes` — add activity note — `leads.manage`

All routes are server-guarded with `requireAdminPermission` and write audit logs.

## Admin UI — `/admin/leads`
Pipeline board with stats (open leads, pipeline value, won, won value), stage
filters with counts, search, a lead list, and a detail panel to change stage/
status/value/follow-up, assign, and record notes. "New lead" modal for manual
capture. Linked from the admin shell under **Sales**.

## Automatic capture
`POST /api/forms/submit` now mirrors lead-bearing form submissions (all types
except `mailing-list`/`newsletter`) into the pipeline via
`recordLeadFromSubmission`, best-effort so a CRM error never fails the original
form submission.

## Tests — `src/lib/leads.test.ts`
Covers permission seeding, create/list/get, stage transitions + `converted_at`,
notes, `recordLeadFromSubmission` idempotency, and stats.