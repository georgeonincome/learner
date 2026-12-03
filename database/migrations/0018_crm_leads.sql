-- 0018_crm_leads.sql
-- CRM lead pipeline (Master Spec Part 11).
-- Existing capture surfaces (form_submissions, lead_claims) remain; this adds a
-- first-class lead entity with a sales pipeline, ownership, follow-up and notes.

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL,
  phone TEXT NOT NULL DEFAULT '',
  business TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'manual',      -- manual | contact | diagnostic | consultation | corporate | lead-magnet:<slug> | course-interest | coaching-interest
  interest TEXT NOT NULL DEFAULT '',          -- free-text: what the lead is interested in
  budget TEXT NOT NULL DEFAULT '',            -- voluntarily supplied budget band
  stage TEXT NOT NULL DEFAULT 'new',          -- new | contacted | qualified | consultation_booked | proposal_sent | negotiation | won | lost
  status TEXT NOT NULL DEFAULT 'open',        -- open | archived
  assigned_to TEXT,                           -- auth_user_id of the assigned staff member
  follow_up_date TEXT,                        -- ISO date (YYYY-MM-DD) or ''
  value REAL NOT NULL DEFAULT 0,              -- expected/actual deal value in platform currency
  notes TEXT NOT NULL DEFAULT '',             -- short summary shown in the board
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  converted_at DATETIME
);
CREATE INDEX IF NOT EXISTS idx_leads_stage ON leads(stage);
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_assigned ON leads(assigned_to);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_created ON leads(created_at);

-- Communication / activity history for a lead.
CREATE TABLE IF NOT EXISTS lead_notes (
  id TEXT PRIMARY KEY,
  lead_id TEXT NOT NULL,
  author_id TEXT,
  kind TEXT NOT NULL DEFAULT 'note',          -- note | call | email | meeting | stage_change | assignment
  body TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_lead_notes_lead ON lead_notes(lead_id);

-- New CRM permissions.
INSERT OR IGNORE INTO permissions (slug, description) VALUES
  ('leads.view', 'View CRM leads and pipeline'),
  ('leads.manage', 'Create, edit, assign and move CRM leads');

-- Grant to super_admin (full) and admin (all but role/platform management).
INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
  WHERE r.slug = 'super_admin' AND p.slug IN ('leads.view', 'leads.manage');

INSERT OR IGNORE INTO role_permissions (role_id, permission_id)
  SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
  WHERE r.slug = 'admin' AND p.slug IN ('leads.view', 'leads.manage');